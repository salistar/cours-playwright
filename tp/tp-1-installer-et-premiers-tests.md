# TP 1. Installer Playwright et écrire les premiers tests

> Auteur : **Idriss Kriouile**, Tech Lead Automation et QA. Cours « Playwright avec TypeScript ».

**Durée** : environ 2 h. **Modules** : 1 à 4. **Niveau** : débutant.

**But** : partir d'une machine sans rien, obtenir un premier test vert dans trois navigateurs, puis tester la connexion, la recherche et le panier de la Boutique TP.

**Ce qu'il te faut** : Windows, macOS ou Linux, Node.js 22, 24 ou 26, un éditeur (Visual Studio Code convient), environ 2 Go libres.

Les sorties ci-dessous viennent d'exécutions réelles sous Windows. Les durées et l'ordre des lignes changent d'une machine à l'autre : c'est normal. Les longs chemins et certaines lignes sont raccourcis.

> Sous Windows, si PowerShell refuse `npm` ou `npx` à cause de la politique d'exécution, écris `npm.cmd` et `npx.cmd`. Tu n'as pas à changer la sécurité de ta machine.

## Étape 1. Préparer le projet

Copie le dossier `tp/projet/depart` à l'endroit de ton choix, par exemple `Documents\boutique-playwright`, puis ouvre un terminal dans ce dossier.

**Avant.** On vérifie que Node.js est installé. C'est lui qui exécute Playwright.

```console
PS> node --version
```

**Lire le résultat.** Un numéro comme `v24.…` s'affiche. S'il commence par 22, 24 ou 26, continue. Si la commande est inconnue, installe Node.js depuis son site officiel, puis ouvre un **nouveau** terminal.

**Avant.** On installe les paquets du projet, dans les versions exactes notées dans `package-lock.json`.

```console
PS> npm ci
```

```console
added 7 packages, and audited 8 packages in 3s
found 0 vulnerabilities
```

**Lire le résultat.** Sept paquets sont ajoutés, et un dossier `node_modules` apparaît. Il ne va jamais dans Git. Si tu lis `can only install with an existing package-lock.json`, tu n'es pas dans le bon dossier.

**Avant.** On télécharge les navigateurs pilotés par Playwright. Ils sont rangés à part et ne touchent pas à ton navigateur habituel. C'est l'étape la plus longue.

```console
PS> npx playwright install
```

**Lire le résultat.** Des barres de téléchargement défilent pour Chromium, Firefox et WebKit. Si rien ne s'affiche, ils sont déjà installés. Derrière un proxy d'entreprise, demande la configuration à ton équipe informatique.

**Avant.** On contrôle la version installée dans le projet.

```console
PS> npx playwright --version
```

```console
Version 1.66.1
```

**Lire le résultat.** La version des navigateurs dépend de ce numéro. Après chaque mise à jour du paquet, relance `npx playwright install`.

## Étape 2. Visiter la boutique

**Avant.** On démarre le petit site d'entraînement, pour le voir de tes yeux avant de le tester.

```console
PS> npm run site
```

```console
Boutique TP : http://localhost:4300
```

**Lire le résultat.** Le terminal reste occupé : le site tourne. Ouvre l'adresse dans ton navigateur. Connecte-toi avec le compte d'essai affiché sur la page, cherche « clav », ajoute un clavier, regarde le panier. Note ce que tu vois : ce seront tes tests. Arrête ensuite le site avec `Ctrl+C`.

## Étape 3. Lancer le premier test

Ouvre `tests/01-premier-test.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test('la page de connexion s\'affiche', async ({ page }) => {
  // 1. Ouvrir la page d'accueil du site (baseURL est dans la configuration)
  await page.goto('/');

  // 2. Vérifier le titre de l'onglet
  await expect(page).toHaveTitle('Connexion | Boutique TP');

  // 3. Vérifier qu'un titre « Connexion » est visible dans la page
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
});
```

**Avant.** On lance tous les tests du projet. Playwright démarre lui-même le site, puis l'arrête.

```console
PS> npx playwright test
```

```console
Running 3 tests using 3 workers

  ok 2 [chromium] › tests\01-premier-test.spec.ts:3:1 › la page de connexion s'affiche (748ms)
  ok 3 [webkit] › tests\01-premier-test.spec.ts:3:1 › la page de connexion s'affiche (709ms)
  ok 1 [firefox] › tests\01-premier-test.spec.ts:3:1 › la page de connexion s'affiche (2.3s)

  3 passed (5.7s)
```

**Lire le résultat.** Tu as écrit un test, et trois se sont exécutés : un par navigateur. `ok` veut dire réussi. Entre crochets, le navigateur. Le nombre après le nom du fichier est la ligne du test.

**Avant.** On ouvre le rapport HTML de cette exécution.

```console
PS> npx playwright show-report
```

**Lire le résultat.** Une page s'ouvre dans le navigateur. Clique sur un test pour voir ses étapes. Reviens au terminal et fais `Ctrl+C` pour fermer le petit serveur du rapport.

## Étape 4. Tester la connexion

Crée `tests/02-connexion.spec.ts`. Essaie d'abord seul : une connexion réussie, une connexion refusée, un formulaire vide. Compare ensuite avec cette solution.

```typescript
import { test, expect } from '@playwright/test';

test.describe('Connexion', () => {
  // Avant chaque test : partir de la page de connexion
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('réussie avec le compte d\'essai', { tag: '@smoke' }, async ({ page }) => {
    // Agir : remplir les deux champs, puis cliquer
    await page.getByLabel('E-mail').fill('testeur@example.com');
    await page.getByLabel('Mot de passe').fill('Secret123');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Vérifier : nouvelle adresse et nouveau titre
    await expect(page).toHaveURL('/produits');
    await expect(page.getByRole('heading', { name: 'Produits' })).toBeVisible();
  });

  test('refusée avec un mauvais mot de passe', async ({ page }) => {
    await page.getByLabel('E-mail').fill('testeur@example.com');
    await page.getByLabel('Mot de passe').fill('mauvais');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Le message d'erreur s'affiche et on reste sur la page
    await expect(page.getByRole('alert')).toHaveText('E-mail ou mot de passe incorrect.');
    await expect(page).toHaveURL('/');
  });

  test('bloquée quand les champs sont vides', async ({ page }) => {
    // Compter les appels à l'API : il ne doit y en avoir aucun
    let appels = 0;
    page.on('request', (requete) => {
      if (requete.url().endsWith('/api/connexion')) appels++;
    });

    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Le navigateur signale lui-même que le champ obligatoire est vide
    await expect(page.getByLabel('E-mail')).toHaveJSProperty('validity.valueMissing', true);
    await expect(page.getByLabel('E-mail')).toBeFocused();
    expect(appels).toBe(0);
  });
});
```

**Avant.** On lance ce seul fichier, dans un seul navigateur. C'est le réglage à utiliser pendant l'écriture : la réponse arrive vite.

```console
PS> npx playwright test 02-connexion --project=chromium
```

```console
Running 3 tests using 3 workers

  ok 1 [chromium] › tests\02-connexion.spec.ts:20:3 › Connexion › refusée avec un mauvais mot de passe (543ms)
  ok 3 [chromium] › tests\02-connexion.spec.ts:30:3 › Connexion › bloquée quand les champs sont vides (608ms)
  ok 2 [chromium] › tests\02-connexion.spec.ts:9:3 › Connexion › réussie avec le compte d'essai @smoke (718ms)

  3 passed (2.9s)
```

**Lire le résultat.** Les tests ne finissent pas dans l'ordre du fichier, car trois workers travaillent ensemble. Chaque test repart d'une page neuve, donc l'ordre n'a pas d'importance.

## Étape 5. Casser un test exprès

Un test qui n'a jamais été rouge ne prouve rien. Remplace le message attendu `'E-mail ou mot de passe incorrect.'` par `'Erreur'`.

**Avant.** On relance seulement le test dont le titre contient « mauvais », avec l'option `-g`.

```console
PS> npx playwright test 02-connexion --project=chromium -g "mauvais"
```

```console
  x  1 [chromium] › tests\02-connexion.spec.ts:20:3 › Connexion › refusée avec un mauvais mot de passe (5.5s)

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByRole('alert')
    Expected: "Erreur"
    Received: "E-mail ou mot de passe incorrect."
    Timeout:  5000ms

    > 26 |     await expect(page.getByRole('alert')).toHaveText('Erreur');
```

**Lire le résultat.** `Expected` est ce que demande le test, `Received` ce que montre la page. Le test a duré 5,5 s, car l'assertion réessaie pendant cinq secondes avant d'abandonner. La ligne en cause est la 26. Remets le bon texte et vérifie que tout redevient vert.

## Étape 6. Recherche et panier

Crée `tests/03-recherche.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test.describe('Recherche', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/produits');
    // La liste arrive après environ 0,4 s : attendre les 4 produits
    await expect(page.getByTestId('produit')).toHaveCount(4);
  });

  test('avec résultat : seul le clavier reste', async ({ page }) => {
    await page.getByLabel('Rechercher').fill('clav');

    await expect(page.getByTestId('produit')).toHaveCount(1);
    await expect(page.getByTestId('produit')).toContainText('Clavier');
  });

  test('sans résultat : un message l\'explique', async ({ page }) => {
    await page.getByLabel('Rechercher').fill('imprimante');

    await expect(page.getByText('Aucun produit trouvé.')).toBeVisible();
    await expect(page.getByTestId('produit')).toHaveCount(0);
  });
});
```

Puis `tests/04-panier.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test.describe('Panier', { tag: '@panier' }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/produits');
  });

  test('ajouter un produit met le compteur à 1', { tag: '@smoke' }, async ({ page }) => {
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();

    await expect(page.getByRole('status')).toHaveText('Clavier ajouté au panier.');
    await expect(page.getByTestId('compteur')).toHaveText('1');
  });

  test('un produit épuisé ne peut pas être ajouté', async ({ page }) => {
    const bouton = page.getByRole('button', { name: 'Ajouter Casque' });

    await expect(bouton).toBeDisabled();
    await expect(bouton).toHaveText('Épuisé');
  });

  test('le total additionne prix et quantités', async ({ page }) => {
    // 2 claviers à 49,90 € et 1 souris à 19,90 € = 119,70 €
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
    await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
    await page.getByRole('button', { name: 'Ajouter Souris' }).click();
    await page.getByRole('link', { name: 'Panier' }).click();

    await expect(page.getByTestId('ligne')).toHaveCount(2);
    await expect(page.getByTestId('ligne').first()).toContainText('Clavier × 2');
    await expect(page.getByTestId('total')).toHaveText('119,70 €');
  });

  test('vider le panier supprime tout', async ({ page }) => {
    await page.getByRole('button', { name: 'Ajouter Souris' }).click();
    await page.goto('/panier');
    await page.getByRole('button', { name: 'Vider le panier' }).click();

    await expect(page.getByText('Votre panier est vide.')).toBeVisible();
    await expect(page.getByTestId('compteur')).toHaveText('0');
  });
});
```

**Avant.** On lance les deux nouveaux fichiers. Donne un nom assez précis : le filtre cherche dans le **chemin complet**. Avec un simple `04`, un dossier parent dont le nom contient « 04 » ferait partir tous les tests. Cela nous est arrivé en préparant ce TP.

```console
PS> npx playwright test 03-recherche 04-panier --project=chromium
```

```console
  6 passed (5.2s)
```

**Lire le résultat.** Deux tests de recherche et quatre tests de panier. Si tu en vois plus, ton filtre est trop large.

**Avant.** On vérifie les types, comme le fera la CI.

```console
PS> npm run types
```

**Lire le résultat.** Aucune erreur affichée : tout va bien. Sinon, tu lis le fichier, la ligne et la colonne du problème.

## Exercices

1. **Facile.** Vérifie que le lien « Produits » du menu mène à la page des produits.
2. **Moyen.** Vérifie que le panier survit au rechargement de la page.
3. **Moyen.** Vérifie la connexion avec la touche Entrée, sans cliquer sur le bouton.
4. **Réflexion.** Pourquoi ne pas écrire `page.locator('article:nth-child(4) button')` pour le bouton du casque ?

## Solutions

**1.** Voir `tests/exercices/ex01-navigation.spec.ts` dans la solution : un `getByRole('link', …)`, un clic, puis `toHaveURL('/produits')`.

**2.**

```typescript
import { test, expect } from '@playwright/test';

test('ex 6 : le panier survit au rechargement', async ({ page }) => {
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Ajouter Écran' }).click();
  await expect(page.getByTestId('compteur')).toHaveText('1');

  await page.reload();

  await expect(page.getByTestId('compteur')).toHaveText('1');
});
```

On vérifie le compteur **avant** de recharger : on est ainsi certain que l'ajout est terminé.

**3.** Voir `ex03-touche-entree.spec.ts` : `await page.getByLabel('Mot de passe').press('Enter')`.

**4.** Ce sélecteur dépend de la place du casque dans la liste. Si un produit est ajouté au début, le test vise un autre article, et peut même rester vert pour de mauvaises raisons.

## Tu as réussi si

- le premier test est vert dans trois navigateurs ;
- tu sais lancer un fichier, un navigateur, un test par son titre ;
- tu as vu un échec, et tu sais lire `Expected` et `Received` ;
- aucun de tes tests ne contient `waitForTimeout`.
