import { test, expect } from '@playwright/test';

test('ex 10 : réseau coupé, message affiché', async ({ page }) => {
  await page.route('**/api/produits', (route) => route.abort('internetdisconnected'));
  await page.goto('/produits');

  await expect(page.getByRole('alert')).toHaveText('Produits indisponibles.');
});
