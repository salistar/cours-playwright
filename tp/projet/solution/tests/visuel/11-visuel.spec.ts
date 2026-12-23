import { test, expect } from '@playwright/test';

test('la carte du clavier garde son apparence', async ({ page }) => {
  await page.goto('/produits');
  const carte = page.getByTestId('produit').filter({ hasText: 'Clavier' });
  await expect(carte).toHaveScreenshot('carte-clavier.png');
});

test('la structure du menu ne change pas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation')).toMatchAriaSnapshot(`
    - navigation:
      - link "Connexion"
      - link "Produits"
      - link "Panier (0)"
  `);
});
