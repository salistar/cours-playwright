import { test as base, expect } from '@playwright/test';

type Commande = { id: string; produit: string; quantite: number; statut: string };

export const test = base.extend<{ commande: Commande }>({
  commande: async ({ request }, use) => {
    // 1. Préparer : créer une commande par l'API
    const reponse = await request.post('/api/commandes', {
      data: { produit: 'Clavier', quantite: 2 },
    });
    expect(reponse.status()).toBe(201);
    const commande: Commande = await reponse.json();

    // 2. Prêter : le test s'exécute ici
    await use(commande);

    // 3. Nettoyer : même si le test a échoué
    await request.delete(`/api/commandes/${commande.id}`);
  },
});

export { expect };
