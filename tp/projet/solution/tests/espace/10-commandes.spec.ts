import { test, expect } from '../../fixtures/commande';

test('la commande préparée est affichée', async ({ page, commande }) => {
  await page.goto('/commandes');

  // Retrouver LA ligne par son numéro, pas par sa position
  const ligne = page.getByRole('row').filter({
    has: page.getByRole('cell', { name: commande.id, exact: true }),
  });
  await expect(ligne.getByRole('cell')).toHaveText([commande.id, 'Clavier', '2', 'Créée']);
});

test('créer, relire, supprimer', async ({ request }) => {
  const creation = await request.post('/api/commandes', {
    data: { produit: 'Souris', quantite: 1 },
  });
  expect(creation.status()).toBe(201);
  const commande = await creation.json();
  expect(commande).toMatchObject({ produit: 'Souris', statut: 'Créée' });

  const lecture = await request.get(`/api/commandes/${commande.id}`);
  await expect(lecture).toBeOK();
  expect(await lecture.json()).toEqual(commande);

  expect((await request.delete(`/api/commandes/${commande.id}`)).status()).toBe(204);
  expect((await request.get(`/api/commandes/${commande.id}`)).status()).toBe(404);
});

// Valeurs limites de la quantité : de 1 à 10
const limites = [
  { quantite: 0, statut: 422 },
  { quantite: 1, statut: 201 },
  { quantite: 10, statut: 201 },
  { quantite: 11, statut: 422 },
];

for (const { quantite, statut } of limites) {
  test(`quantité ${quantite} : réponse ${statut}`, async ({ request }) => {
    const reponse = await request.post('/api/commandes', {
      data: { produit: 'Souris', quantite },
    });
    expect(reponse.status()).toBe(statut);
    if (statut === 201) await request.delete(`/api/commandes/${(await reponse.json()).id}`);
  });
}
