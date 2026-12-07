import { NextRequest, NextResponse } from 'next/server';
import { CHAPTERS, type ChatMessage, type GuideResult } from '@/lib/life-book';
import { asString, isRecord, streamJson, type ModelMessage } from '@/server/llm';

export const runtime = 'nodejs';
export const maxDuration = 60;

function parseMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-30).flatMap((item): ChatMessage[] => {
    if (!isRecord(item)) return [];
    const role = item.role;
    const content = asString(item.content).trim();
    if ((role !== 'user' && role !== 'assistant') || !content) return [];
    return [{ role, content: content.slice(0, 12000) }];
  });
}

function oneQuestion(value: string): string {
  const compact = value.replace(/\s+/g, ' ').trim();
  const parts = compact.split(/[？?]/);
  const result = parts.length > 1 ? `${parts[0].trim()}？` : compact;
  return result.slice(0, 70);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: '请求格式不正确' }, { status: 400 });
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: '请求内容不完整' }, { status: 400 });
  }

  const chapter = CHAPTERS.find((item) => item.id === body.chapterId) ?? CHAPTERS[0];
  const messages = parseMessages(body.messages);
  const questionIndex = typeof body.questionIndex === 'number' && Number.isFinite(body.questionIndex)
    ? Math.max(0, Math.floor(body.questionIndex))
    : 0;
  const fallbackQuestion = chapter.prompts[(questionIndex + 1) % chapter.prompts.length];

  if (!messages.some((message) => message.role === 'user')) {
    return NextResponse.json({ error: '请先写下一段回答' }, { status: 400 });
  }

  const systemPrompt = `您是一位耐心、尊重长辈的口述史访谈员。当前章节是「${chapter.title}」（${chapter.period}）。
请根据历史对话和最新一条用户原话，给出温和回应与一个开放追问。
严格要求：
1. 仅输出一个 JSON 对象，不要 Markdown，不要解释：{"acknowledgement":"不超过40字的温和回应","question":"仅一个具体开放追问，不超过70字","readyToSave":false}。
2. acknowledgement 不评价故事好坏，不夸大，不复述成长段。
3. question 只能有一个问题，不能包含两个问句；围绕用户已经提到的内容追问，不追逼具体年份。
4. 不假设用户有婚姻、子女、求学或职业经历，不把访谈员曾提出的问题当作用户事实。
5. 允许沉默、跳过和模糊记忆；不要要求用户披露不愿谈的内容。
6. 如果本轮内容已经较完整，可将 readyToSave 设为 true，但仍只问一个温和的问题。
7. 可以自然衔接这些预设方向，但不要机械重复：${chapter.prompts.join('；')}`;

  const modelMessages: ModelMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  try {
    const result = await streamJson(request, modelMessages, 0.4);
    if (!isRecord(result)) throw new Error('追问结果格式不正确');
    const acknowledgement = asString(result.acknowledgement).trim().slice(0, 40);
    const question = oneQuestion(asString(result.question));
    if (!acknowledgement || !question) throw new Error('追问结果缺少必要内容');
    const response: GuideResult = {
      acknowledgement,
      question,
      readyToSave: result.readyToSave === true,
    };
    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('guide_llm_fallback', error instanceof Error ? error.message : 'unknown error');
    const fallback: GuideResult = {
      acknowledgement: '我记下了，我们换个方向慢慢聊。',
      question: fallbackQuestion,
      readyToSave: false,
      fallback: true,
    };
    return NextResponse.json(fallback);
  }
}
