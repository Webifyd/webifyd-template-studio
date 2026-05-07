import { describe, it, expect } from 'vitest';
import { sanitizeRichText, hasOnlyAllowedTags } from '@/lib/ai/sanitize';

describe('sanitizeRichText', () => {
  it('preserves <br> and <em>', () => {
    expect(sanitizeRichText('We Build<br><em>Things.</em>')).toBe('We Build<br><em>Things.</em>');
  });

  it('strips <script>', () => {
    expect(sanitizeRichText('Hi<script>alert(1)</script>')).toBe('Hi');
  });

  it('strips style and class attributes', () => {
    expect(sanitizeRichText('<em style="color:red" class="x">a</em>')).toBe('<em>a</em>');
  });

  it('strips <b>, <i>, <p>, <a>', () => {
    expect(sanitizeRichText('<b>x</b><i>y</i><p>z</p><a href="x">w</a>')).toBe('xyzw');
  });
});

describe('hasOnlyAllowedTags', () => {
  it('true for valid', () => expect(hasOnlyAllowedTags('a<br><em>b</em>')).toBe(true));
  it('false for disallowed', () => expect(hasOnlyAllowedTags('<b>a</b>')).toBe(false));
  it('false for allowed tags with attributes', () => {
    expect(hasOnlyAllowedTags('<em onclick="x">a</em>')).toBe(false);
  });

  it('false for allowed tags with data attributes', () => {
    expect(hasOnlyAllowedTags('<em data-x="1">a</em>')).toBe(false);
  });
});
