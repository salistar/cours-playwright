import { test, expect } from '@playwright/test';

// Majuscules, minuscules, accent, lettre commune à plusieurs produits
const recherches = [
  { saisie: 'SOURIS', attendus: ['Souris'] },
  { saisie: 'écran', attendus: ['Écran'] },
  { saisie: 's', attendus: ['Souris', 'Casque'] },
  { saisie: 'ecran', attendus: [] },   // sans accent : le site ne trouve rien
];

for (const { saisie, attendus } of recherches) {
  test(`ex 4 : chercher « ${saisie} » donne ${attendus.length} produit(s)`, async ({ page }) => {
    await page.goto('/produits');
    await expect(page.getByTestId('produit')).toHaveCount(4);
    await page.getByLabel('Rechercher').fill(saisie);

    // Comparer les titres dans l'ordre, avec un tableau
    await expect(page.getByTestId('produit').getByRole('heading')).toHaveText(attendus);
  });
}
