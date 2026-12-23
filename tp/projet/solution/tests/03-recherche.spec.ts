import { test, expect } from '@playwright/test';

test.describe('Recherche', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/produits');
    // La liste arrive après environ 0,4 s : attendre les 4 produits
    await expect(page.getByTestId('produit')).toHaveCount(4);
  });

  test('avec résultat : seul le clavier reste', async ({ page }) => {
    await page.getByLabel('Rechercher').fill('clav');

    await expect(page.getByTestId('produit')).toHaveCount(1);
    await expect(page.getByTestId('produit')).toContainText('Clavier');
  });

  test('sans résultat : un message l\'explique', async ({ page }) => {
    await page.getByLabel('Rechercher').fill('imprimante');

    await expect(page.getByText('Aucun produit trouvé.')).toBeVisible();
    await expect(page.getByTestId('produit')).toHaveCount(0);
  });
});
