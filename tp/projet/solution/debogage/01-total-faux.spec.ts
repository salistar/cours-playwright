import { test, expect } from '@playwright/test';

// VOLONTAIREMENT FAUX : la valeur attendue est erronée.
test('total de deux claviers', async ({ page }) => {
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
  await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
  await page.goto('/panier');

  await expect(page.getByTestId('total')).toHaveText('49,90 €');
});
