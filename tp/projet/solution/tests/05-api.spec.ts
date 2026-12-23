import { test, expect } from '@playwright/test';

// « request » envoie des requêtes HTTP directes : aucun navigateur n'est ouvert.
test.describe('API', { tag: '@api' }, () => {
  test('GET /api/produits renvoie 4 produits', async ({ request }) => {
    const reponse = await request.get('/api/produits');

    expect(reponse.status()).toBe(200);
    const produits = await reponse.json();
    expect(produits).toHaveLength(4);
    // Vérifier une partie seulement de l'objet
    expect(produits[0]).toMatchObject({ nom: 'Clavier', prix: 49.9 });
  });

  test('POST /api/connexion refuse un mauvais mot de passe', async ({ request }) => {
    const reponse = await request.post('/api/connexion', {
      data: { email: 'testeur@example.com', mdp: 'mauvais' },
    });

    expect(reponse.status()).toBe(401);
    expect(await reponse.json()).toEqual({ erreur: 'Identifiants incorrects' });
  });
});
