import 'server-only';

import { anthropic } from '@ai-sdk/anthropic';
import { generateObject, generateText, streamObject } from 'ai';
import type { LanguageModelUsage, Prompt } from 'ai';
import type { z } from 'zod';

const MODEL = anthropic('claude-sonnet-4-6');

export interface Usage {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  cachedInputTokens?: number;
  cacheReadInputTokens?: number;
  cacheWriteInputTokens?: number;
  noCacheInputTokens?: number;
}

interface BaseArgs {
  system: string;
  prompt: string;
  cache?: boolean;
}

interface TextArgs extends BaseArgs {
  schema?: undefined;
  stream?: false;
}

interface ObjectArgs<Schema extends z.ZodType> extends BaseArgs {
  schema: Schema;
  stream?: false;
}

interface StreamArgs<Schema extends z.ZodType> extends BaseArgs {
  schema: Schema;
  stream: true;
}

type CachedSystemMessage = Extract<NonNullable<Prompt['system']>, readonly unknown[]>[number];

function systemForRequest(system: string, cache?: boolean): NonNullable<Prompt['system']> {
  if (!cache) return system;

  return [
    {
      role: 'system',
      content: system,
      providerOptions: {
        anthropic: {
          cacheControl: { type: 'ephemeral' },
        },
      },
    } satisfies CachedSystemMessage,
  ];
}

function normalizeUsage(usage: LanguageModelUsage): Usage {
  const cacheReadInputTokens =
    usage.inputTokenDetails.cacheReadTokens ?? usage.cachedInputTokens;

  return {
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    totalTokens: usage.totalTokens,
    cachedInputTokens: cacheReadInputTokens,
    cacheReadInputTokens,
    cacheWriteInputTokens: usage.inputTokenDetails.cacheWriteTokens,
    noCacheInputTokens: usage.inputTokenDetails.noCacheTokens,
  };
}

export async function generate(args: TextArgs): Promise<{ text: string; usage: Usage }>;
export async function generate<Schema extends z.ZodType>(
  args: ObjectArgs<Schema>,
): Promise<{ object: z.infer<Schema>; usage: Usage }>;
export function generate<Schema extends z.ZodType>(
  args: StreamArgs<Schema>,
): ReturnType<typeof streamObject<Schema>>;
export function generate<Schema extends z.ZodType>(
  args: TextArgs | ObjectArgs<Schema> | StreamArgs<Schema>,
) {
  const system = systemForRequest(args.system, args.cache);

  if ('schema' in args && args.schema && args.stream) {
    return streamObject({
      model: MODEL,
      system,
      prompt: args.prompt,
      schema: args.schema,
    });
  }

  if ('schema' in args && args.schema) {
    return generateObject({
      model: MODEL,
      system,
      prompt: args.prompt,
      schema: args.schema,
    }).then((result) => ({
      object: result.object,
      usage: normalizeUsage(result.usage),
    }));
  }

  return generateText({
    model: MODEL,
    system,
    prompt: args.prompt,
  }).then((result) => ({
    text: result.text,
    usage: normalizeUsage(result.usage),
  }));
}
