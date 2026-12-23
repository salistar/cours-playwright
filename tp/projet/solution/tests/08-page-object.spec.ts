// Attention : l'import vient de NOTRE fichier, pas de @playwright/test
import { test, expect } from '../fixtures/boutique';
import { compteValide } from '../donnees/utilisateurs';

test('parcours complet : se connecter, acheter, vider', { tag: '@smoke' }, async ({ connexion, produits, panier }) => {
  // test.step crée des étapes lisibles dans le rapport
  await test.step('se connecter', async () => {
    await connexion.ouvrir();
    await connexion.seConnecter(compteValide.email, compteValide.mdp);
    await expect(produits.titre).toBeVisible();
  });

  await test.step('remplir le panier', async () => {
    await produits.ajouter('Écran');
    await produits.ajouter('Souris', 3);
    await expect(produits.compteur).toHaveText('4');
  });

  await test.step('contrôler le total, puis vider', async () => {
    await panier.ouvrir();
    await expect(panier.total).toHaveText('248,70 €');   // 189 + 3 × 19,90
    await panier.vider();
    await expect(panier.messageVide).toBeVisible();
  });
});
