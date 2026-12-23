# 6. Configuration et projets
> Lire et écrire un fichier de configuration clair, et choisir quels tests tournent, où et dans quel navigateur.

=== titre | Configuration et projets
Module 6 : le tableau de bord de ta suite
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Quand tu arrives dans une équipe qui utilise Playwright, ouvre d'abord un fichier : la configuration. En deux minutes, tu sais où sont les tests, dans quels navigateurs ils tournent, et ce qui est gardé après un échec.
@@ Dans ce module, on la lit ligne par ligne. Puis on apprend à lancer exactement les tests que l'on veut, ni plus, ni moins.

=== schema | Ce que décide la configuration
```mermaid
flowchart LR
  C["Configuration"] --> A["Où sont les tests"]
  C --> B["Combien en parallèle"]
  C --> D["Que garder après un échec"]
  C --> E["Quels navigateurs"]
  C --> F["Quel site démarrer"]
```
@@ Le fichier répond à cinq questions simples.
@@[A,B] Où chercher les tests, et combien en lancer en même temps.
@@[D] Quelles preuves garder quand un test échoue : image, vidéo, trace.
@@[E,F] Dans quels navigateurs les lancer, et quel site démarrer avant de commencer. Garde ces cinq questions en tête, et le fichier ne te fera plus peur.

=== code | Première partie : le comportement général
```typescript
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  // ... la suite après
});
```
@@ Voici le début de la configuration de notre projet.
@@[2-3] Le dossier des tests, puis fully parallel, qui autorise les tests d'un même fichier à tourner en même temps.
@@[4] Forbid only est une sécurité. Pendant ton travail, tu peux écrire test point only pour lancer un seul test. Si tu oublies de l'enlever, la CI refusera de démarrer. Sans cela, elle lancerait un seul test et afficherait du vert.
@@[5-6] Les relances et le nombre de workers changent selon l'endroit. Sur ton poste, aucune relance, pour voir les problèmes tout de suite.
@@[7] Enfin, deux rapports : une liste dans le terminal, et une page HTML.

=== definition | La variable CI
Variable d'environnement CI
Valeur donnée au programme par la machine. La plupart des serveurs d'intégration continue définissent CI eux-mêmes.
Exemple : retries vaut 2 si CI existe, sinon 0.
@@ Tu as vu plusieurs fois process point env point CI. C'est une variable d'environnement, une valeur que la machine donne au programme. CI veut dire intégration continue, en anglais continuous integration.
@@ GitHub et GitLab la définissent pour toi. Un même fichier peut donc s'adapter : souple et rapide sur ton poste, plus prudent sur le serveur. Mais garde peu de différences. Plus les deux se ressemblent, plus il est facile de reproduire un échec chez toi.

=== code | Deuxième partie : les réglages du navigateur
```typescript
  use: {
    baseURL: adresse,
    locale: 'fr-FR',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
```
@@ La partie use règle ce que les tests reçoivent.
@@[2] L'adresse de base. Un test écrit seulement la fin de l'adresse. Pour passer sur un autre environnement, on change une seule valeur.
@@[3] La langue du navigateur. Fixe-la toujours. Sinon, une date peut s'afficher à la française chez toi, et à l'américaine sur le serveur. Ton test échouerait sans que personne n'ait rien cassé.
@@[4-6] Et les preuves. En cas d'échec, on garde une image, la trace et la vidéo. En cas de réussite, on ne garde rien, pour économiser de la place.

=== code | Troisième partie : les projets
```typescript
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      grep: /@mobile/,
    },
  ],
```
@@ Un projet, c'est un groupe de tests lancés avec les mêmes réglages. Le même test peut appartenir à plusieurs projets.
@@[2-4] Le plus courant est un projet par navigateur. Devices est une liste d'appareils fournie par Playwright. Elle contient la taille d'écran et l'identité du navigateur.
@@[5-9] On peut ajouter un projet mobile. Ici, il simule un téléphone, et il ne prend que les tests marqués avec l'étiquette mobile. Ce projet est un exemple, il n'est pas dans le TP. Et souviens-toi : c'est une simulation, elle ne remplace pas un vrai téléphone.

=== schema | Un test, plusieurs exécutions
```mermaid
flowchart LR
  T["36 tests"] --> C["chromium : 36"]
  T --> F["firefox : 36"]
  T --> W["webkit : 36"]
  C --> S["108 exécutions"]
  F --> S
  W --> S
```
@@[T] Dans la version de base du projet, nous avons écrit trente-six tests.
@@[C,F,W] Avec trois projets, chacun tourne trois fois.
@@[S] Cela fait cent huit exécutions. Ajouter un navigateur, c'est une ligne de code, mais c'est aussi trente-six exécutions de plus. Pose-toi toujours la question : est-ce que ce navigateur apporte une information utile pour ce test ?

=== image | Le rapport des 108 exécutions
captures/web-rapport-vert.png
Le rapport HTML après une exécution complète
@@ Voici le rapport HTML de cette exécution. La commande npx playwright show-report l'ouvre dans ton navigateur.
@@[36,1,60,8] En haut, les compteurs : cent huit tests, cent huit réussis. Flaky veut dire instable, et skipped veut dire ignoré. Un clic sur un compteur filtre la liste.
@@[4,21,92,28] Le même test apparaît trois fois, avec une étiquette par navigateur.
@@[4,57,92,11] Et tu vois aussi l'étiquette smoke. C'est nous qui l'avons posée. Voyons à quoi elle sert.

=== code | Poser une étiquette
```typescript
test.describe('Panier', { tag: '@panier' }, () => {

  test('ajouter un produit met le compteur à 1',
    { tag: '@smoke' },
    async ({ page }) => {
      await page.goto('/produits');
      await page.getByRole('button', { name: 'Ajouter Clavier' }).click();
      await expect(page.getByTestId('compteur')).toHaveText('1');
    });

});
```
@@ Une étiquette, en anglais un tag, est un mot qui commence par un arobase.
@@[1] On peut la poser sur un groupe. Ici, tous les tests du panier portent l'étiquette panier.
@@[4] On peut aussi l'ajouter à un seul test. Smoke désigne les contrôles essentiels, ceux qui disent en quelques secondes si l'application tient debout. L'expression vient de l'électronique : on branche l'appareil, et on regarde s'il fume.

=== terminal | Lancer seulement ce qu'il faut
```console
PS> npx playwright test -g "@smoke" --project=chromium

Running 3 tests using 3 workers

  ok 1 [chromium] › ... › réussie avec le compte d'essai @smoke
  ok 2 [chromium] › ... › ajouter un produit ... @panier @smoke
  ok 3 [chromium] › ... › parcours complet : ... @smoke

  3 passed (3.1s)
```
@@[1] L'option moins g garde les tests dont le titre ou l'étiquette contient ce texte. Garde les guillemets : dans PowerShell, l'arobase a un sens spécial.
@@[5-7] Trois tests sortent, dans trois fichiers différents.
@@[9] Trois secondes. C'est le premier contrôle à lancer après une modification. Si l'un d'eux est rouge, inutile de lancer le reste.

=== tableau | Les commandes à connaître
| Je veux... | J'ajoute |
|---|---|
| Un fichier | 04-panier |
| Un test précis | tests/02-connexion.spec.ts:20 |
| Un navigateur | --project=firefox |
| Les derniers échecs | --last-failed |
| Voir la page | --headed |
| Voir la sélection, sans lancer | --list |
@@ Toutes ces options se placent après npx playwright test. Tu peux les combiner.
@@[1-2] Une partie du nom du fichier suffit. Et avec deux points et un numéro, on vise le test écrit à cette ligne.
@@[3-4] L'option project choisit le navigateur. Last failed relance seulement les tests qui viennent d'échouer. C'est parfait pendant une correction.
@@[5] Headed affiche le navigateur.
@@[6] Et list montre la sélection sans rien exécuter. Prends l'habitude de l'utiliser avant une longue exécution. Une faute dans un filtre peut te faire croire que tout est vert, alors que presque rien n'a tourné.

=== schema | Des projets qui dépendent d'un autre
```mermaid
flowchart LR
  S["setup : se connecter"] --> E["espace : tests connectés"]
  C["chromium"]
  F["firefox"]
  W["webkit"]
  V["visuel"]
```
@@ Un projet peut aussi attendre la réussite d'un autre. On appelle cela une dépendance.
@@[S,E] Dans la version complète, le projet espace teste l'espace client. Il a besoin d'une session. Il dépend donc du projet setup, qui se connecte une seule fois.
@@[C,F,W,V] Les autres projets n'en ont pas besoin, donc ils démarrent tout de suite. Si setup échoue, Playwright ne lance pas le projet espace. C'est une bonne chose : au lieu de treize échecs identiques, tu vois une seule erreur, la vraie.

=== code | Déclarer cette dépendance
```typescript
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'espace',
      testMatch: /espace\/.*\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/client.json',
      },
    },
```
@@[1] Le premier projet ne prend que les fichiers qui finissent par point setup point ts.
@@[3-4] Le second ne prend que les tests du dossier espace.
@@[5] Et cette ligne crée le lien : ce projet dépend de setup.
@@[8] Enfin, il démarre avec une session enregistrée dans un fichier. Nous verrons comment la créer dans le prochain module. N'oublie pas l'autre côté : les projets chromium, firefox et webkit doivent ignorer le dossier espace, sinon ses tests tourneraient sans session.

=== terminal | La suite complète du cours
```console
PS> npx playwright test --reporter=dot

Running 126 tests using 3 workers
························································
····································································

  126 passed (40.1s)
```
@@[1] Voici la suite complète, avec un affichage court : un point par test réussi.
@@[3] Cent vingt-six exécutions. Faisons le compte ensemble. Cent huit pour les trois navigateurs, deux pour la connexion, treize pour l'espace client, et trois pour l'apparence et l'accessibilité.
@@[7] Quarante secondes environ. Sais-tu refaire ce calcul pour ton propre projet ? Si le total te surprend, c'est qu'un filtre ne fait pas ce que tu crois.

=== code | Changer d'environnement sans changer les tests
```typescript
use: {
  baseURL: process.env.BASE_URL ?? 'http://localhost:4300',
},
```
@@ Un même test doit pouvoir tourner sur ton poste, puis sur l'environnement de recette, qui sert aux essais avant la livraison.
@@[2] La solution tient en une ligne. On lit une variable nommée base URL. Si elle n'existe pas, on utilise l'adresse locale. Les deux points d'interrogation veulent dire : sinon, prends cette valeur.
@@ Deux conseils. N'écris jamais un mot de passe dans ce fichier, il vient toujours d'une variable secrète. Et ne lance pas des tests qui créent ou suppriment des données sur la production.

=== code | Changer un réglage pour un seul groupe
```typescript
import { test, expect } from '@playwright/test';

test.describe('petit écran', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('le menu reste visible', async ({ page }) => {
    await page.goto('/produits');
    await expect(page.getByRole('navigation')).toBeVisible();
  });
});
```
@@ La configuration donne les réglages communs. Mais parfois, un groupe a besoin d'autre chose, par exemple d'un petit écran.
@@[4] Test point use change un réglage pour ce groupe seulement. Ici, la taille de la fenêtre. Les autres tests ne sont pas touchés, et on n'a pas besoin de créer un projet de plus.
@@ Voici la règle que je te propose. Un réglage valable pour tous va dans la configuration. Un réglage pour quelques tests va dans test point use. Et quand une valeur est inhabituelle, écris la raison en commentaire. Dans six mois, tu te remercieras.

=== tableau | Quand la configuration est en cause
| Message ou symptôme | Où regarder |
|---|---|
| No tests found | testDir, testMatch, nom du fichier |
| Timed out waiting ... webServer | La commande et l'adresse du site |
| ERR_CONNECTION_REFUSED | baseURL et le port |
| Trop de tests lancés | testIgnore ou --project |
@@ Quatre problèmes viennent presque toujours de ce fichier.
@@[1] Aucun test trouvé : le dossier ou le nom ne correspond pas au filtre.
@@[2] Le site ne répond pas à temps : lance sa commande toi-même dans un terminal, et lis l'erreur. Elle est souvent très claire.
@@[3] Connexion refusée : l'adresse de base ne correspond pas au port du site.
@@[4] Et si trop de tests partent, un projet prend un dossier qu'il devrait ignorer. L'option list te le montrera en deux secondes.

=== exercice | À toi : prévoir avant de lancer
- 20 tests, dont 4 portent @mobile
- Projets : chromium, firefox et mobile
- Le projet mobile a grep: /@mobile/
- Combien d'exécutions au total ?
@@ Un petit calcul, pour vérifier que les projets sont clairs. Tu as vingt tests, et quatre portent l'étiquette mobile. Trois projets : chromium, firefox, et mobile, qui filtre sur cette étiquette.
@@ Combien d'exécutions partent au total ? Mets la vidéo en pause et fais le calcul.

=== tableau | Correction
| Projet | Exécutions |
|---|---|
| chromium | 20 |
| firefox | 20 |
| mobile | 4 |
| Total | 44 |
@@[1-2] Chromium et firefox n'ont pas de filtre. Ils prennent donc les vingt tests chacun, y compris les quatre marqués mobile.
@@[3-4] Le projet mobile en prend quatre. Total : quarante-quatre. L'erreur fréquente est de croire que l'étiquette retire ces tests des autres projets. Pour cela, il faudrait ajouter un filtre inverse, nommé grep invert.

=== quiz | Le vert suspect
La CI passe de 200 tests à 1 seul, et tout est vert. Quel réglage aurait bloqué cela ?
A. retries
B. forbidOnly
C. fullyParallel
Réponse : B
@@ Un cas d'école. D'habitude, ta CI lance deux cents tests. Ce matin, elle en lance un seul, et tout est vert. Quel réglage aurait empêché cela : les relances, forbid only, ou fully parallel ?
@@ Quelqu'un a sans doute oublié quelque chose dans un fichier.
@@ La réponse est la B. Un test point only est resté dans le code. Forbid only fait échouer l'exécution dans ce cas. Les relances et le parallélisme ne changent pas le nombre de tests choisis. Et regarde toujours ce nombre, pas seulement la couleur.

=== points | À retenir
- Un projet = un groupe de tests avec les mêmes réglages
- Étiquettes et filtres choisissent ce qui tourne
- Vérifier le nombre de tests, pas seulement la couleur
@@ Pour finir.
@@ Les projets te permettent d'utiliser les mêmes tests dans plusieurs navigateurs, ou avec plusieurs profils.
@@ Les étiquettes et les options te donnent un retour rapide, sans tout relancer.
@@ Et le nombre de tests exécutés est une information aussi importante que leur résultat. Dans le prochain module, on crée cette fameuse session, et on teste plusieurs rôles sans jamais repasser par l'écran de connexion.
