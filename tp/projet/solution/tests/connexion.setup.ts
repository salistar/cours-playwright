import { test as setup, expect } from '@playwright/test';

const comptes = [
  { role: 'client', mdp: process.env.MDP_CLIENT ?? 'client-demo' },
  { role: 'admin', mdp: process.env.MDP_ADMIN ?? 'admin-demo' },
];

for (const { role, mdp } of comptes) {
  setup(`connexion ${role}`, async ({ page }) => {
    await page.goto('/espace');
    await page.getByLabel('E-mail').fill(`${role}@example.com`);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Entrer' }).click();

    // La preuve que la session existe, AVANT de l'enregistrer
    await expect(page.getByRole('heading', { name: 'Mes commandes' })).toBeVisible();
    await page.context().storageState({ path: `playwright/.auth/${role}.json` });
  });
}
