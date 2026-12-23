import { test, expect } from '@playwright/test';
import { comptesRefuses } from '../donnees/utilisateurs';

// La boucle crée un test par ligne de données. Chaque titre doit être unique.
for (const { cas, email, mdp } of comptesRefuses) {
  test(`connexion refusée : ${cas}`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
  });
}
