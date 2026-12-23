import { test, expect } from '@playwright/test';

test('la page de connexion s\'affiche', async ({ page }) => {
  // 1. Ouvrir la page d'accueil du site (baseURL est dans la configuration)
  await page.goto('/');

  // 2. Vérifier le titre de l'onglet
  await expect(page).toHaveTitle('Connexion | Boutique TP');

  // 3. Vérifier qu'un titre « Connexion » est visible dans la page
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
});
