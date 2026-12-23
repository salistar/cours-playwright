import { test, expect } from '@playwright/test';

// VOLONTAIREMENT INSTABLE : on parie que la liste arrive en 355 ms.
test('compter les produits', async ({ page }) => {
  await page.goto('/produits');
  await page.waitForTimeout(355);
  expect(await page.getByTestId('produit').count()).toBe(4);
});
