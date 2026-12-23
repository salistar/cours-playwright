Ce support accompagne le cours vidéo d'**Idriss Kriouile, Tech Lead Automation et QA**. Il reprend l'essentiel de chaque module, avec des exercices corrigés à la fin. Les exemples utilisent la Boutique TP, un petit site local fourni avec le cours. Les sorties de terminal viennent d'exécutions réelles avec Playwright 1.66.1 sous Windows, sauf mention contraire.

## 1. Comprendre Playwright

Un test de bout en bout ouvre un vrai navigateur, agit comme un utilisateur et vérifie le résultat. Playwright pilote Chromium, Firefox et WebKit avec le même code. Il fournit aussi le lanceur de tests, les assertions, le rapport et la visionneuse de traces.

:::def Test de bout en bout
Test qui traverse toute l'application, de l'écran jusqu'aux données, comme le ferait un utilisateur.
:::

```mermaid Du code au navigateur
flowchart LR
  T["Fichier de test"] --> L["Lanceur Playwright"]
  L --> W["Worker"]
  W --> N["Navigateur"]
  N --> S["Site testé"]
  L --> R["Rapport"]
```

Ces tests sont précieux, mais lents. On en garde peu, sur les parcours vitaux, et on vérifie les règles détaillées plus bas.

```pyramide Où placer les tests ?
Bout en bout | peu nombreux, parcours vitaux
API et intégration | règles, droits, échanges
Unitaires | nombreux, très rapides
```

Chaque test reçoit un **contexte** neuf : ses propres cookies et son propre stockage, comme une fenêtre privée. Les tests ne se gênent donc pas dans le navigateur. Ils peuvent encore se gêner par les données du serveur : c'est le sujet du chapitre 10.

:::retenir
- Playwright agit et vérifie, mais c'est toi qui choisis quoi vérifier
- Un test vert ne prouve que ce qu'il contrôle
- Peu de tests d'écran, beaucoup de contrôles plus bas
:::

:::exo 1.1 | Choisir le bon niveau | facile
Où testerais-tu : a) le calcul d'une remise avec douze cas ; b) la création d'un compte puis un achat ; c) le refus d'une quantité de 0 ?
:::

## 2. Installer et lancer le premier test

Trois commandes suffisent. Un nouveau projet se crée avec `npm init playwright@latest`. Un projet existant s'installe ainsi :

```bash
npm ci                       # les paquets, versions exactes
npx playwright install       # les navigateurs
npx playwright test          # tous les tests
```

Sous Windows, si PowerShell bloque ces commandes, utilise `npm.cmd` et `npx.cmd`.

```typescript
import { test, expect } from '@playwright/test';

test('la page de connexion s\'affiche', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Connexion | Boutique TP');
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
});
```

Le mot `await` veut dire : attends la fin de cette action avant de continuer. Si tu l'oublies, le test avance trop vite et échoue de façon étrange, ou reste vert sans rien vérifier.

| Commande | Effet |
|---|---|
| `npx playwright test 04-panier` | Les fichiers dont le chemin contient ce texte |
| `… --project=chromium` | Un seul navigateur |
| `… -g "total"` | Les tests dont le titre contient ce texte |
| `… --last-failed` | Seulement les échecs précédents |
| `… --ui` | Le mode interactif |
| `npx playwright show-report` | Ouvrir le rapport HTML |

:::piege Executable doesn't exist
Les navigateurs ne correspondent pas à la version du paquet. Relance `npx playwright install` après chaque mise à jour.
:::

:::exo 2.1 | Lire une sortie | facile
Le projet contient un seul test, et le terminal affiche `Running 3 tests`. Pourquoi ? Comment n'en lancer qu'un ?
:::

## 3. Trouver les éléments avec les locators

:::def Locator
Description d'un élément de la page. Playwright le cherche au moment d'agir, et le cherche à nouveau à chaque essai.
:::

Choisis ce que l'utilisateur perçoit, pas la structure du code.

```mermaid Quel locator choisir ?
flowchart TD
  A{"Bouton, lien, titre ?"} -->|oui| B["getByRole + nom"]
  A -->|non| C{"Champ avec étiquette ?"}
  C -->|oui| D["getByLabel"]
  C -->|non| E{"Texte visible stable ?"}
  E -->|oui| F["getByText"]
  E -->|non| G["getByTestId"]
```

```typescript
page.getByRole('button', { name: 'Se connecter' });
page.getByLabel('Mot de passe');
page.getByText('Votre panier est vide.');
page.getByTestId('total');

// Le bouton DANS la carte du clavier
page.getByTestId('produit')
  .filter({ hasText: 'Clavier' })
  .getByRole('button');
```

Un locator doit désigner **un seul** élément pour agir. Sinon, Playwright refuse avec `strict mode violation` et donne la liste des éléments trouvés. C'est une protection : mieux vaut un refus clair qu'un clic au hasard.

:::piege Le réflexe first()
`first()` fait disparaître l'erreur, mais vise peut-être le mauvais élément. Décris mieux ce que tu cherches : un nom, un filtre, une zone de la page.
:::

:::exo 3.1 | Améliorer un locator | moyen
Remplace `page.locator('#app > div:nth-child(2) button.btn-blue')`, qui désigne le bouton « Ajouter Souris ».
:::

## 4. Agir et vérifier sans pause fixe

Avant un clic, Playwright attend que l'élément soit visible, immobile, actif et non recouvert. Tu n'as donc pas besoin de pause.

```mermaid Ce qui se passe avant un clic
flowchart LR
  A["Trouver"] --> B["Un seul ?"]
  B --> C["Visible ?"]
  C --> D["Immobile ?"]
  D --> E["Actif ?"]
  E --> F["Non recouvert ?"]
  F --> G["Cliquer"]
```

La vérification aussi sait attendre, si tu utilises la bonne forme.

```typescript
// Fragile : une seule lecture, à un instant choisi au hasard
expect(await page.getByTestId('produit').count()).toBe(4);

// Solide : réessaie jusqu'à 5 secondes
await expect(page.getByTestId('produit')).toHaveCount(4);
```

| Je veux vérifier | Assertion |
|---|---|
| L'élément se voit | `toBeVisible()` |
| Le texte exact | `toHaveText('119,70 €')` |
| Une partie du texte | `toContainText('Clavier')` |
| Le nombre d'éléments | `toHaveCount(2)` |
| L'adresse | `toHaveURL('/produits')` |
| Un bouton inactif | `toBeDisabled()` |

:::retenir
- Toujours `await` devant une action et devant `expect` d'un locator
- Jamais de `waitForTimeout` pour synchroniser
- Vérifie le résultat utile, pas seulement que la page s'affiche
:::

:::exo 4.1 | Une vérification qui ne vérifie rien | moyen
Que penses-tu de `expect(page.getByRole('alert').isVisible()).toBeDefined();` ?
:::

## 5. Fixtures et Page Object

:::def Fixture
Ce qu'un test reçoit déjà prêt. Une fixture prépare, prête au test, puis nettoie, même si le test échoue.
:::

```typescript
export const test = base.extend<{ commande: Commande }>({
  commande: async ({ request }, use) => {
    const reponse = await request.post('/api/commandes', {
      data: { produit: 'Clavier', quantite: 2 },
    });
    expect(reponse.status()).toBe(201);
    const commande: Commande = await reponse.json();

    await use(commande);                       // le test s'exécute ici

    await request.delete(`/api/commandes/${commande.id}`);
  },
});
```

```mermaid La vie d'une fixture
sequenceDiagram
  participant P as Playwright
  participant F as Fixture
  participant T as Test
  P->>F: préparer
  F->>T: use(commande)
  T-->>F: test terminé
  F-->>P: nettoyage fait
```

Le **Page Object** range dans une classe les locators et les actions d'une page. Si un bouton change de nom, tu corriges un seul endroit.

```typescript
export class PanierPage {
  readonly total: Locator;
  constructor(readonly page: Page) {
    this.total = page.getByTestId('total');
  }
  async vider() {
    await this.page.getByRole('button', { name: 'Vider le panier' }).click();
  }
}
```

:::astuce Quand créer un Page Object ?
Attends la deuxième ou la troisième répétition. Une classe pour une page utilisée une seule fois ajoute du code sans rien simplifier.
:::

:::exo 5.1 | Le nettoyage oublié | moyen
Un test crée une commande, vérifie l'écran, puis supprime la commande à sa dernière ligne. Que se passe-t-il quand la vérification échoue ? Corrige.
:::

## 6. Configuration et projets

Le fichier `playwright.config.ts` règle toute la suite. Un **projet** est une façon de lancer des tests : un navigateur, une session, un dossier.

```typescript
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:4300',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

| Réglage | À quoi il sert |
|---|---|
| `baseURL` | Écrire `goto('/panier')`, et changer d'environnement en un endroit |
| `forbidOnly` | Refuser un `test.only` oublié sur le serveur |
| `webServer` | Démarrer puis arrêter le site testé |
| `testIgnore`, `testMatch` | Choisir les fichiers d'un projet |
| `dependencies` | Lancer un projet avant un autre |

Sur le projet du cours, la suite complète représente 126 exécutions : les mêmes tests sont multipliés par les navigateurs.

:::exo 6.1 | Compter les exécutions | facile
20 tests, 3 navigateurs, plus un projet visuel de 4 tests lancé seulement avec Chromium. Combien d'exécutions ?
:::

## 7. Connexion et rôles

Se connecter par l'écran dans chaque test prend du temps et multiplie les causes d'échec. On se connecte une fois, on enregistre la session, puis les tests la réutilisent.

```mermaid Une connexion, plusieurs tests
flowchart LR
  S["Projet setup"] --> C["client.json"]
  S --> A["admin.json"]
  C --> T1["Tests client"]
  A --> T2["Tests admin"]
  V["Session vide"] --> T3["Tests visiteur"]
```

```typescript
// Changer de rôle dans un groupe
test.use({ storageState: 'playwright/.auth/admin.json' });

// Redevenir visiteur
test.use({ storageState: { cookies: [], origins: [] } });
```

:::piege Le fichier de session est un secret
Il permet d'entrer sans mot de passe. Ajoute `playwright/.auth/` à `.gitignore`, et n'utilise que des comptes d'essai.
:::

Ne te contente pas de vérifier qu'un bouton est caché. Demande la page ou l'API directement, avec le mauvais rôle.

| Qui ? | `/commandes` | `/admin` | Commande d'un autre |
|---|---|---|---|
| Visiteur | Renvoyé à la connexion | Renvoyé à la connexion | 401 |
| Client | Autorisé | 403 | 404 |
| Admin | Autorisé | Autorisé | 404 dans notre boutique |

:::exo 7.1 | Tester un droit | difficile
Un client peut-il lire la commande d'un autre en changeant le numéro dans l'adresse ? Décris le test, étape par étape.
:::

## 8. API et réseau

La fixture `request` envoie des demandes sans navigateur. C'est rapide, et idéal pour les règles et les valeurs limites.

```axe Quantité autorisée : de 1 à 10
Refusé | moins de 1 | | ko
Accepté | 1 | 10 | ok
Refusé | plus de 10 | | ko
0 ! ko
1 ! ok
10 ! ok
11 ! ko
```

```typescript
test('quantité 11 refusée', async ({ request }) => {
  const reponse = await request.post('/api/commandes', {
    data: { produit: 'Souris', quantite: 11 },
  });
  expect(reponse.status()).toBe(422);
});
```

Avec `page.route`, tu réponds à la place du serveur. Tu peux ainsi montrer une panne sans la provoquer.

```typescript
await page.route('**/api/produits', (route) =>
  route.fulfill({ status: 500, json: { erreur: 'panne simulée' } }),
);
await page.goto('/produits');        // toujours APRÈS route
await expect(page.getByRole('alert')).toHaveText('Produits indisponibles.');
```

| Méthode | Effet |
|---|---|
| `route.fulfill` | Donner une réponse inventée |
| `route.abort` | Couper le réseau |
| `route.continue` | Laisser passer |
| `route.fetch` | Demander la vraie réponse, puis la modifier |

:::retenir
- Une réponse simulée teste l'écran, pas le serveur
- Garde quelques parcours avec la vraie API
- Pose l'interception avant l'action qui envoie la demande
:::

:::exo 8.1 | Le test qui ment | moyen
Tous les tests simulent `/api/produits`. L'équipe renomme `prix` en `montant` sur le serveur. Les tests restent verts, le site est cassé. Que manque-t-il ?
:::

## 9. Visuel et accessibilité

Une capture comparée détecte tout changement de pixels. À la première exécution, l'image n'existe pas : Playwright l'écrit et le test échoue. Relis-la avant de la garder.

```typescript
const carte = page.getByTestId('produit').filter({ hasText: 'Clavier' });
await expect(carte).toHaveScreenshot('carte-clavier.png');
```

Sur la boutique, un simple changement de couleur du bouton a donné `3623 pixels (ratio 0.06 of all image pixels) are different`. L'outil signale, une personne décide.

:::piege Des références venues d'une autre machine
Windows et Linux ne dessinent pas les lettres de la même façon. Crée les images dans le même environnement que la CI. N'augmente pas la tolérance pour cacher le problème.
:::

L'**instantané ARIA** compare la structure : rôles et noms. Il reste vert si seule la couleur change.

```typescript
await expect(page.getByRole('navigation')).toMatchAriaSnapshot(`
  - navigation:
    - link "Connexion"
    - link "Produits"
    - link "Panier (0)"
`);
```

Pour l'accessibilité, combine trois contrôles : la structure, un parcours complet au clavier, et un moteur comme axe. Le paquet `@axe-core/playwright` s'installe à part. Il n'est pas dans le projet du cours et n'a pas été exécuté ici. Zéro défaut trouvé ne signifie pas que la page est accessible : un outil ne juge pas le sens d'un texte.

:::exo 9.1 | Choisir le contrôle | facile
Quel contrôle voit : a) un logo déplacé ; b) un bouton sans nom ; c) un total faux ; d) un lien absent du menu ?
:::

## 10. Parallélisme, répartition et relances

Un **worker** est un processus qui exécute des tests. Plusieurs workers vont plus vite, mais partagent le même serveur.

```mermaid Le point faible du parallèle
flowchart LR
  A["Worker 1"] --> S["Compte partagé"]
  B["Worker 2"] --> S
  C["Worker 3"] --> S
  S --> E["Attendu 1, reçu 3"]
```

Trois tests vérifient « il y a une seule commande », avec le même compte. Avec un worker : 3 réussites. Avec trois workers : `Expected: 1`, `Received: 3`. La solution n'est pas de ralentir la suite. Chaque test doit chercher **sa** donnée, ou avoir son propre compte.

:::def Test instable (flaky)
Test qui passe ou échoue sans changement du code ni de l'application.
:::

On mesure un test instable en le répétant : `--repeat-each=20`. Notre exemple, avec une pause de 355 ms, a donné 9 échecs sur 20. La version avec une assertion qui attend a donné 20 réussites sur 20.

```barres Échecs sur 20 exécutions
Pause fixe de 355 ms | 9
await expect | 0
```

Une relance (`retries`) peut éviter un blocage, mais elle ne répare rien. Un test réussi après un échec est compté `flaky` : cette ligne doit être lue et traitée.

| Signe | Cause probable | Correction |
|---|---|---|
| Échoue même seul | Pause, lecture unique | `await expect` |
| Échoue en groupe | Donnée partagée | Une donnée par test |
| Échoue avec `--shuffle` | Dépend de l'ordre | Test autonome |
| Échoue la nuit | Date, heure | Fixer l'horloge |

:::exo 10.1 | Calculer les machines | moyen
36 minutes de tests, 3 minutes d'installation par machine, 1 minute de fusion (nombres inventés). Combien de machines pour finir en moins de 13 minutes ?
:::

:::exo 10.2 | Refuser une fausse solution | difficile
Un collègue propose `workers: 1` pour toute la suite, car trois tests partagent un compte. Que réponds-tu ?
:::

## 11. Déboguer avec la trace

:::def Trace
Archive qui enregistre les actions, la page avant et après, le réseau, la console et le code d'un test.
:::

```mermaid Qui a tort ?
flowchart TD
  A["Lire Expected et Received"] --> B["Ouvrir la trace"]
  B --> C["Trouver le premier écart"]
  C --> D{"Que dit la règle ?"}
  D -->|"la page est juste"| E["Corriger le test"]
  D -->|"la page est fausse"| F["Déclarer le défaut"]
```

Exemple réel : le test attend `49,90 €` pour deux claviers, la page affiche `99,80 €`. La règle donne 2 × 49,90 = 99,80. Le test a tort. Ne copie jamais la valeur reçue sans avoir vérifié la règle : tu pourrais valider un défaut.

| Message | Sens |
|---|---|
| `waiting for getByRole(…)`, puis rien | Élément introuvable : nom ou page faux |
| `element is not enabled` | Trouvé, mais désactivé |
| `strict mode violation` | Plusieurs éléments |
| `intercepts pointer events` | Un autre élément le recouvre |

Lis la trace dans cet ordre : l'erreur, la dernière action réussie, le réseau, la console, puis un essai réussi pour comparer.

:::piege Une trace contient des données
Textes saisis, mots de passe et réponses du serveur y figurent. Comptes d'essai seulement, conservation courte, et jamais de publication.
:::

:::exo 11.1 | Mener l'enquête | difficile
Un test attend « Merci ». Erreur : `waiting for getByText('Merci')`. Réseau : `POST /api/commandes`, 422. La demande contient `quantite: 0`. Qui a tort, et que vérifies-tu ensuite ?
:::

## 12. Intégration continue

La CI lance les tests sur une machine neuve, à chaque changement.

```mermaid Partager puis réunir
flowchart LR
  P["Demande de fusion"] --> A["Part 1/3"]
  P --> B["Part 2/3"]
  P --> C["Part 3/3"]
  A --> M["merge-reports"]
  B --> M
  C --> M
  M --> R["Un rapport HTML"]
```

```yaml
- run: npm ci
- run: npm run types
- run: npx playwright install --with-deps chromium
- run: npx playwright test --project=chromium
- uses: actions/upload-artifact@v7
  if: ${{ !cancelled() }}
  with:
    name: rapport-playwright
    path: playwright-report/
    retention-days: 14
```

La condition `!cancelled()` est essentielle : sans elle, le rapport manque exactement quand un test échoue. Le fichier complet, en trois parts, est dans le TP 4. Il n'a pas été exécuté sur GitHub pour ce cours, mais ses commandes Playwright ont été lancées en local.

| Moment | Contenu |
|---|---|
| Demande de fusion | Types, API, tests `@smoke` |
| Fusion sur la branche principale | Suite complète, Chromium |
| Chaque nuit | Trois navigateurs, visuel |
| Avant une livraison | Suite complète, sur la version livrée |

:::retenir
- `npm ci`, pas `npm install`
- Le rapport est publié même en échec
- Les secrets restent dans le coffre de la CI
- La confiance d'abord, la vitesse ensuite
:::

:::exo 12.1 | Étude de cas de Lead | difficile
300 tests, 50 minutes par demande de fusion, 6 % d'échecs sans défaut réel (cas inventé). L'équipe relance jusqu'au vert. Écris un plan sur quatre semaines.
:::

## 13. Corrigés

:::sol 1.1
a) Tests unitaires : douze cas rapides, sans navigateur. b) Un test de bout en bout : c'est un parcours vital. c) Un test d'API : la règle appartient au serveur. Un seul test d'écran peut compléter, pour le message affiché.
:::

:::sol 2.1
Le même test s'exécute dans trois projets : Chromium, Firefox et WebKit. Ajoute `--project=chromium` pour n'en lancer qu'un.
:::

:::sol 3.1
`page.getByRole('button', { name: 'Ajouter Souris' })`. Il résiste à un changement de couleur ou de place, et vérifie en même temps que le bouton a un nom accessible. Variante acceptable : filtrer la carte par son texte, puis chercher le bouton.
:::

:::sol 4.1
Elle est toujours verte. Sans `await`, `isVisible()` renvoie une promesse, et une promesse est toujours définie. Il faut écrire `await expect(page.getByRole('alert')).toBeVisible();`. Pour s'en assurer, on casse exprès la page ou la valeur attendue, et on regarde le test devenir rouge.
:::

:::sol 5.1
Le test s'arrête à l'erreur, donc la suppression n'a jamais lieu. La commande reste et peut gêner d'autres tests. Place la création et la suppression dans une fixture : le code après `use` s'exécute même après un échec.
:::

:::sol 6.1
20 × 3 = 60, plus 4, soit 64 exécutions. L'erreur fréquente est de multiplier aussi les 4 tests visuels par trois.
:::

:::sol 7.1
1. Créer une commande avec un autre compte, par l'API. 2. Garder son numéro. 3. Demander `/api/commandes/<numéro>` avec la session du client. 4. Attendre 404 (ou 403 selon la règle choisie). 5. Supprimer la commande avec le compte qui l'a créée. L'erreur fréquente est de demander un numéro qui n'existe pas : le 404 ne prouve alors rien.
:::

:::sol 8.1
Il manque un contrôle du vrai contrat : au moins un test sur la vraie API, qui vérifie la présence et le type de `prix`, et un parcours sans simulation. La fausse réponse était devenue une copie périmée du serveur.
:::

:::sol 9.1
a) Capture comparée. b) axe, ou un `getByRole` avec un nom, qui ne trouvera rien. c) Une assertion classique. d) Un instantané ARIA du menu.
:::

:::sol 10.1
Durée = 3 + 36 ÷ n + 1. Pour 4 machines : 13 minutes, ce n'est pas « moins de 13 ». Pour 5 : 11,2 minutes. Il faut 5 machines, si le partage est parfait. La cinquième ne fait gagner que 1,8 minute : raccourcir les tests serait peut-être plus utile.
:::

:::sol 10.2
Toute la suite deviendrait plus lente pour trois tests, et le défaut resterait. Il reviendrait dès qu'une autre personne lance la suite en même temps sur le même environnement. On corrige les trois tests : chercher sa propre commande par son numéro, ou un compte par worker. En attendant, on peut isoler seulement ces trois tests.
:::

:::sol 11.1
Le serveur applique la règle (de 1 à 10) : c'est la donnée du test qui est fausse. On la corrige. Ensuite, on regarde ce que l'écran affiche après le refus. Si le client ne voit aucun message, c'est un second défaut, dans l'application, et il mérite son propre test.
:::

:::sol 12.1
Semaine 1 : mesurer durée et instabilité, test par test. Semaine 2 : un groupe `@smoke` court et fiable bloque la fusion ; le reste tourne après. Semaine 3 : réparer les tests instables, du plus fréquent au moins fréquent, avec la trace et la répétition. Semaine 4 : descendre des règles vers l'API, puis répartir sur plusieurs machines. L'erreur fréquente est de commencer par acheter des machines : une suite fragile répartie reste fragile.
:::

## 14. Glossaire

:::glossaire
Assertion :: vérification qui fait échouer le test si elle est fausse
ARIA :: norme du web qui décrit le rôle et le nom des éléments
Blob :: rapport partiel, fait pour être réuni avec d'autres
CI :: intégration continue, contrôle automatique à chaque changement
Contexte :: session de navigateur isolée, comme une fenêtre privée
Fixture :: préparation fournie au test, puis nettoyée
Flaky :: test instable, au résultat changeant
Headless :: navigateur lancé sans fenêtre visible
Locator :: description d'un élément, cherché au moment d'agir
Page Object :: classe qui range les locators et les actions d'une page
Projet :: façon de lancer des tests : navigateur, session ou dossier
Shard :: part d'une suite, exécutée sur une machine
Smoke :: petit groupe de tests essentiels et rapides
Storage state :: fichier contenant la session enregistrée
Trace :: enregistrement complet d'un test
Worker :: processus qui exécute des tests
:::
