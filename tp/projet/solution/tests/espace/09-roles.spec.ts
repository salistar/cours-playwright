import { test, expect } from '@playwright/test';

test('un client arrive déjà connecté', async ({ page }) => {
  await page.goto('/commandes');
  await expect(page.getByText('Connecté : client@example.com')).toBeVisible();
});

test('un client ne voit pas l\'administration', async ({ page }) => {
  const reponse = await page.goto('/admin');
  expect(reponse?.status()).toBe(403);
  await expect(page.getByRole('heading', { name: 'Accès réservé' })).toBeVisible();
});

test.describe('administrateur', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test('un admin ouvre l\'administration', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible();
  });
});

test.describe('visiteur', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('un visiteur est renvoyé vers la connexion', async ({ page }) => {
    await page.goto('/commandes');
    await expect(page).toHaveURL('/espace');
  });

  test('l\'API refuse un visiteur', async ({ request }) => {
    const reponse = await request.get('/api/commandes');
    expect(reponse.status()).toBe(401);
  });
});

test('deux rôles dans le même test', async ({ browser }) => {
  const client = await browser.newContext({ storageState: 'playwright/.auth/client.json' });
  const admin = await browser.newContext({ storageState: 'playwright/.auth/admin.json' });
  try {
    const pageClient = await client.newPage();
    const pageAdmin = await admin.newPage();
    await pageClient.goto('/commandes');
    await pageAdmin.goto('/commandes');
    await expect(pageClient.getByText('client@example.com')).toBeVisible();
    await expect(pageAdmin.getByText('admin@example.com')).toBeVisible();
  } finally {
    await client.close();
    await admin.close();
  }
});

test('un client ne lit pas la commande d\'un autre', async ({ request, playwright, baseURL }) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: 'playwright/.auth/admin.json' });
  const creation = await admin.post('/api/commandes', { data: { produit: 'Écran', quantite: 1 } });
  const { id } = await creation.json();

  const lecture = await request.get(`/api/commandes/${id}`);
  expect(lecture.status()).toBe(404);   // le serveur ne confirme même pas qu'elle existe

  await admin.delete(`/api/commandes/${id}`);
  await admin.dispose();
});
