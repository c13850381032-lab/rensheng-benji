import { Config, HeaderUtils, LLMClient } from 'coze-coding-dev-sdk';
import type { NextRequest } from 'next/server';

const MODEL_ID = 'doubao-seed-2-0-lite-260215';

export interface ModelMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
}

export function uniqueStrings(items: string[]): string[] {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

export async function streamJson(
  request: NextRequest,
  messages: ModelMessage[],
  temperature: number,
): Promise<unknown> {
  const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
  const client = new LLMClient(new Config(), customHeaders);
  const stream = client.stream(messages, {
    model: MODEL_ID,
    temperature,
    thinking: 'disabled',
  });

  let content = '';
  for await (const chunk of stream) {
    if (chunk.content) content += chunk.content.toString();
  }
  return parseJsonContent(content);
}

function parseJsonContent(content: string): unknown {
  const trimmed = content.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFence) as unknown;
  } catch {
    const start = withoutFence.indexOf('{');
    const end = withoutFence.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(withoutFence.slice(start, end + 1)) as unknown;
    }
    throw new Error('模型未返回有效 JSON');
  }
}
