import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { pickTemplatesWithUsage } from '@/lib/ai/matchmaker';
import { allScenarios } from '@/scenarios/_registry';

const Body = z.object({
  prompt: z.string().min(1).max(2000),
  scenarioId: z.string().min(1),
  platforms: z
    .array(z.enum(['instagram', 'linkedin', 'twitter', 'story']))
    .min(1)
    .max(4)
    .refine((platforms) => new Set(platforms).size === platforms.length, {
      message: 'platforms must be unique',
    }),
});

export async function POST(req: NextRequest) {
  const scenarios = new Set(allScenarios().map((scenario) => scenario.id));
  const payload = await req.json().catch(() => undefined);
  const parsed = Body.safeParse(payload);

  if (!parsed.success) {
    console.error(parsed.error.issues);
    return NextResponse.json(
      { error: 'invalid_body', message: 'Request body is invalid.' },
      { status: 400 },
    );
  }

  if (!scenarios.has(parsed.data.scenarioId)) {
    return NextResponse.json(
      { error: 'invalid_body', message: 'Unknown scenarioId.' },
      { status: 400 },
    );
  }

  try {
    const result = await pickTemplatesWithUsage(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'pick_failed', message: 'Could not pick templates.' },
      { status: 500 },
    );
  }
}

export const runtime = 'nodejs';
