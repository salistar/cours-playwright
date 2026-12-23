import { test, expect } from '@playwright/test';

// Corrigé : l'assertion réessaie jusqu'à voir 4 produits.
test('compter les produits', async ({ page }) => {
  await page.goto('/produits');
  await expect(page.getByTestId('produit')).toHaveCount(4);
});
