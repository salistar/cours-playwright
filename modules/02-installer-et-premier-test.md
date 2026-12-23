# 2. Installer Playwright et lancer le premier test
> Installer Playwright pas à pas, lancer un premier test dans trois navigateurs et réparer les pannes d'installation courantes.

=== titre | Installer et lancer un premier test
Module 2 : de zéro à trois navigateurs au vert
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Dans ce module, on installe Playwright, et on ne s'arrête pas avant d'avoir la preuve que tout marche : un test vert dans trois navigateurs.
@@ Tu peux regarder une première fois sans rien taper, puis refaire les commandes avec le premier TP du cours. Toutes les sorties que tu vas voir viennent d'une vraie exécution sur Windows onze.

=== schema | Les pièces à installer
```mermaid
flowchart TD
  N["Node.js"] --> M["npm"]
  M --> P["@playwright/test"]
  M --> T["typescript"]
  P --> B["Navigateurs"]
  P --> F["Tes fichiers de test"]
```
@@[N,M] Tout commence par Node.js, le programme qui exécute du JavaScript. Il arrive avec npm, l'outil qui télécharge les paquets.
@@[P,T] Avec npm, on installe deux paquets dans le projet. Le premier contient le lanceur de tests. Le second, TypeScript, contrôle les types de notre code.
@@[B] Ensuite, Playwright télécharge ses propres navigateurs. Il n'utilise pas ton Chrome habituel, car il veut une version qui correspond exactement à la sienne.
@@[F] Et enfin, il y a tes fichiers de test. C'est la seule partie que tu écris vraiment.

=== terminal | Étape 1 : vérifier les prérequis
```console
PS> node --version
v24.19.0
PS> npm --version
11.17.0
```
@@ Ouvre PowerShell. Tu n'as pas besoin du mode administrateur. La première chose à faire est de vérifier que Node.js est installé.
@@[1-2] La réponse est un numéro. Le nombre important est le premier, ici vingt-quatre. Pour Playwright un point soixante-six, il faut Node.js vingt-deux, vingt-quatre ou vingt-six.
@@[3-4] Npm répond aussi. S'il y a un message disant que node n'est pas reconnu, installe la version recommandée depuis le site officiel de Node.js, puis ferme et rouvre PowerShell. Sans cela, le terminal ne voit pas le nouveau programme.

=== terminal | Panne : PowerShell bloque npm
```console
PS> npm --version
npm : Impossible de charger le fichier C:\Program Files\nodejs\npm.ps1,
car l'exécution de scripts est désactivée sur ce système.
PS> npm.cmd --version
11.17.0
```
@@ Sur un Windows neuf, tu peux rencontrer cette première panne. PowerShell refuse les scripts, et la commande npm est justement un script.
@@[1-3] Le message le dit clairement : l'exécution de scripts est désactivée sur ce système. Ce n'est pas une panne de Node.js.
@@[4-5] La solution simple est d'écrire npm point cmd à la place de npm, et npx point cmd à la place de npx. Tu ne changes aucun réglage de sécurité. Beaucoup de pages conseillent de modifier la règle d'exécution. Sur un poste d'entreprise, demande d'abord.

=== terminal | Étape 2 : créer le projet et installer
```console
PS> mkdir boutique-playwright
PS> cd boutique-playwright
PS> npm init -y
PS> npm pkg set type=module
PS> npm install --save-dev @playwright/test typescript @types/node

added 7 packages, and audited 8 packages in 3s

found 0 vulnerabilities
```
@@[1-2] On crée un dossier, puis on entre dedans. Choisis un chemin court, sans espace ni accent. Cela évite des surprises plus tard.
@@[3-4] La commande npm init crée le fichier package point json, la carte d'identité du projet. La suivante indique que nous utilisons les modules modernes, avec import et export.
@@[5] Puis on installe trois paquets. L'option save dev les note comme des outils de développement, et pas comme une partie du produit.
@@[7-9] Lis le résultat. Sept paquets ajoutés, aucune vulnérabilité connue. Le nombre peut varier un peu selon la date. Si tu vois npm error, lis le mot qui suit. Le mot timed out, par exemple, indique un problème de réseau ou de proxy.

=== terminal | Étape 3 : télécharger les navigateurs
```console
PS> npx playwright install
PS> npx playwright --version
Version 1.66.1
PS> npx playwright install --list
Playwright version: 1.66.1
  Browsers:
    ...\chromium-1260
    ...\chromium_headless_shell-1260
    ...\ffmpeg-1013
    ...\firefox-1589
    ...\webkit-2413
    ...\winldd-1007
```
@@[1] Cette commande télécharge Chromium, Firefox et WebKit. Prévois environ un virgule six gigaoctet sur le disque, et un peu de patience. Npx, c'est la commande qui lance un outil installé dans le projet.
@@[2-3] On vérifie la version de Playwright. Elle doit correspondre à celle du fichier package point json.
@@[4-12] Puis on demande la liste des navigateurs. Tu dois voir chromium, firefox et webkit. Le headless shell est un Chromium allégé, utilisé quand aucune fenêtre ne s'affiche. Et f f mpeg sert à fabriquer les vidéos des tests.

=== tableau | Les fichiers du projet
| Fichier ou dossier | Rôle | Dans Git ? |
|---|---|---|
| tests | Tes fichiers de test | Oui |
| playwright.config.ts | Réglages des tests | Oui |
| package-lock.json | Versions exactes des paquets | Oui |
| node_modules | Paquets téléchargés | Non |
| playwright-report | Rapport HTML | Non |
| test-results | Captures, vidéos, traces | Non |
@@ Avant d'écrire le test, repérons les fichiers. Une question utile pour chacun : est-ce que je l'enregistre dans Git ?
@@[1] Le dossier tests contient ton travail. Un fichier de test se termine toujours par point spec point ts. Sinon, Playwright ne le trouve pas.
@@[2-3] Le fichier de configuration et le fichier des versions exactes sont aussi à garder. Grâce au second, toute l'équipe installe la même chose.
@@[4-6] Les trois derniers dossiers se recréent tout seuls. On les met dans le fichier git ignore. En plus, les résultats peuvent contenir des données qu'on ne veut pas publier.

=== code | Étape 4 : une petite configuration
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:4300',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'node site/server.mjs',
    url: 'http://localhost:4300',
  },
});
```
@@ Voici une première configuration, courte. Nous la compléterons dans le module six. Pour l'instant, retiens trois idées.
@@[5-7] La première est l'adresse de base. Grâce à elle, le test écrit seulement une barre oblique, et Playwright complète avec le début de l'adresse.
@@[8-12] La deuxième est la liste des projets. Ici, un projet égale un navigateur. Chaque test tournera donc trois fois.
@@[13-16] La troisième est le serveur web. Playwright démarre la boutique avant les tests, attend qu'elle réponde, puis l'arrête à la fin. Tu n'as plus à y penser.

=== code | Étape 5 : le premier test
```typescript
import { test, expect } from '@playwright/test';

test('la page de connexion s\'affiche', async ({ page }) => {
  // 1. Ouvrir la page d'accueil du site
  await page.goto('/');

  // 2. Vérifier le titre de l'onglet
  await expect(page).toHaveTitle('Connexion | Boutique TP');

  // 3. Vérifier qu'un titre « Connexion » est visible
  await expect(
    page.getByRole('heading', { name: 'Connexion' }),
  ).toBeVisible();
});
```
@@[1] La première ligne importe deux outils. Test sert à déclarer un test. Expect sert à vérifier.
@@[3] Ensuite, on donne un titre au test, puis une fonction. Le mot page entre accolades est une demande : je veux un onglet neuf. Playwright le prépare et te le donne.
@@[3] Tu remarques aussi le mot async devant la fonction. Il autorise l'utilisation de await à l'intérieur. Les deux vont toujours ensemble. Si tu oublies async, ton éditeur te le signale tout de suite.
@@[5] On ouvre la page d'accueil. Le mot await veut dire : attends que ce soit fini avant de passer à la suite.
@@[8] On vérifie le titre de l'onglet.
@@[11-13] Puis on vérifie qu'un titre nommé Connexion est visible dans la page. Heading est le mot anglais pour un titre. Deux vérifications suffisent ici : le but est de prouver que l'installation fonctionne.

=== terminal | Le premier test est vert
```console
PS> npx playwright test tests/01-premier-test.spec.ts --project=chromium

Running 1 test using 1 worker

  ok 1 [chromium] › tests\01-premier-test.spec.ts:3:1
       › la page de connexion s'affiche (246ms)

  1 passed (1.5s)
```
@@[1] On lance un seul fichier, dans un seul navigateur, avec l'option project.
@@[3] Playwright annonce ce qu'il va faire : un test, avec un worker. Un worker est un processus qui exécute des tests. Nous en reparlerons.
@@[5-6] La ligne ok donne le navigateur, le fichier, le numéro de ligne et le titre. Le test a duré deux cent quarante-six millisecondes.
@@[8] Et voici le verdict : one passed, un test réussi. Aucune fenêtre ne s'est ouverte. C'est normal, Playwright travaille par défaut sans affichage. On dit en mode headless.

=== terminal | Le même test dans trois navigateurs
```console
PS> npx playwright test tests/01-premier-test.spec.ts

Running 3 tests using 3 workers

  ok 2 [chromium] › ... › la page de connexion s'affiche (289ms)
  ok 3 [webkit] › ... › la page de connexion s'affiche (573ms)
  ok 1 [firefox] › ... › la page de connexion s'affiche (1.3s)

  3 passed (3.4s)
```
@@[1] On relance sans choisir de projet.
@@[3-7] Cette fois, trois exécutions partent en même temps, une par navigateur. L'ordre des lignes peut changer d'une fois à l'autre, puisque les tests tournent en parallèle.
@@[9] Trois réussites. Un seul test écrit, trois navigateurs vérifiés. Cette ligne est la vraie preuve de ton installation, bien plus que le message de npm.

=== terminal | Panne : le navigateur est absent
```console
PS> npx playwright test tests/01-premier-test.spec.ts --project=chromium

  Error: browserType.launch: Executable doesn't exist at ...
  ╔════════════════════════════════════════════════════════════╗
  ║ Looks like Playwright was just installed or updated.       ║
  ║ Please run the following command to download new browsers: ║
  ║                                                            ║
  ║     npx playwright install                                 ║
  ╚════════════════════════════════════════════════════════════╝
  1 failed
```
@@ Voici la panne la plus fréquente après une mise à jour. Nous l'avons provoquée exprès, en donnant à Playwright un dossier de navigateurs vide.
@@[3] Le message important est : executable doesn't exist. Le fichier du navigateur n'existe pas à l'endroit attendu.
@@[5-8] Et le cadre donne la solution. Il suffit de relancer l'installation des navigateurs. Retiens la règle : à chaque nouvelle version du paquet, on relance aussi npx playwright install. Les deux vont toujours ensemble.

=== terminal | Panne : le port est déjà pris
```console
PS> $env:CI = "1"; npx playwright test --project=chromium
Error: http://localhost:4301 is already used, make sure that nothing
is running on the port/url or set reuseExistingServer:true in ...

PS> Remove-Item Env:CI
PS> $env:PORT = "4310"; npx playwright test --project=chromium
```
@@ Deuxième panne classique : l'adresse de la boutique est déjà occupée. Un port, c'est comme un numéro de porte sur ton ordinateur. Deux programmes ne peuvent pas écouter à la même porte.
@@[1-3] Playwright refuse de démarrer et nomme l'adresse occupée. Ici, le site tournait déjà dans une autre fenêtre.
@@[5-6] Le plus simple est de fermer cette autre fenêtre, avec contrôle C. Sinon, on choisit un autre port. Dans la version complète du projet, le site et la configuration lisent tous les deux la variable PORT.

=== schema | Que faire quand rien ne marche ?
```mermaid
flowchart TD
  A["Lire la PREMIÈRE erreur"] --> B{"Que dit-elle ?"}
  B -->|"No tests found"| C["Nom ou dossier du fichier"]
  B -->|"Executable..."| D["npx playwright install"]
  B -->|"already used"| E["Libérer le port"]
  B -->|"Cannot find module"| F["npm install"]
```
@@[A,B] Face à une erreur, lis toujours la première, pas la dernière. Les suivantes en sont souvent la conséquence.
@@[C] Si aucun test n'est trouvé, vérifie que tu es dans le bon dossier, et que le fichier finit bien par point spec point ts.
@@[D,E] Si l'exécutable manque, on installe les navigateurs. Si l'adresse est déjà utilisée, on libère le port.
@@[F] Si un module est introuvable, les paquets ne sont pas installés dans ce dossier. Lance npm install. Et ne supprime pas tout au hasard : une cause, une correction.

=== points | Trois compléments utiles
- L'extension Playwright de Microsoft pour VS Code
- npm init playwright : l'assistant qui crée tout
- tsc --noEmit : le contrôle des types
@@ Avant l'exercice, trois compléments qui te feront gagner du temps.
@@ L'extension officielle ajoute un triangle vert à côté de chaque test dans VS Code. Un clic, et le test se lance. Vérifie que l'éditeur est bien Microsoft.
@@ Pour un nouveau projet, l'assistant crée la configuration et un exemple en une commande. Je t'ai fait passer par la méthode manuelle pour que tu comprennes chaque fichier.
@@ Enfin, un point souvent oublié. Playwright exécute le TypeScript, mais il ne contrôle pas les types. La commande tsc s'en occupe. Nous la mettrons aussi dans la CI.

=== exercice | À toi : casser, puis réparer
- Lance le premier test dans Chromium
- Remplace le titre attendu par « Accueil »
- Relance, et trouve dans le message les deux valeurs comparées
- Remets la bonne valeur, puis relance dans les trois navigateurs
@@ Voici un exercice que je te conseille de faire à chaque nouveau test : le voir échouer. Un test qui n'a jamais été rouge n'a encore rien prouvé.
@@ Change le titre attendu, relance, et cherche les mots expected et received. Expected est ce que ton test attend. Received est ce que la page affiche vraiment. Ensuite, répare.
@@ Mets la vidéo en pause, et fais cet essai maintenant.

=== quiz | Mise à jour de Playwright
Tu passes à une nouvelle version, et tous les tests échouent avec « Executable doesn't exist ». Que fais-tu ?
A. Je supprime node_modules
B. Je lance npx playwright install
C. J'augmente le délai des tests
Réponse : B
@@ Petite question. Tu viens de mettre à jour le paquet Playwright, et tous les tests échouent avec le message executable doesn't exist. Tu supprimes le dossier node modules, tu relances l'installation des navigateurs, ou tu augmentes le délai des tests ?
@@ Rappelle-toi le lien entre le paquet et les navigateurs.
@@ C'est la réponse B. La nouvelle version attend de nouveaux navigateurs. Supprimer node modules ne télécharge aucun navigateur, donc la réponse A ne règle rien. Et un délai plus long ne fera pas apparaître un fichier absent.

=== points | À retenir
- Un paquet dans le projet, des navigateurs à côté
- La preuve : un test vert dans chaque navigateur
- Lire la première erreur, jusqu'au bout
@@ Voici ce que je veux que tu gardes de ce module.
@@ Playwright, c'est un paquet dans ton projet et des navigateurs dans un dossier partagé. Les deux versions vont ensemble.
@@ L'installation n'est finie que lorsque le premier test est vert partout.
@@ Et les messages de Playwright sont bien écrits : ils donnent souvent la solution. Dans le prochain module, on apprend la compétence la plus importante de tout le cours : trouver un élément de façon solide, avec les locators.
