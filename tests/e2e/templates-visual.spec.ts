import { test, expect } from '@playwright/test';

const cases = [
  { id: 'instagram-services-grid', w: 1080, h: 1080 },
  { id: 'linkedin-split-card', w: 1200, h: 627 },
  { id: 'twitter-stats', w: 1600, h: 900 },
  { id: 'story-vertical', w: 1080, h: 1920 },
];

for (const c of cases) {
  test(`${c.id} renders at ${c.w}x${c.h} without regression`, async ({ page }) => {
    await page.setViewportSize({ width: c.w, height: c.h });
    await page.goto(`/_dev/template/${c.id}`);
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('template-canvas')).toHaveScreenshot(`${c.id}.png`);
  });
}
