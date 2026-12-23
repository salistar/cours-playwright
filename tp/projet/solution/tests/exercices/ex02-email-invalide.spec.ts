import { test, expect } from '@playwright/test';

test('ex 2 : un e-mail sans arobase est bloqué', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('E-mail').fill('testeur');
  await page.getByLabel('Mot de passe').fill('Secret123');
  await page.getByRole('button', { name: 'Se connecter' }).click();

  // typeMismatch : la valeur n'a pas la forme attendue par type="email"
  await expect(page.getByLabel('E-mail')).toHaveJSProperty('validity.typeMismatch', true);
  await expect(page).toHaveURL('/');
});
