import { test, expect } from '@playwright/test';

test('ex 8 : un panier préparé sans cliquer', async ({ page }) => {
  // Ce script s'exécute dans la page, avant ceux du site
  await page.addInitScript(() => {
    localStorage.setItem('panier', JSON.stringify([{ id: 3, nom: 'Écran', prix: 189, q: 2 }]));
  });

  await page.goto('/panier');

  await expect(page.getByTestId('ligne')).toContainText('Écran × 2');
  await expect(page.getByTestId('total')).toHaveText('378,00 €');
});
