# TP 2. API, réseau simulé, données et Page Object

> Auteur : **Idriss Kriouile**, Tech Lead Automation et QA. Cours « Playwright avec TypeScript ».

**Durée** : environ 2 h. **Modules** : 5, 6 et 8. **Niveau** : intermédiaire.

**But** : tester sans navigateur, provoquer une panne, écrire quatre tests avec une seule boucle, puis ranger le code dans des objets de page.

**Départ** : le projet du TP 1, avec les fichiers `01` à `04`. Reste dans ce dossier pour toutes les commandes.

## Étape 1. Parler directement à l'API

Crée `tests/05-api.spec.ts` :

```typescript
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
```

**Avant.** On lance ces deux tests. Aucun navigateur ne s'ouvre : la fixture `request` envoie les demandes elle-même.

```console
PS> npx playwright test 05-api --project=chromium
```

```console
  ok 1 [chromium] › tests\05-api.spec.ts:15:3 › API › POST /api/connexion refuse un mauvais mot de passe @api (95ms)
  ok 2 [chromium] › tests\05-api.spec.ts:5:3 › API › GET /api/produits renvoie 4 produits @api (510ms)

  2 passed (2.9s)
```

**Lire le résultat.** Le refus répond en 95 ms. La liste prend environ une demi-seconde, car le site attend exprès 0,4 s pour imiter un vrai serveur. Le nom `[chromium]` est celui du **projet**, même sans navigateur.

## Étape 2. Provoquer une panne

Comment vérifier le message affiché quand le serveur tombe, sans le faire tomber ? On intercepte la demande. Crée `tests/06-erreur-serveur.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test('une erreur 500 affiche un message clair', async ({ page }) => {
  // Intercepter l'appel AVANT d'ouvrir la page, et répondre à la place du serveur
  await page.route('**/api/produits', (route) =>
    route.fulfill({ status: 500, json: { erreur: 'panne simulée' } }),
  );

  await page.goto('/produits');

  await expect(page.getByRole('alert')).toHaveText('Produits indisponibles.');
});

test('une liste inventée remplace celle du serveur', async ({ page }) => {
  await page.route('**/api/produits', (route) =>
    route.fulfill({ json: [{ id: 9, nom: 'Micro', prix: 35, stock: 1 }] }),
  );

  await page.goto('/produits');

  await expect(page.getByTestId('produit')).toHaveCount(1);
  await expect(page.getByTestId('produit')).toContainText('35,00 €');
});
```

**Avant.** On lance le fichier.

```console
PS> npx playwright test 06-erreur --project=chromium
```

```console
  ok 1 [chromium] › tests\06-erreur-serveur.spec.ts:14:1 › une liste inventée remplace celle du serveur (523ms)
  ok 2 [chromium] › tests\06-erreur-serveur.spec.ts:3:1 › une erreur 500 affiche un message clair (445ms)

  2 passed (3.0s)
```

**Lire le résultat.** La page a reçu notre fausse réponse. Attention : ces tests prouvent que **l'écran** réagit bien. Ils ne prouvent rien sur le vrai serveur. Il faut donc garder aussi des tests avec la vraie API.

**Expérience.** Déplace `page.goto` avant `page.route`, puis relance.

**Lire le résultat.** Le premier test échoue : la demande était déjà partie quand tu as posé l'interception. Remets l'ordre correct.

## Étape 3. Une boucle, quatre tests

Crée `donnees/utilisateurs.ts` :

```typescript
// Le compte d'essai affiché sur la page de connexion de la Boutique TP.
export const compteValide = { email: 'testeur@example.com', mdp: 'Secret123' };

// Chaque ligne deviendra un test : un nom clair, une saisie, un seul défaut.
export const comptesRefuses = [
  { cas: 'mauvais mot de passe', email: 'testeur@example.com', mdp: 'Secret124' },
  { cas: 'e-mail inconnu', email: 'inconnu@example.com', mdp: 'Secret123' },
  { cas: 'mot de passe en minuscules', email: 'testeur@example.com', mdp: 'secret123' },
  { cas: 'espace en trop à la fin', email: 'testeur@example.com', mdp: 'Secret123 ' },
];
```

Puis `tests/07-donnees-multiples.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';
import { comptesRefuses } from '../donnees/utilisateurs';

// La boucle crée un test par ligne de données. Chaque titre doit être unique.
for (const { cas, email, mdp } of comptesRefuses) {
  test(`connexion refusée : ${cas}`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
  });
}
```

Chaque ligne contient **un seul** défaut. Si le test échoue, tu sais lequel.

## Étape 4. Ranger dans des objets de page

Crée `pages/ConnexionPage.ts` :

```typescript
import type { Locator, Page } from '@playwright/test';

// Tout ce qu'il faut savoir de la page de connexion est ici, et nulle part ailleurs.
export class ConnexionPage {
  readonly email: Locator;
  readonly motDePasse: Locator;
  readonly bouton: Locator;
  readonly erreur: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('E-mail');
    this.motDePasse = page.getByLabel('Mot de passe');
    this.bouton = page.getByRole('button', { name: 'Se connecter' });
    this.erreur = page.getByRole('alert');
  }

  async ouvrir() {
    await this.page.goto('/');
  }

  // Une action du point de vue de l'utilisateur, pas une suite de clics
  async seConnecter(email: string, motDePasse: string) {
    await this.email.fill(email);
    await this.motDePasse.fill(motDePasse);
    await this.bouton.click();
  }
}
```

`pages/ProduitsPage.ts` :

```typescript
import type { Locator, Page } from '@playwright/test';

export class ProduitsPage {
  readonly titre: Locator;
  readonly recherche: Locator;
  readonly produits: Locator;
  readonly compteur: Locator;

  constructor(readonly page: Page) {
    this.titre = page.getByRole('heading', { name: 'Produits' });
    this.recherche = page.getByLabel('Rechercher');
    this.produits = page.getByTestId('produit');
    this.compteur = page.getByTestId('compteur');
  }

  async ouvrir() {
    await this.page.goto('/produits');
  }

  // Le paramètre « fois » vaut 1 si on ne le donne pas
  async ajouter(nom: string, fois = 1) {
    for (let i = 0; i < fois; i++) {
      await this.page.getByRole('button', { name: `Ajouter ${nom}` }).click();
    }
  }
}
```

et `pages/PanierPage.ts` :

```typescript
import type { Locator, Page } from '@playwright/test';

export class PanierPage {
  readonly lignes: Locator;
  readonly total: Locator;
  readonly messageVide: Locator;

  constructor(readonly page: Page) {
    this.lignes = page.getByTestId('ligne');
    this.total = page.getByTestId('total');
    this.messageVide = page.getByText('Votre panier est vide.');
  }

  async ouvrir() {
    await this.page.goto('/panier');
  }

  async vider() {
    await this.page.getByRole('button', { name: 'Vider le panier' }).click();
  }
}
```

Ces classes ne contiennent aucune vérification métier : elles savent **comment** agir. Le test, lui, dit **ce qui** doit être vrai.

Crée ensuite `fixtures/boutique.ts`, qui prépare ces pages pour chaque test :

```typescript
import { test as base } from '@playwright/test';
import { ConnexionPage } from '../pages/ConnexionPage';
import { ProduitsPage } from '../pages/ProduitsPage';
import { PanierPage } from '../pages/PanierPage';

type Boutique = {
  connexion: ConnexionPage;
  produits: ProduitsPage;
  panier: PanierPage;
};

// On étend le « test » de Playwright : il sait maintenant préparer nos trois pages.
export const test = base.extend<Boutique>({
  connexion: async ({ page }, use) => {
    await use(new ConnexionPage(page));   // « use » donne l'objet au test
  },
  produits: async ({ page }, use) => {
    await use(new ProduitsPage(page));
  },
  panier: async ({ page }, use) => {
    await use(new PanierPage(page));
  },
});

export { expect } from '@playwright/test';
```

Et enfin `tests/08-page-object.spec.ts` :

```typescript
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
```

**Avant.** On lance les données multiples et le parcours complet.

```console
PS> npx playwright test 07-donnees 08-page --project=chromium
```

```console
  ok 2 [chromium] › tests\07-donnees-multiples.spec.ts:6:3 › connexion refusée : e-mail inconnu (553ms)
  ok 1 [chromium] › tests\07-donnees-multiples.spec.ts:6:3 › connexion refusée : mauvais mot de passe (629ms)
  ok 3 [chromium] › tests\07-donnees-multiples.spec.ts:6:3 › connexion refusée : mot de passe en minuscules (503ms)
  ok 4 [chromium] › tests\07-donnees-multiples.spec.ts:6:3 › connexion refusée : espace en trop à la fin (389ms)
  ok 5 [chromium] › tests\08-page-object.spec.ts:5:1 › parcours complet : se connecter, acheter, vider @smoke (1.5s)

  5 passed (4.9s)
```

**Lire le résultat.** Quatre titres différents viennent d'une seule boucle. Si deux lignes avaient le même titre, Playwright refuserait de démarrer.

## Étape 5. Choisir les tests avec une étiquette

**Avant.** On lance seulement les contrôles essentiels, marqués `@smoke`. Les guillemets sont nécessaires dans PowerShell, où `@` a un sens spécial.

```console
PS> npx playwright test --grep "@smoke" --project=chromium
```

**Lire le résultat.** Trois tests : la connexion réussie, l'ajout au panier et le parcours complet. Sans `--project`, tu en aurais neuf, trois par navigateur.

## Exercices

1. **Moyen.** Coupe le réseau pour `/api/produits` et vérifie le message.
2. **Moyen.** Prépare un panier de deux écrans sans aucun clic, puis vérifie le total.
3. **Difficile.** Vérifie que « Chargement… » s'affiche, puis disparaît, sans pause fixe.
4. **Réflexion.** Un collègue met tous les `expect` dans les objets de page. Que lui réponds-tu ?

## Solutions

**1.**

```typescript
import { test, expect } from '@playwright/test';

test('ex 10 : réseau coupé, message affiché', async ({ page }) => {
  await page.route('**/api/produits', (route) => route.abort('internetdisconnected'));
  await page.goto('/produits');

  await expect(page.getByRole('alert')).toHaveText('Produits indisponibles.');
});
```

**2.**

```typescript
import { test, expect } from '@playwright/test';

test('ex 8 : un panier préparé sans cliquer', async ({ page }) => {
  // Ce script s'exécute dans la page, avant ceux du site
  await page.addInitScript(() => {
    localStorage.setItem('panier', JSON.stringify([{ id: 3, nom: 'Écran', prix: 189, q: 2 }]));
  });

  await page.goto('/panier');

  await expect(page.getByTestId('ligne')).toContainText('Écran × 2');
  await expect(page.getByTestId('total')).toHaveText('378,00 €');
});
```

`addInitScript` s'exécute avant le code du site. Limite : on suppose connaître le format interne du panier. Garde donc au moins un test qui passe par les clics.

**3.**

```typescript
import { test, expect } from '@playwright/test';

test('ex 11 : « Chargement… » puis la liste', async ({ page }) => {
  // Retenir la réponse jusqu'à ce que le test la libère
  let liberer = () => {};
  const feuVert = new Promise<void>((ok) => { liberer = ok; });
  await page.route('**/api/produits', async (route) => {
    await feuVert;
    await route.continue();
  });

  await page.goto('/produits');
  await expect(page.getByText('Chargement…')).toBeVisible();

  liberer();
  await expect(page.getByTestId('produit')).toHaveCount(4);
  await expect(page.getByText('Chargement…')).toBeHidden();
});
```

Le test tient la réponse en otage, puis la libère. Aucune durée n'est devinée.

**4.** Une vérification cachée dans une page rend le test difficile à lire, et empêche de réutiliser la page dans un cas d'erreur. Une exception raisonnable : attendre que la page soit prête.

## Tu as réussi si

- tu sais dire ce que prouve un test avec une fausse réponse, et ce qu'il ne prouve pas ;
- un changement du bouton « Se connecter » ne demanderait qu'une seule correction ;
- `npm run types` ne signale aucune erreur.
