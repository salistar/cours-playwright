import { test, expect } from '@playwright/test';

test('ex 1 : le menu mène aux trois pages', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'Produits' }).click();
  await expect(page).toHaveTitle('Produits | Boutique TP');

  await page.getByRole('link', { name: 'Panier' }).click();
  await expect(page).toHaveTitle('Panier | Boutique TP');

  await page.getByRole('link', { name: 'Connexion' }).click();
  await expect(page).toHaveTitle('Connexion | Boutique TP');
});
