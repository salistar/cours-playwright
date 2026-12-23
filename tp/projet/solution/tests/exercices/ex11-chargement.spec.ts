import { test, expect } from '@playwright/test';

test('ex 11 : « Chargement… » puis la liste', async ({ page }) => {
  // Retenir la réponse jusqu'à ce que le test la libère
  let liberer = () => {};
  const feuVert = new Promise<void>((ok) => { liberer = ok; });
  await page.route('**/api/produits', async (route) => {
    await feuVert;
    await route.continue();
  });

  await page.goto('/produits');
  await expect(page.getByText('Chargement…')).toBeVisible();

  liberer();
  await expect(page.getByTestId('produit')).toHaveCount(4);
  await expect(page.getByText('Chargement…')).toBeHidden();
});
