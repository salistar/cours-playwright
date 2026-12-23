import { test, expect } from '@playwright/test';

// VOLONTAIREMENT FRAGILE : trois tests utilisent la même liste de commandes.
for (const produit of ['Clavier', 'Souris', 'Écran']) {
  test(`une seule commande : ${produit}`, async ({ page }) => {
    await page.request.post('/api/session', {
      data: { email: 'client@example.com', mdp: 'client-demo' },
    });
    const r = await page.request.post('/api/commandes', { data: { produit, quantite: 1 } });
    const { id } = await r.json();

    await page.goto('/commandes');
    const lignes = page.locator('tbody').getByRole('row');
    await expect(lignes).toHaveCount(1, { timeout: 2_000 });

    await page.request.delete(`/api/commandes/${id}`);
  });
}
