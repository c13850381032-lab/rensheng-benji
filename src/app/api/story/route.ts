import { NextRequest, NextResponse } from 'next/server';
import {
  CHAPTERS,
  EMPTY_EXTRACTION,
  type ChatMessage,
  type FactVerification,
  type InformationExtraction,
  type StoryDraft,
  type StoryProcessingResult,
} from '@/lib/life-book';
import {
  asString,
  asStringArray,
  isRecord,
  streamJson,
  uniqueStrings,
} from '@/server/llm';

export const runtime = 'nodejs';
export const maxDuration = 120;

function parseMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-50).flatMap((item): ChatMessage[] => {
    if (!isRecord(item)) return [];
    const role = item.role;
    const content = asString(item.content).trim();
    if ((role !== 'user' && role !== 'assistant') || !content) return [];
    return [{ role, content: content.slice(0, 16000) }];
  });
}

function normalizeExtraction(value: unknown): InformationExtraction {
  if (!isRecord(value)) throw new Error('信息抽取结果不是对象');
  return {
    people: asStringArray(value.people),
    places: asStringArray(value.places),
    time_clues: asStringArray(value.time_clues),
    key_events: asStringArray(value.key_events),
    asr_suspects: asStringArray(value.asr_suspects),
  };
}

function normalizeDraft(value: unknown): StoryDraft {
  if (!isRecord(value)) throw new Error('整理初稿不是对象');
  const body = asString(value.body).trim();
  if (!body) throw new Error('整理初稿正文为空');
  return {
    title: asString(value.title).trim(),
    body,
    summary: asString(value.summary).trim(),
    year: asString(value.year).trim(),
    tags: asStringArray(value.tags),
    uncertainties: asStringArray(value.uncertainties),
  };
}

function normalizeVerification(value: unknown): FactVerification {
  if (!isRecord(value)) throw new Error('核查结果不是对象');
  const score = typeof value.faithfulness_score === 'number' && Number.isFinite(value.faithfulness_score)
    ? Math.round(Math.min(100, Math.max(0, value.faithfulness_score)))
    : 0;
  return {
    faithfulness_score: score,
    extra_uncertainties: asStringArray(value.extra_uncertainties),
  };
}

function originalFallback(originalText: string): StoryProcessingResult {
  const extraction = { ...EMPTY_EXTRACTION };
  const draft: StoryDraft = {
    title: '',
    body: originalText,
    summary: originalText.length > 100 ? `${originalText.slice(0, 100)}…` : originalText,
    year: '',
    tags: [],
    uncertainties: [],
  };
  const verification: FactVerification = { faithfulness_score: 100, extra_uncertainties: [] };
  return {
    source: 'original',
    step1: extraction,
    step2: draft,
    step3: verification,
    extraction,
    verification,
    uncertainties: [],
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '请求格式不正确' }, { status: 400 });
  }
  if (!isRecord(body)) return NextResponse.json({ error: '请求内容不完整' }, { status: 400 });

  const chapter = CHAPTERS.find((item) => item.id === body.chapterId) ?? CHAPTERS[0];
  const messages = parseMessages(body.messages);
  const userNarratives = messages.filter((message) => message.role === 'user').map((message) => message.content);
  const originalText = userNarratives.join('\n\n').trim();
  if (!originalText) return NextResponse.json({ error: '没有可整理的原始讲述' }, { status: 400 });

  try {
    // 第 1 步：只把 role=user 的原话交给 IE，访谈员问题不进入事实来源。
    const step1Result = await streamJson(request, [
      {
        role: 'system',
        content: `您是非结构化口述史信息抽取器。仅从用户提供的 role=user 原话中抽取明确事实，不得利用常识补充，不得把任何提问或假设当事实。
仅输出 JSON：{"people":[],"places":[],"time_clues":[],"key_events":[],"asr_suspects":[]}。
people 为原话明确提及的人物或称谓；places 为明确地点；time_clues 为明确时间线索；key_events 为明确事件；asr_suspects 只列疑似同音错词并简短说明，没有则为空数组。不要输出未提及的信息。`,
      },
      { role: 'user', content: `以下全部为待抽取的用户原话：\n${originalText}` },
    ], 0.1);
    const step1 = normalizeExtraction(step1Result);

    // 第 2 步：显式等待第 1 步完成后，仅以原话与第 1 步线索整理初稿。
    const step2Result = await streamJson(request, [
      {
        role: 'system',
        content: `您负责忠实整理口述史初稿。只能依据用户原话与给定 IE 线索写作，采用第一人称，保留原意、模糊表述与真实语气。
严禁编造或补充人物、年份、地点、因果、情绪与细节；不将称谓擅改为姓名，不将大致时间精确化。
仅输出 JSON：{"title":"","body":"","summary":"","year":"原话提及的大致年代或空字符串","tags":[],"uncertainties":[]}。
title 朴实简短；body 为通顺的第一人称初稿；summary 不超出原话；tags 只归纳明确主题；uncertainties 列出需要本人确认的模糊处、疑似错词或不确定表述，没有则为空数组。`,
      },
      {
        role: 'user',
        content: JSON.stringify({
          chapter: chapter.title,
          original_user_narratives: userNarratives,
          extraction_step_1: step1,
        }),
      },
    ], 0.2);
    const step2 = normalizeDraft(step2Result);

    // 第 3 步：显式等待第 2 步完成后，独立逐句对比原话与初稿。
    const step3Result = await streamJson(request, [
      {
        role: 'system',
        content: `您是独立事实核查器。逐句对比原始用户口述与整理初稿，找出初稿中所有原话未明确提及的新增人物、时间、地点、事件、关系、情绪、因果和细节。
只核查事实保真，不评价文字优劣。仅输出 JSON：{"faithfulness_score":0-100,"extra_uncertainties":[]}。
完全忠实可为 100；每处新增事实都写入 extra_uncertainties，并相应降低分数。不要因语言润色扣分，不要自行补充新事实。`,
      },
      {
        role: 'user',
        content: JSON.stringify({ original_user_narratives: userNarratives, draft_step_2: step2 }),
      },
    ], 0.1);
    const step3 = normalizeVerification(step3Result);
    const uncertainties = uniqueStrings([
      ...step1.asr_suspects.map((item) => `疑似同音错词：${item}`),
      ...step2.uncertainties,
      ...step3.extra_uncertainties,
    ]);

    const response: StoryProcessingResult = {
      source: 'ai',
      step1,
      step2,
      step3,
      extraction: step1,
      verification: step3,
      uncertainties,
    };
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('story_pipeline_original_fallback', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json(originalFallback(originalText));
  }
}
