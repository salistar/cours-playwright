import { test, expect } from '@playwright/test';

test('se connecter au clavier, sans souris', async ({ page }) => {
  await page.goto('/');

  // Trois liens dans le menu, puis le champ e-mail
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.getByLabel('E-mail')).toBeFocused();

  await page.keyboard.type('testeur@example.com');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Secret123');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/produits');
});
