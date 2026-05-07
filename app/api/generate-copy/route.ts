import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { streamCopy } from '@/lib/ai/copywriter';
import { allScenarios } from '@/scenarios/_registry';
import { getTemplate } from '@/templates/_registry';

const Body = z.object({
  templateId: z.string().min(1),
  prompt: z.string().min(1).max(2000),
  scenarioId: z.string().min(1),
});

function formatStreamError(error: unknown): string {
  return error instanceof Error ? error.message : 'Generation stream failed.';
}

function encodeNdjson(value: unknown): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(value)}\n`);
}

function streamCopyResponse(body: z.infer<typeof Body>): Response {
  const stream = streamCopy(body);

  return new Response(
    new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const part of stream.fullStream) {
            switch (part.type) {
              case 'object':
                controller.enqueue(encodeNdjson({ type: 'delta', values: part.object }));
                break;
              case 'text-delta':
                break;
              case 'error':
                controller.enqueue(
                  encodeNdjson({ type: 'error', message: formatStreamError(part.error) }),
                );
                break;
              case 'finish':
                controller.enqueue(
                  encodeNdjson({
                    type: 'done',
                    finishReason: part.finishReason,
                    usage: part.usage,
                  }),
                );
                break;
            }
          }
        } catch (error) {
          controller.enqueue(
            encodeNdjson({ type: 'error', message: formatStreamError(error) }),
          );
        } finally {
          controller.close();
        }
      },
    }),
    {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    },
  );
}

export async function POST(req: NextRequest) {
  const payload = await req.json().catch(() => undefined);
  const parsed = Body.safeParse(payload);

  if (!parsed.success) {
    console.error(parsed.error.issues);
    return NextResponse.json(
      { error: 'invalid_body', message: 'Request body is invalid.' },
      { status: 400 },
    );
  }

  if (!getTemplate(parsed.data.templateId)) {
    return NextResponse.json(
      { error: 'invalid_body', message: 'Unknown templateId.' },
      { status: 400 },
    );
  }

  const scenarios = new Set(allScenarios().map((scenario) => scenario.id));
  if (!scenarios.has(parsed.data.scenarioId)) {
    return NextResponse.json(
      { error: 'invalid_body', message: 'Unknown scenarioId.' },
      { status: 400 },
    );
  }

  try {
    return streamCopyResponse(parsed.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'generate_failed', message: 'Could not generate copy.' },
      { status: 500 },
    );
  }
}

export const runtime = 'nodejs';
