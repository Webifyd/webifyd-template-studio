import DOMPurify from 'isomorphic-dompurify';

const CONFIG = {
  ALLOWED_TAGS: ['br', 'em'],
  ALLOWED_ATTR: [] as string[],
  ALLOW_DATA_ATTR: false,
  KEEP_CONTENT: true,
};

export function sanitizeRichText(input: string): string {
  return DOMPurify.sanitize(input, CONFIG);
}

export function hasOnlyAllowedTags(input: string): boolean {
  return sanitizeRichText(input) === input;
}
