# TP 3. Rôles, données indépendantes et enquête

> Auteur : **Idriss Kriouile**, Tech Lead Automation et QA. Cours « Playwright avec TypeScript ».

**Durée** : environ 2 h 30. **Modules** : 7, 10 et 11. **Niveau** : avancé.

**But** : se connecter une seule fois, vérifier les droits de deux rôles, créer ses propres données, puis enquêter sur quatre tests cassés exprès.

**Départ** : le projet du TP 2. Copie depuis `tp/projet/solution` : `playwright.config.ts`, `playwright.debogage.config.ts` et le dossier `debogage/`.

La boutique a un espace client à l'adresse `/espace`, avec deux comptes de démonstration : `client@example.com` et `admin@example.com`. Leurs mots de passe d'essai sont lus dans les variables `MDP_CLIENT` et `MDP_ADMIN`, avec une valeur de démonstration par défaut. Dans une vraie application, il n'y a pas de valeur par défaut dans le code.

## Étape 1. Enregistrer deux sessions

Crée `tests/connexion.setup.ts` :

```typescript
import { test as setup, expect } from '@playwright/test';

const comptes = [
  { role: 'client', mdp: process.env.MDP_CLIENT ?? 'client-demo' },
  { role: 'admin', mdp: process.env.MDP_ADMIN ?? 'admin-demo' },
];

for (const { role, mdp } of comptes) {
  setup(`connexion ${role}`, async ({ page }) => {
    await page.goto('/espace');
    await page.getByLabel('E-mail').fill(`${role}@example.com`);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Entrer' }).click();

    // La preuve que la session existe, AVANT de l'enregistrer
    await expect(page.getByRole('heading', { name: 'Mes commandes' })).toBeVisible();
    await page.context().storageState({ path: `playwright/.auth/${role}.json` });
  });
}
```

**Avant.** On lance seulement le projet de préparation.

```console
PS> npx playwright test --project=setup
```

```console
  ok 2 [setup] › tests\connexion.setup.ts:9:3 › connexion admin (372ms)
  ok 1 [setup] › tests\connexion.setup.ts:9:3 › connexion client (405ms)

  2 passed (1.7s)
```

**Lire le résultat.** Deux fichiers apparaissent dans `playwright/.auth/`. Ils contiennent les cookies de session : ils valent un mot de passe. Vérifie que `playwright/.auth/` est bien dans `.gitignore`.

## Étape 2. Vérifier les droits

Crée `tests/espace/09-roles.spec.ts` :

```typescript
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
```

Remarque deux choses. On vérifie les droits **sur le serveur**, pas seulement l'absence d'un bouton. Et un client qui demande la commande d'un autre reçoit 404 : le serveur ne révèle même pas qu'elle existe.

## Étape 3. Créer ses propres données

Crée `fixtures/commande.ts` :

```typescript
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
```

Puis `tests/espace/10-commandes.spec.ts` :

```typescript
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
```

**Avant.** On lance le projet `espace`. Sa dépendance `setup` part automatiquement avant lui.

```console
PS> npx playwright test --project=espace
```

```console
Running 15 tests using 3 workers

  ok  2 [setup] › tests\connexion.setup.ts:9:3 › connexion client (355ms)
  ok  1 [setup] › tests\connexion.setup.ts:9:3 › connexion admin (359ms)
  ok  3 [espace] › tests\espace\09-roles.spec.ts:3:1 › un client arrive déjà connecté (306ms)
  ...
  15 passed (3.0s)
```

**Lire le résultat.** Quinze tests : deux préparations et treize tests. Si la préparation échouait, tu lirais `13 did not run`. Corrige alors la connexion, pas les treize tests.

## Étape 4. Première enquête : un total différent

**Avant.** On lance un test volontairement faux, avec une configuration spéciale qui enregistre toujours la trace.

```console
PS> npx playwright test -c playwright.debogage.config.ts 01-total-faux
```

```console
    Locator:  getByTestId('total')
    Expected: "49,90 €"
    Received: "99,80 €"
    Timeout:  5000ms
```

**Lire le résultat.** Ne corrige rien pour l'instant. Écris sur un papier : combien coûtent deux claviers ? Qui a raison ?

**Avant.** On ouvre la trace, l'enregistrement complet du test.

```console
PS> npx playwright show-trace test-results\01-total-faux-total-de-deux-claviers-chromium\trace.zip
```

**Lire le résultat.** Une fenêtre s'ouvre. À gauche, trouve les deux clics sur « Ajouter Clavier ». Clique sur la dernière action, en rouge : la page montre bien 99,80 €. La règle dit 2 × 49,90 = 99,80. **Le test a tort.** La correction est dans `02-total-corrige.spec.ts`.

## Étape 5. Deuxième enquête : vert seul, rouge ensemble

**Avant.** On lance trois tests qui partagent le même compte, avec un seul worker.

```console
PS> npx playwright test -c playwright.debogage.config.ts 07-donnee --workers=1
```

```console
  3 passed (2.3s)
```

**Avant.** Exactement la même chose, avec trois workers.

```console
PS> npx playwright test -c playwright.debogage.config.ts 07-donnee --workers=3
```

```console
  Expected: 1
  Received: 3
```

**Lire le résultat.** Chaque test croit être seul, mais les commandes des autres sont visibles. Selon le moment exact, deux ou trois tests échouent : nous avons observé les deux cas. Corrige en cherchant **ta** ligne par son numéro, comme à l'étape 3.

## Étape 6. Troisième enquête : le test instable

**Avant.** On répète vingt fois le même test, pour mesurer son instabilité.

```console
PS> npx playwright test -c playwright.debogage.config.ts 05-instable --repeat-each=20 --reporter=dot
```

```console
Running 20 tests using 3 workers
··F··F···F·F·FF·FFF·
```

**Lire le résultat.** Un point est une réussite, `F` un échec. Ici, 9 échecs sur 20. Ton tirage sera différent, et sur une machine très rapide il peut être tout vert. Ouvre le fichier : une pause de 355 ms, puis une lecture unique.

**Avant.** On mesure la version corrigée, de la même façon.

```console
PS> npx playwright test -c playwright.debogage.config.ts 06-stable --repeat-each=20 --reporter=dot
```

```console
····················
  20 passed (13.7s)
```

**Lire le résultat.** Vingt sur vingt. On a changé la cause, pas la durée.

## Exercices

1. **Moyen.** Le fichier `03-bouton-introuvable.spec.ts` échoue. Trouve la cause sans ouvrir le site.
2. **Moyen.** Le fichier `04-localisateur-ambigu.spec.ts` échoue. Propose deux corrections, et dis laquelle tu préfères.
3. **Difficile.** Corrige `07-donnee-partagee.spec.ts` pour qu'il passe avec trois workers.
4. **Réflexion.** Ton chef propose `retries: 3` partout. Que réponds-tu ?

## Solutions

**1.** Le journal s'arrête à `waiting for getByRole('button', { name: 'Ajouter le clavier' })`. Le bouton n'existe pas sous ce nom : il s'appelle « Ajouter Clavier ». Augmenter le délai ne servirait à rien.

**2.** On peut choisir un élément par sa position avec `first()`, ou le décrire mieux, avec son nom ou un filtre. La seconde solution est meilleure : elle continue de viser le bon élément si l'ordre change.

**3.** Remplace le comptage par une recherche de ta propre commande :

```typescript
await page.goto('/commandes');
const maLigne = page.getByRole('row').filter({
  has: page.getByRole('cell', { name: id, exact: true }),
});
await expect(maLigne).toHaveCount(1);
```

**4.** Une relance évite un blocage ponctuel, mais elle cache la cause et rallonge la suite. Propose plutôt une ou deux relances dans la CI, une lecture quotidienne des tests `flaky`, et un responsable pour chacun.

## Tu as réussi si

- aucun test ne se connecte par l'écran, sauf la préparation ;
- chaque test crée et supprime ses données ;
- pour chaque échec, tu sais dire qui a tort et pourquoi.
