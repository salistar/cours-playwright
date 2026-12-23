import { test, expect } from '@playwright/test';

test('ex 3 : la touche Entrée envoie le formulaire', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('E-mail').fill('testeur@example.com');
  await page.getByLabel('Mot de passe').fill('Secret123');
  await page.getByLabel('Mot de passe').press('Enter');

  await expect(page).toHaveURL('/produits');
});
