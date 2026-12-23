import { test, expect } from '@playwright/test';

test.describe('Connexion', () => {
  // Avant chaque test : partir de la page de connexion
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('réussie avec le compte d\'essai', { tag: '@smoke' }, async ({ page }) => {
    // Agir : remplir les deux champs, puis cliquer
    await page.getByLabel('E-mail').fill('testeur@example.com');
    await page.getByLabel('Mot de passe').fill('Secret123');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Vérifier : nouvelle adresse et nouveau titre
    await expect(page).toHaveURL('/produits');
    await expect(page.getByRole('heading', { name: 'Produits' })).toBeVisible();
  });

  test('refusée avec un mauvais mot de passe', async ({ page }) => {
    await page.getByLabel('E-mail').fill('testeur@example.com');
    await page.getByLabel('Mot de passe').fill('mauvais');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Le message d'erreur s'affiche et on reste sur la page
    await expect(page.getByRole('alert')).toHaveText('E-mail ou mot de passe incorrect.');
    await expect(page).toHaveURL('/');
  });

  test('bloquée quand les champs sont vides', async ({ page }) => {
    // Compter les appels à l'API : il ne doit y en avoir aucun
    let appels = 0;
    page.on('request', (requete) => {
      if (requete.url().endsWith('/api/connexion')) appels++;
    });

    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Le navigateur signale lui-même que le champ obligatoire est vide
    await expect(page.getByLabel('E-mail')).toHaveJSProperty('validity.valueMissing', true);
    await expect(page.getByLabel('E-mail')).toBeFocused();
    expect(appels).toBe(0);
  });
});
