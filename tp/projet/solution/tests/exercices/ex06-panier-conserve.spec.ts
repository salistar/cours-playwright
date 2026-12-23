import { test, expect } from '@playwright/test';

test('ex 6 : le panier survit au rechargement', async ({ page }) => {
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Ajouter Écran' }).click();
  await expect(page.getByTestId('compteur')).toHaveText('1');

  await page.reload();

  await expect(page.getByTestId('compteur')).toHaveText('1');
});
