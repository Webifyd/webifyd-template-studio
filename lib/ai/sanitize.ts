import DOMPurify from 'isomorphic-dompurify';

const CONFIG = {
  ALLOWED_TAGS: ['br', 'em'],
  ALLOWED_ATTR: [] as string[],
  KEEP_CONTENT: true,
};

export function sanitizeRichText(input: string): string {
  return DOMPurify.sanitize(input, CONFIG);
}

const TAG_RE = /<\/?([a-z][a-z0-9]*)\b[^>]*>/gi;
const ALLOWED = new Set(['br', 'em']);

export function hasOnlyAllowedTags(input: string): boolean {
  let match: RegExpExecArray | null;
  while ((match = TAG_RE.exec(input)) !== null) {
    const tag = match[1]?.toLowerCase();
    if (!tag || !ALLOWED.has(tag)) return false;
  }
  return true;
}
