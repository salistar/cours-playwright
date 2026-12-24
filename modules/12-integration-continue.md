# 12. Intégration continue
> Lancer la suite automatiquement à chaque changement, publier un rapport utile et décider quoi bloquer.

=== titre | Intégration continue
Module 12 : tes tests travaillent sans toi
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Un test qui tourne seulement sur ton ordinateur protège une seule personne : toi. Pour protéger toute l'équipe, il doit tourner tout seul, à chaque changement de code.
@@ J'ai intégré des tests automatisés dans Jenkins et dans GitLab CI au cours de mon parcours. Les outils changent, mais les principes restent les mêmes. Dans ce dernier module, on les applique à notre suite Playwright, du premier fichier jusqu'à la décision de livrer.

=== definition | L'intégration continue
Intégration continue (CI)
Un serveur récupère chaque changement de code, installe le projet, lance les contrôles et donne un verdict.
Exemple : une demande de fusion ne peut pas être acceptée si la connexion est cassée.
@@ L'intégration continue, CI en abrégé, est une habitude avant d'être un outil. Chaque changement est vérifié tout de suite, sur une machine neuve.
@@ Pourquoi tout de suite ? Parce qu'un défaut trouvé dix minutes après l'écriture du code se corrige vite. Le développeur a encore tout en tête. Le même défaut trouvé trois semaines plus tard demande une enquête. Et la machine neuve évite la phrase célèbre : chez moi, ça marche.

=== schema | Le chemin d'un changement
```mermaid
flowchart LR
  A["Demande<br/>de fusion"] --> B["Installer"]
  B --> C["Contrôler<br/>les types"]
  C --> D["Lancer<br/>les tests"]
  D --> E["Publier<br/>le rapport"]
  E --> F["Vert ?"]
  F -->|oui| G["Fusion<br/>possible"]
  F -->|non| A
```
@@[A] Un développeur propose un changement. On appelle cela une demande de fusion, ou pull request en anglais.
@@[B,C] Le serveur installe le projet, puis contrôle les types. Ce contrôle prend quelques secondes, donc on le place au début. Inutile de lancer les navigateurs si le code contient une erreur évidente.
@@[D,E] Ensuite, les tests, puis le rapport. On le publie toujours, surtout quand c'est rouge.
@@[F,G] Et enfin, le verdict. Vert, la fusion est possible. Rouge, on corrige. Tout ce chemin se décrit dans un fichier texte, rangé dans Git avec le code.

=== terminal | S'entraîner comme le serveur
```console
PS> npm ci
added 7 packages, and audited 8 packages in 3s

PS> npm run types
> tsc --noEmit

PS> $env:CI = "1"; npx playwright test --project=chromium
```
@@ Avant d'écrire ce fichier, fais comme le serveur, sur ton propre ordinateur. Tu éviteras beaucoup d'allers-retours.
@@[1-2] Npm ci efface les paquets, puis réinstalle exactement les versions enregistrées. Avec npm install, tu pourrais obtenir des versions un peu différentes.
@@[4-5] Le contrôle des types n'affiche rien quand tout va bien. Une erreur donnerait le fichier, la ligne et la colonne.
@@[7] Et avec la variable CI, notre configuration se comporte comme sur le serveur : un seul worker, deux relances, et aucun test point only accepté. Pense à supprimer cette variable après l'essai.

=== code | GitHub Actions : le déclencheur
```yaml
name: Tests Playwright
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  tests:
    runs-on: ubuntu-latest
    timeout-minutes: 20
```
@@ Voici le début du fichier pour GitHub Actions. Il est écrit en YAML, un format de texte où les espaces du début de ligne comptent.
@@[2-5] On dit quand démarrer : à chaque envoi sur la branche principale, et à chaque demande de fusion.
@@[7-8] On limite les droits. Ce travail lit le code, rien de plus. Donne toujours le minimum.
@@[12-13] Il tourne sur une machine Linux neuve, avec une limite de vingt minutes. Sans limite, un test bloqué pourrait occuper la machine pendant des heures. Je précise que ce fichier est fourni avec le TP, mais qu'il n'a pas été lancé sur GitHub. Les commandes de test, elles, ont été exécutées en local.

=== code | GitHub Actions : les étapes
```yaml
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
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
@@[2-6] Les étapes se lisent de haut en bas. On récupère le code, puis on installe Node.js.
@@[7-8] On retrouve nos deux commandes : l'installation exacte et le contrôle des types.
@@[9] On installe Chromium. L'option with deps ajoute les bibliothèques Linux dont il a besoin.
@@[10] Et on lance les tests.
@@[11-16] La dernière étape publie le rapport pendant quatorze jours. Regarde la condition : sauf si le travail est annulé. Elle est essentielle. Sans elle, cette étape serait sautée quand un test échoue. Tu aurais donc un rapport quand tout va bien, et rien quand tu en as besoin.

=== schema | Trois machines, un seul rapport
```mermaid
flowchart LR
  P["Demande de fusion"] --> A["Part 1/3"]
  P --> B["Part 2/3"]
  P --> C["Part 3/3"]
  A --> Z["Fichiers blob"]
  B --> Z
  C --> Z
  Z --> M["merge-reports"]
  M --> R["Un rapport HTML"]
```
@@[P,A,B,C] Quand la suite grandit, on la partage entre plusieurs machines, comme au module dix.
@@[Z] Chacune produit un rapport partiel, au format blob. Tu ne le lis pas toi-même, il est fait pour la suite.
@@[M,R] Puis un dernier travail réunit ces morceaux. L'équipe ouvre un seul rapport, sans se demander quelle machine a lancé quoi.

=== terminal | Partager puis réunir, en local
```console
PS> npx playwright test --project=chromium --shard=1/3 --reporter=blob
Running 12 tests using 3 workers, shard 1 of 3
  12 passed (7.4s)
PS> copy blob-report\*.zip blobs\

  ... la même chose pour 2/3 et 3/3 ...

PS> npx playwright merge-reports --reporter=html ./blobs
```
@@ Nous avons fait cet essai sur un seul ordinateur, pour vérifier le principe sans serveur.
@@[1-3] La première part exécute douze tests, le tiers des trente-six.
@@[4] On met son fichier de côté. C'est nécessaire en local, car l'exécution suivante remplace le dossier.
@@[6] On recommence pour les deux autres parts.
@@[8] Et on réunit. Le rapport final contient bien les trente-six tests. Prends l'habitude de vérifier ce total. Si une machine n'a pas envoyé son fichier, le rapport peut être tout vert, et incomplet.

=== code | La même idée avec GitLab
```yaml
image: mcr.microsoft.com/playwright:v1.66.1-noble

e2e:
  stage: test
  parallel: 3
  script:
    - npm ci
    - npx playwright test --reporter=blob
        --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL
  artifacts:
    when: always
    paths: [blob-report/]
    expire_in: 2 days
```
@@ Avec GitLab, les mots changent, mais la logique est la même. C'est un exemple à adapter, il n'a pas été exécuté pour ce cours.
@@[1] On part d'une image Docker préparée par Microsoft, qui contient déjà les navigateurs. Sa version doit être exactement celle du paquet Playwright. Sinon, tu retrouves l'erreur du module deux : l'exécutable n'existe pas.
@@[5] Parallel trois crée trois travaux.
@@[8-9] GitLab donne à chacun son numéro et le total. On les passe à l'option shard.
@@[10-13] When always garde les fichiers même en cas d'échec. C'est l'équivalent de la condition que nous avons vue sur GitHub.

=== points | Et avec Jenkins ?
- Un agent avec Node.js et les navigateurs
- Les mêmes commandes, dans des étapes
- Un rapport au format JUnit
- Le rapport HTML archivé, même en échec
@@ Beaucoup d'entreprises utilisent Jenkins. Il n'y a rien de spécial à apprendre du côté de Playwright.
@@ Il faut une machine, un agent, avec Node.js et les navigateurs. L'image Docker de Microsoft convient aussi.
@@ Les commandes sont exactement les mêmes : npm ci, le contrôle des types, puis les tests.
@@ On ajoute le rapport JUnit, un format que Jenkins sait lire, pour afficher l'historique des résultats.
@@ Et on archive le rapport HTML dans une étape qui s'exécute toujours. Tu vois que tout ce que tu as appris est transportable. C'est pour cela qu'on garde la logique dans les commandes, et pas dans l'outil.

=== points | Les secrets
- Jamais dans le code, ni dans un fichier de Git
- Dans le coffre de la CI, lus avec process.env
- Jamais affichés dans les journaux
- Des comptes d'essai, avec peu de droits
@@ Un mot de passe dans un dépôt Git y reste pour toujours, même si tu le supprimes ensuite. L'historique le garde.
@@ Donc aucun secret dans le code, même pour cinq minutes.
@@ On les enregistre dans le coffre de la CI. Le test les lit dans une variable, comme dans notre fichier de connexion.
@@ On évite de les écrire à l'écran, car les journaux sont lus par beaucoup de monde.
@@ Et on utilise des comptes qui ne peuvent presque rien faire. Si l'un d'eux fuit malgré tout, les dégâts restent limités. Et on change le mot de passe tout de suite.

=== tableau | Que lancer, et quand ?
| Moment | Contenu | Bloquant ? |
|---|---|---|
| Demande de fusion | Types, API, tests @smoke | Oui |
| Fusion sur main | Suite complète, Chromium | Oui |
| Chaque nuit | Trois navigateurs, visuel | Analysé le matin |
| Avant la livraison | Suite complète | Oui |
@@ Faut-il tout lancer, tout le temps ? Non. L'équipe attendrait trop, et elle finirait par contourner le système.
@@[1] Sur une demande de fusion, un contrôle court. L'idéal est un résultat en quelques minutes.
@@[2] Après la fusion, la suite complète sur un navigateur.
@@[3] La nuit, tout le reste : Firefox, WebKit, les captures. Mais attention, un résultat de nuit que personne ne lit ne sert à rien. Nomme une personne chaque matin.
@@[4] Et avant une livraison, la suite complète sur la version exacte qui va partir en production.

=== tableau | Un rapport pour chaque lecteur
| Rapport | Pour qui ? |
|---|---|
| list | Toi, dans le terminal |
| html | Développeurs et QA |
| junit | Jenkins, GitLab |
| blob | La fusion des parts |
@@ Un même passage peut produire plusieurs rapports, car chaque lecteur a son besoin.
@@[1-2] Dans le terminal, une liste. Pour comprendre un échec, la page HTML avec les traces.
@@[3-4] Pour la CI, JUnit et blob.
@@ Et pour la direction ? Aucun de ces rapports. Écris-lui une phrase sur le risque. Par exemple : la connexion et l'achat sont vérifiés, l'export ne l'est pas encore. Traduire un résultat technique en décision, c'est aussi ton métier.

=== schema | Rouge dans la CI, vert chez toi
```mermaid
flowchart LR
  A["Échec dans<br/>la CI seulement"] --> B["Télécharger<br/>le rapport"]
  B --> C["Lire<br/>la trace"]
  C --> D["Même<br/>version ?"]
  D -->|non| E["npm ci<br/>en local"]
  D -->|oui| F["Lancer<br/>avec CI=1"]
  F --> G["Chercher : langue,<br/>heure, vitesse,<br/>données"]
```
@@ C'est la situation la plus frustrante. Tout est vert sur ton poste, et rouge sur le serveur. Pas de panique, il y a un chemin.
@@[A,B,C] Télécharge le rapport et ouvre la trace. Tu verras ce que le serveur a vu.
@@[D,E] Vérifie ensuite que tu as les mêmes versions. Npm ci remet ton poste dans le même état.
@@[F] Puis lance avec la variable CI, pour avoir les mêmes réglages.
@@[G] Si c'est toujours vert, compare les machines. La langue, le fuseau horaire, la vitesse, et les données présentes. La réponse est presque toujours dans cette liste.

=== exercice | Étude de cas : une suite que l'on n'écoute plus
- 300 tests, 50 minutes, sur chaque demande de fusion
- 6 % d'échecs sans défaut réel
- L'équipe relance jusqu'au vert
- Écris ton plan pour les 4 prochaines semaines
@@ Terminons par une étude de cas inventée, comme en entretien. Trois cents tests, cinquante minutes d'attente à chaque changement. Six pour cent d'échecs sans vrai défaut. L'équipe relance jusqu'à obtenir du vert, et plus personne ne lit les rapports.
@@ Tu viens d'arriver comme responsable QA. Que fais-tu pendant tes quatre premières semaines ? Mets la vidéo en pause, et écris un plan simple.

=== points | Une réponse possible
- Semaine 1 : mesurer durée et instabilité, test par test
- Semaine 2 : créer un groupe @smoke court et fiable
- Semaine 3 : réparer les tests instables, un par un
- Semaine 4 : déplacer des règles vers l'API, puis répartir
@@ Voici un plan défendable. Il y en a d'autres.
@@ On commence par mesurer. Sans chiffres, chacun a son avis, et rien n'avance.
@@ Ensuite, on redonne vite confiance : un petit groupe de tests essentiels, très fiables, bloque la fusion. Le reste tourne plus tard, mais il tourne.
@@ Puis on répare les instables, en commençant par ceux qui échouent le plus. Avec la trace et la répétition.
@@ Enfin, on accélère. Des règles descendent vers l'API, et la suite est partagée entre plusieurs machines. Remarque l'ordre : la confiance d'abord, la vitesse ensuite.

=== quiz | Le rapport introuvable
Les tests échouent dans la CI, et aucun rapport n'est disponible. Quelle est la cause probable ?
A. L'étape de publication est sautée après un échec
B. Playwright ne crée pas de rapport en cas d'échec
C. Le navigateur est trop ancien
Réponse : A
@@ Dernier quiz du cours. Les tests échouent dans la CI, mais il n'y a aucun rapport à télécharger. Est-ce que l'étape de publication est sautée après un échec, est-ce que Playwright ne crée pas de rapport dans ce cas, ou est-ce que le navigateur est trop ancien ?
@@ Repense à la condition de la dernière étape.
@@ La réponse est la A. Par défaut, une étape n'est pas lancée si la précédente a échoué. La condition règle le problème. La B est fausse : c'est justement après un échec que le rapport est le plus riche. Et la C donnerait une erreur de lancement, pas une absence de rapport.

=== points | Ce que tu sais faire maintenant
- Écrire un test lisible, avec des locators solides
- Tester l'écran, l'API, les droits et les pannes
- Expliquer un échec avec la trace
- Faire tourner la suite pour toute une équipe
@@ Regarde le chemin parcouru depuis le premier module.
@@ Tu sais trouver un élément comme un utilisateur, agir, et vérifier sans pause fixe.
@@ Tu sais tester bien plus que l'écran.
@@ Devant un test rouge, tu as une méthode, et tu ne devines plus.
@@ Et tu sais mettre tout cela au service d'une équipe. Il ne manque plus que la pratique. Fais les quatre TP, puis choisis un petit site que tu as le droit de tester, et écris dix tests utiles. Montre-les, demande une relecture, et recommence. Merci d'avoir suivi ce cours jusqu'au bout, et bons tests.
