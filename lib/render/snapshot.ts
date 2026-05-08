'use client';

import { toPng } from 'html-to-image';
import type { Platform } from '@/lib/types';

export async function snapshotPlatform(
  node: HTMLElement,
  platform: Platform,
  fileName: string,
): Promise<void> {
  const dataUrl = await toPng(node, { pixelRatio: 1, cacheBust: true });
  const link = document.createElement('a');

  link.href = dataUrl;
  link.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  link.dataset.platform = platform;
  link.click();
}
