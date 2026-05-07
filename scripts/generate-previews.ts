import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const targets = [
  { id: 'instagram-services-grid', w: 1080, h: 1080, dir: 'social/instagram-services-grid' },
  { id: 'linkedin-split-card', w: 1200, h: 627, dir: 'social/linkedin-split-card' },
  { id: 'twitter-stats', w: 1600, h: 900, dir: 'social/twitter-stats' },
  { id: 'story-vertical', w: 1080, h: 1920, dir: 'social/story-vertical' },
];

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  for (const target of targets) {
    await page.setViewportSize({ width: target.w, height: target.h });
    await page.goto(`http://localhost:3000/dev/template/${target.id}`);
    await page.waitForLoadState('networkidle');
    const buffer = await page.locator('[data-testid="template-canvas"]').screenshot();
    const out = path.resolve(`templates/${target.dir}/preview.png`);
    await mkdir(path.dirname(out), { recursive: true });
    await sharp(buffer).resize(320, 320, { fit: 'cover' }).png().toFile(out);
    console.log(`wrote ${out}`);
  }

  await browser.close();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
