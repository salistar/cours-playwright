# TP 4. Apparence, clavier, répartition et CI

> Auteur : **Idriss Kriouile**, Tech Lead Automation et QA. Cours « Playwright avec TypeScript ».

**Durée** : environ 1 h 30. **Modules** : 9, 10 et 12. **Niveau** : avancé.

**But** : détecter un changement d'apparence, vérifier un parcours au clavier, partager la suite en deux parts, puis préparer la CI.

**Départ** : le projet du TP 3.

## Étape 1. Un test visuel et une structure

Crée `tests/visuel/11-visuel.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test('la carte du clavier garde son apparence', async ({ page }) => {
  await page.goto('/produits');
  const carte = page.getByTestId('produit').filter({ hasText: 'Clavier' });
  await expect(carte).toHaveScreenshot('carte-clavier.png');
});

test('la structure du menu ne change pas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation')).toMatchAriaSnapshot(`
    - navigation:
      - link "Connexion"
      - link "Produits"
      - link "Panier (0)"
  `);
});
```

Puis `tests/visuel/12-clavier.spec.ts` :

```typescript
import { test, expect } from '@playwright/test';

test('se connecter au clavier, sans souris', async ({ page }) => {
  await page.goto('/');

  // Trois liens dans le menu, puis le champ e-mail
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.getByLabel('E-mail')).toBeFocused();

  await page.keyboard.type('testeur@example.com');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Secret123');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/produits');
});
```

**Avant.** On lance le projet `visuel` pour la première fois.

```console
PS> npx playwright test --project=visuel
```

```console
  ok 2 [visuel] › tests\visuel\11-visuel.spec.ts:9:1 › la structure du menu ne change pas (451ms)
  ok 3 [visuel] › tests\visuel\12-clavier.spec.ts:3:1 › se connecter au clavier, sans souris (633ms)
  x  1 [visuel] › tests\visuel\11-visuel.spec.ts:3:1 › la carte du clavier garde son apparence (1.8s)

    Error: A snapshot doesn't exist at ...
```

**Lire le résultat.** Un échec normal : l'image de référence n'existait pas. Playwright vient de l'écrire dans `11-visuel.spec.ts-snapshots`. **Ouvre-la** : est-ce bien la carte du clavier, complète et propre ?

**Avant.** On relance, maintenant que la référence existe.

```console
PS> npx playwright test --project=visuel
```

```console
  3 passed (3.7s)
```

**Lire le résultat.** L'image actuelle est identique à la référence.

## Étape 2. Provoquer un changement

Dans `site/server.mjs`, cherche `button{background:#12344d` et remplace la couleur par `#8c1c13`.

**Avant.** On relance le projet visuel.

```console
PS> npx playwright test --project=visuel
```

```console
  Error: expect(locator).toHaveScreenshot(expected) failed

    3623 pixels (ratio 0.06 of all image pixels) are different.

    Snapshot: carte-clavier.png
```

**Lire le résultat.** Seule la capture échoue. Le test de structure et le test au clavier restent verts : la couleur ne change ni les noms, ni les liens. Ouvre le rapport avec `npx playwright show-report`, et regarde l'onglet `Diff`.

**Remets la couleur d'origine.** Si le changement était voulu, tu aurais lancé la commande suivante. Ne la lance jamais par réflexe.

```console
PS> npx playwright test --project=visuel --update-snapshots
```

**Lire le résultat.** Les images de référence différentes sont réécrites. Il faut ensuite les relire une par une avant de les valider dans Git.

## Étape 3. Partager la suite en deux

**Avant.** On lance la première moitié des tests, avec un rapport partiel au format `blob`.

```console
PS> npx playwright test --project=chromium --project=espace --shard=1/2 --reporter=blob
```

```console
Running 16 tests using 3 workers, shard 1 of 2
```

**Avant.** On range ce fichier ailleurs, car l'exécution suivante vide le dossier `blob-report`.

```console
PS> mkdir blobs
PS> copy blob-report\*.zip blobs\
```

**Lire le résultat.** Le dossier `blobs` contient un fichier dont le nom finit par `-1.zip`.

**Avant.** La seconde moitié, puis la même copie.

```console
PS> npx playwright test --project=chromium --project=espace --shard=2/2 --reporter=blob
PS> copy blob-report\*.zip blobs\
```

```console
Running 18 tests using 3 workers, shard 2 of 2
```

**Lire le résultat.** 16 et 18 : le partage n'est pas toujours égal, car le projet de préparation est ajouté à la part qui en a besoin.

**Avant.** On réunit les deux morceaux en un seul rapport.

```console
PS> npx playwright merge-reports --reporter=html ./blobs
```

```console
extracting: blobs\report-chromium-espace-1.zip
extracting: blobs\report-chromium-espace-2.zip
merging events
processing test events
building final report
finished building report
```

**Lire le résultat.** Le dossier `playwright-report` contient un rapport de 34 tests, soit 16 + 18. Vérifie toujours ce total : un morceau absent donne un rapport vert, mais incomplet.

## Étape 4. Se comporter comme le serveur

**Avant.** Ajoute `test.only` au premier test, puis lance avec la variable `CI`.

```console
PS> $env:CI = "1"
PS> npx playwright test --project=chromium
```

```console
Error: item focused with '.only' is not allowed due to the 'forbidOnly' option
```

**Lire le résultat.** Heureusement ! Sans ce réglage, un seul test aurait tourné, et la CI aurait été verte. Retire `.only`.

**Avant.** On supprime la variable, pour retrouver le comportement normal.

```console
PS> Remove-Item Env:CI
```

**Lire le résultat.** Rien ne s'affiche. La commande suivante utilisera de nouveau trois workers.

## Étape 5. Le fichier de CI

Crée `.github/workflows/playwright.yml` :

```yaml
name: Tests Playwright
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read            # le travail lit le code, rien de plus

jobs:
  tests:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    strategy:
      fail-fast: false      # une part en échec n'arrête pas les autres
      matrix:
        part: [1, 2, 3]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run types
      - run: npx playwright install --with-deps chromium
      # Le projet « visuel » est absent : ses images de référence viennent de Windows
      - run: npx playwright test --project=chromium --project=espace --shard=${{ matrix.part }}/3 --reporter=blob
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: blob-${{ matrix.part }}
          path: blob-report/
          retention-days: 1

  rapport:
    if: ${{ !cancelled() }}
    needs: tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - uses: actions/download-artifact@v8
        with:
          path: blobs
          pattern: blob-*
          merge-multiple: true
      - run: npx playwright merge-reports --reporter=html ./blobs
      - uses: actions/upload-artifact@v7
        with:
          name: rapport-playwright
          path: playwright-report/
          retention-days: 14
```

> **À savoir.** Ce fichier a été relu et sa syntaxe YAML contrôlée, mais il n'a pas été exécuté sur GitHub pour ce cours. Les commandes Playwright qu'il contient ont été lancées en local. Si un numéro de version d'action n'existe plus ou a changé, consulte la page de l'action.

Le projet `visuel` n'y figure pas : ses images viennent de Windows, et le serveur est sous Linux.

## Exercices

1. **Facile.** Quelle ligne garantit un rapport même après un échec ?
2. **Moyen.** Écris un instantané ARIA du formulaire de connexion.
3. **Difficile.** Adapte ce fichier pour lancer Firefox et WebKit chaque nuit.
4. **Étude de cas.** 200 tests, 40 minutes, 5 % d'instables. Écris un plan en quatre étapes.

## Solutions

**1.** `if: ${{ !cancelled() }}`. Sans cette condition, l'étape serait sautée après un échec.

**2.** Une réponse possible :

```typescript
await expect(page.getByRole('main')).toMatchAriaSnapshot(`
  - main:
    - heading "Connexion" [level=1]
    - textbox "E-mail" [required]
    - textbox "Mot de passe" [required]
    - paragraph:
      - button "Se connecter"
`);
```

Le bouton est dans un paragraphe, et les champs sont obligatoires : l'instantané le dit. En cas d'échec, compare avec les lignes `+` du message, qui montrent la structure réelle.

**3.** Crée un second fichier déclenché par `schedule`, installe `firefox webkit`, et lance `--project=firefox --project=webkit`. L'heure de `cron` est en temps universel. Nomme une personne qui lit le résultat chaque matin.

**4.** Mesurer durée et instabilité test par test. Créer un groupe `@smoke` fiable et bloquant. Réparer les instables par ordre de fréquence. Enfin, déplacer des règles vers l'API et partager la suite. La confiance d'abord, la vitesse ensuite.

## Tu as réussi si

- tu as vu une vraie différence d'image et tu sais l'expliquer ;
- le total du rapport réuni est juste ;
- tu sais dire quoi lancer à chaque fusion, et quoi lancer la nuit.
