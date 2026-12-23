import { test, expect } from '../../fixtures/boutique';

// quantités et total attendu : des données, un seul test
const paniers = [
  { nom: 'une souris', achats: { Souris: 1 }, total: '19,90 €' },
  { nom: 'deux écrans', achats: { 'Écran': 2 }, total: '378,00 €' },
  { nom: 'un mélange', achats: { Clavier: 1, Souris: 2 }, total: '89,70 €' },
];

for (const { nom, achats, total } of paniers) {
  test(`ex 12 : total pour ${nom}`, async ({ produits, panier }) => {
    await produits.ouvrir();
    for (const [produit, fois] of Object.entries(achats)) await produits.ajouter(produit, fois);

    await panier.ouvrir();
    await expect(panier.total).toHaveText(total);
  });
}
