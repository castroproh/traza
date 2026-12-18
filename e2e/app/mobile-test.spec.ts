import { test, expect } from '@playwright/test';

test('mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:5175');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/12-diseno-mobile.png', fullPage: true });
});