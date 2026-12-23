import { test, expect } from '@playwright/test';

// VOLONTAIREMENT FAUX : quatre boutons correspondent.
test('ajouter le premier produit venu', async ({ page }) => {
  await page.goto('/produits');
  await expect(page.getByTestId('produit')).toHaveCount(4);
  await page.getByRole('button').click();
});
