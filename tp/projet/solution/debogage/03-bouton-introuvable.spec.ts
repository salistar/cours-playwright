import { test, expect } from '@playwright/test';

// VOLONTAIREMENT FAUX : le bouton s'appelle « Ajouter Clavier ».
test('ajouter un clavier', async ({ page }) => {
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Ajouter le clavier' }).click();
  await expect(page.getByTestId('compteur')).toHaveText('1');
});
