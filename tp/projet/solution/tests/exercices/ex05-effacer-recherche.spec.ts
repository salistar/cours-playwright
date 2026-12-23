import { test, expect } from '@playwright/test';

test('ex 5 : effacer la recherche ramène tous les produits', async ({ page }) => {
  await page.goto('/produits');
  await expect(page.getByTestId('produit')).toHaveCount(4);

  await page.getByLabel('Rechercher').fill('zzz');
  await expect(page.getByText('Aucun produit trouvé.')).toBeVisible();

  await page.getByLabel('Rechercher').clear();
  await expect(page.getByTestId('produit')).toHaveCount(4);
});
