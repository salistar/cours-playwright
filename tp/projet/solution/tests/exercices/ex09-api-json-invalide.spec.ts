import { test, expect } from '@playwright/test';

test('ex 9 : un corps illisible donne 400', async ({ request }) => {
  const reponse = await request.post('/api/connexion', {
    headers: { 'content-type': 'application/json' },
    data: Buffer.from('{ceci n\'est pas du JSON'),   // octets envoyés tels quels
  });

  expect(reponse.status()).toBe(400);
  expect(await reponse.json()).toEqual({ erreur: 'JSON invalide' });
});
