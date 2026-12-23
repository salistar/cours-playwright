import { test, expect } from '@playwright/test';

test('total de deux claviers', async ({ page }) => {
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
  await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
  await page.goto('/panier');

  // Corrigé : 2 × 49,90 € = 99,80 €
  await expect(page.getByTestId('total')).toHaveText('99,80 €');
});
