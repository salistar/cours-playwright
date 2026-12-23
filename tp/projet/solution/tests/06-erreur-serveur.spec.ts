import { test, expect } from '@playwright/test';

test('une erreur 500 affiche un message clair', async ({ page }) => {
  // Intercepter l'appel AVANT d'ouvrir la page, et répondre à la place du serveur
  await page.route('**/api/produits', (route) =>
    route.fulfill({ status: 500, json: { erreur: 'panne simulée' } }),
  );

  await page.goto('/produits');

  await expect(page.getByRole('alert')).toHaveText('Produits indisponibles.');
});

test('une liste inventée remplace celle du serveur', async ({ page }) => {
  await page.route('**/api/produits', (route) =>
    route.fulfill({ json: [{ id: 9, nom: 'Micro', prix: 35, stock: 1 }] }),
  );

  await page.goto('/produits');

  await expect(page.getByTestId('produit')).toHaveCount(1);
  await expect(page.getByTestId('produit')).toContainText('35,00 €');
});
