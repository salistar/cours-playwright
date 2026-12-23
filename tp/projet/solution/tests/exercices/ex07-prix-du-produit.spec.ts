import { test, expect } from '@playwright/test';

test('ex 7 : la souris coûte 19,90 €', async ({ page }) => {
  await page.goto('/produits');

  // Parmi toutes les cartes, garder celle qui contient « Souris »
  const carte = page.getByTestId('produit').filter({ hasText: 'Souris' });

  await expect(carte).toContainText('19,90 €');
  await expect(carte.getByRole('button')).toBeEnabled();
});
