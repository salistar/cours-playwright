import { test, expect } from '@playwright/test';

test.describe('Panier', { tag: '@panier' }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/produits');
  });

  test('ajouter un produit met le compteur à 1', { tag: '@smoke' }, async ({ page }) => {
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();

    await expect(page.getByRole('status')).toHaveText('Clavier ajouté au panier.');
    await expect(page.getByTestId('compteur')).toHaveText('1');
  });

  test('un produit épuisé ne peut pas être ajouté', async ({ page }) => {
    const bouton = page.getByRole('button', { name: 'Ajouter Casque' });

    await expect(bouton).toBeDisabled();
    await expect(bouton).toHaveText('Épuisé');
  });

  test('le total additionne prix et quantités', async ({ page }) => {
    // 2 claviers à 49,90 € et 1 souris à 19,90 € = 119,70 €
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
    await page.getByRole('button', { name: 'Ajouter Souris' }).click();
    await page.getByRole('link', { name: 'Panier' }).click();

    await expect(page.getByTestId('ligne')).toHaveCount(2);
    await expect(page.getByTestId('ligne').first()).toContainText('Clavier × 2');
    await expect(page.getByTestId('total')).toHaveText('119,70 €');
  });

  test('vider le panier supprime tout', async ({ page }) => {
    await page.getByRole('button', { name: 'Ajouter Souris' }).click();
    await page.goto('/panier');
    await page.getByRole('button', { name: 'Vider le panier' }).click();

    await expect(page.getByText('Votre panier est vide.')).toBeVisible();
    await expect(page.getByTestId('compteur')).toHaveText('0');
  });
});
