import { describe, it, expect } from 'vitest';
import { BANNED_WORDS, VOICE_SYSTEM_PROMPT, buildVoicePrompt } from '@/lib/ai/voice';

describe('voice module', () => {
  it('lists the five spec-mandated banned words', () => {
    expect(BANNED_WORDS).toEqual(expect.arrayContaining([
      'leverage', 'synergy', 'seamless', 'cutting-edge', 'end-to-end',
    ]));
  });

  it('VOICE_SYSTEM_PROMPT is non-empty and includes brand rules', () => {
    expect(VOICE_SYSTEM_PROMPT.length).toBeGreaterThan(500);
    expect(VOICE_SYSTEM_PROMPT).toMatch(/Webifyd/);
    expect(VOICE_SYSTEM_PROMPT).toMatch(/banned/i);
  });

  it('buildVoicePrompt incorporates a scenario voiceOverride when given', () => {
    const out = buildVoicePrompt({ voiceOverride: 'BE_SHARP_TOKEN' });
    expect(out).toContain('BE_SHARP_TOKEN');
  });
});
