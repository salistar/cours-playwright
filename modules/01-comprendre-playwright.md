# 1. Comprendre Playwright
> Savoir ce que fait Playwright, comment il pilote un navigateur, et quand il faut l'utiliser ou non.

=== titre | Comprendre Playwright
Module 1 : l'outil, ses pièces et ses limites
@@ Bienvenue dans ce cours sur Playwright avec TypeScript. En douze modules, tu vas partir de zéro et arriver à une vraie suite de tests, lancée automatiquement à chaque changement de code.
@@ Dans ce premier module, on n'installe rien. On prend le temps de comprendre l'outil. Ce temps est vite regagné, car la plupart des tests fragiles viennent d'une idée fausse sur ce que Playwright fait à ta place.

=== auteur | Ton formateur
@@ Je suis Idriss Kriouile, ingénieur QA senior, spécialisé en automatisation des tests et en qualité dans la CI/CD. Je suis aujourd'hui Tech Lead Automation et QA chez ALTEN.
@@ J'ai plus de huit ans d'expérience, dans la banque, la monétique, l'ERP industriel et le retail. J'y ai écrit des tests automatisés et je les ai intégrés dans Jenkins et GitLab CI, exactement le chemin que tu vas suivre ici avec Playwright.

=== points | Ce que tu sauras faire à la fin du cours
- Écrire des tests web lisibles en TypeScript
- Trouver un élément sans dépendre de la mise en page
- Tester aussi l'API, les pannes réseau et les droits d'accès
- Comprendre un échec grâce à la trace
- Lancer toute la suite dans une CI
@@ Voici où tu vas arriver. Je te demande seulement de savoir ouvrir un terminal et de lire un peu de code. Le reste, on le construit ensemble.
@@ D'abord, tu écriras des tests qu'un collègue peut lire comme une phrase : ouvrir la page, remplir le champ, cliquer, vérifier.
@@ Ensuite, tu sauras désigner un bouton ou un champ d'une façon qui résiste aux changements de couleur, d'ordre ou de structure.
@@ Tu iras plus loin que l'écran. Tu enverras des requêtes directement au serveur, tu simuleras une panne, et tu vérifieras qu'un client ne peut pas ouvrir la page de l'administrateur.
@@ Quand un test sera rouge, tu ne devineras pas. Tu ouvriras un enregistrement complet du test, et tu verras ce qui s'est passé.
@@ Enfin, tes tests tourneront tout seuls sur un serveur d'intégration continue. C'est là qu'ils prennent toute leur valeur.

=== definition | Playwright en une phrase
Playwright
Outil libre de Microsoft qui pilote un vrai navigateur pour tester une application web, avec son propre lanceur de tests et ses rapports.
Exemple : ouvrir la boutique, ajouter un clavier au panier, vérifier que le compteur affiche 1.
@@ Playwright est un outil gratuit et libre, créé par Microsoft. Il ouvre un vrai navigateur, il clique, il écrit dans les champs, puis il vérifie ce qui s'affiche. En fait, il joue le rôle d'un utilisateur très patient et très rapide.
@@ Il existe pour plusieurs langages : TypeScript et JavaScript, Python, Java et point net. Nous utilisons TypeScript, qui est du JavaScript avec des types contrôlés. Avec cette version, le lanceur de tests, les vérifications et les rapports sont fournis dans la même boîte.

=== schema | Trois moteurs de navigateur, un seul test
```mermaid
flowchart LR
  T["Ton test"] --> P["Playwright"]
  P --> C["Chromium"]
  P --> F["Firefox"]
  P --> W["WebKit"]
  C --> C2["Chrome, Edge"]
  W --> W2["proche de Safari"]
```
@@[T,P] Tu écris ton test une seule fois. Playwright se charge de parler à chaque navigateur.
@@[C,C2] Chromium est la base libre de Chrome et de Edge. C'est souvent le premier navigateur que l'on teste.
@@[F] Firefox a son propre moteur. Il permet de trouver des différences d'affichage ou de comportement que Chromium ne montre pas.
@@[W,W2] WebKit est le moteur de Safari. Sur Windows, il n'y a pas de Safari, donc c'est une bonne approximation. Mais attention, ce n'est pas un vrai iPhone. Pour une application très utilisée sur mobile, garde quelques essais sur un appareil réel.

=== schema | Ton test tourne hors du navigateur
```mermaid
sequenceDiagram
  participant T as Test dans Node.js
  participant N as Navigateur
  T->>N: ouvrir la page
  N-->>T: page chargée
  T->>N: cliquer sur Ajouter
  T->>N: lire le compteur
  N-->>T: le compteur vaut 1
```
@@ Voici un point important. Ton test ne tourne pas dans la page. Il tourne dans Node.js, un programme qui exécute du JavaScript sur ton ordinateur, en dehors du navigateur.
@@ Le test envoie des ordres au navigateur par une connexion qui reste ouverte. Ouvre cette page. Clique ici. Donne-moi ce texte. Le navigateur répond, et il prévient aussi quand quelque chose arrive, par exemple une requête qui part.
@@ Deux conséquences pratiques. Un, chaque ordre prend un peu de temps, donc il faut attendre sa réponse. C'est le rôle du mot await, que tu verras partout. Deux, une variable de ton test n'existe pas dans la page, et inversement.

=== points | Trois mots à ne pas confondre
- Le navigateur : le programme lancé
- Le contexte : une session isolée, neuve
- La page : un onglet dans un contexte
@@ Playwright utilise trois niveaux. Si tu les distingues bien, l'isolation des tests devient très simple.
@@ Le navigateur est le programme lui-même, par exemple Chromium. Le démarrer coûte cher en temps, donc Playwright le réutilise pour plusieurs tests.
@@ Le contexte ressemble à une fenêtre de navigation privée. Il a ses propres cookies, son propre stockage, ses propres permissions. Il se crée très vite, et Playwright en ouvre un neuf pour chaque test.
@@ La page est un onglet. Deux pages du même contexte partagent la session. Donc si tu es connecté dans la première, tu l'es aussi dans la seconde.

=== schema | Deux utilisateurs, un seul navigateur
```mermaid
flowchart TD
  B["Navigateur"] --> C1["Contexte de Sara"]
  B --> C2["Contexte de Omar"]
  C1 --> P1["Page panier"]
  C1 --> P2["Page facture"]
  C2 --> P3["Page admin"]
```
@@[C1,P1,P2] Prenons un exemple. Sara a ouvert son panier et sa facture. Ces deux onglets sont dans le même contexte, donc ils partagent ses cookies.
@@[C2,P3] Omar est dans un autre contexte. Il ne voit rien de la session de Sara. On peut donc tester une discussion entre un client et le support, dans un seul test, avec un seul navigateur.
@@[B] Retiens aussi la limite. L'isolation concerne le navigateur, pas le serveur. Si Sara et Omar modifient le même stock dans la base de données, ils peuvent se gêner. Nous verrons cette panne en vrai dans le module dix.

=== image | Notre terrain de jeu : la Boutique TP
captures/site-produits.png
La Boutique TP, un petit site local fourni avec le cours
@@ Tout au long du cours, on teste ce petit site, la Boutique TP. Il est fourni avec les travaux pratiques et il tourne sur ton ordinateur, sans connexion à Internet.
@@[0,0,39,8] En haut, un menu avec la connexion, les produits et le panier. Le compteur du panier passe à un quand on ajoute un produit.
@@[6,44,88,39] Au centre, des cartes de produits avec un nom, un prix et un bouton. La liste arrive après environ quatre dixièmes de seconde. Ce petit retard est volontaire : il va nous apprendre à bien attendre.
@@[6,83,88,13] Et en bas, le casque est épuisé, avec un bouton désactivé. Un bon testeur regarde aussi ce qui doit être impossible.

=== code | À quoi ressemble un test
```typescript
import { test, expect } from '@playwright/test';

test('ajouter un produit met le compteur à 1', async ({ page }) => {
  await page.goto('/produits');

  await page.getByRole('button', { name: 'Ajouter Clavier' }).click();

  await expect(page.getByTestId('compteur')).toHaveText('1');
});
```
@@ Voici un vrai test de cette boutique. Tu n'as pas besoin de tout comprendre aujourd'hui. Essaie simplement de le lire à voix haute.
@@[3] La ligne trois donne un titre au test. Ce titre décrit le résultat attendu, pas la technique. Il apparaîtra tel quel dans le rapport.
@@[4] D'abord, on prépare : on ouvre la page des produits.
@@[6] Ensuite, on agit : on trouve le bouton qui s'appelle Ajouter Clavier, et on clique. Playwright attend tout seul que ce bouton soit là, visible et actif.
@@[8] Enfin, on vérifie : le compteur doit afficher un. Si ce n'est pas encore vrai, Playwright réessaie pendant cinq secondes au maximum. Préparer, agir, vérifier : tous tes tests auront cette forme.

=== tableau | Ce que l'outil apporte, et ses limites
| Force | Limite à connaître |
|---|---|
| Attente automatique avant d'agir | Il faut encore vérifier le résultat |
| Session neuve par test | Les données du serveur restent partagées |
| Trois moteurs de navigateur | WebKit n'est pas un iPhone réel |
| Trace détaillée des échecs | Elle peut contenir des données sensibles |
| Écran de téléphone simulé | Pas d'application mobile native |
@@ Aucun outil n'est magique. Regardons chaque force avec la limite qui va avec. En entretien, savoir citer les limites fait souvent la différence.
@@[1] Playwright attend que le bouton soit prêt avant de cliquer. Mais il ne sait pas ce que ton clic devait produire. C'est à toi de vérifier le résultat.
@@[2] Chaque test reçoit une session neuve. En revanche, la base de données du serveur est commune à tous les tests.
@@[3] Trois moteurs sont fournis, avec la réserve que nous avons vue sur WebKit.
@@[4] La trace enregistre tout, y compris les textes saisis et les réponses du serveur. On ne la partage donc pas n'importe où.
@@[5] Playwright peut simuler la taille et le tactile d'un téléphone. Il ne teste pas une application installée sur Android ou sur iOS. Pour cela, il existe d'autres outils.

=== schema | Où placer les tests de bout en bout
```mermaid
flowchart TD
  E["Bout en bout : quelques parcours vitaux"] --> I["Écrans avec réseau simulé"]
  I --> A["API : règles et contrats"]
  A --> U["Unitaires : très nombreux, rapides"]
```
@@ Tu connais peut-être la pyramide des tests. L'idée est simple. Plus un test traverse de couches, plus il est lent et coûteux à entretenir. On en écrit donc moins.
@@[E] Tout en haut, les tests de bout en bout. Un vrai navigateur, un vrai serveur. On les garde pour les parcours vitaux : se connecter, acheter, payer.
@@[I,A] Juste en dessous, on peut tester un écran avec un réseau simulé, ou tester l'API sans navigateur. L'API, c'est la porte d'entrée d'un programme pour un autre programme. Playwright sait faire ces trois niveaux.
@@[U] À la base, les tests unitaires, écrits le plus souvent par les développeurs. Playwright ne les remplace pas.

=== exercice | Cas d'école : la livraison gratuite
- Règle : la livraison est gratuite à partir de 50 euros
- L'équipe veut tester 0, 49,99, 50 et 50,01 euros
- Elle propose quatre tests de bout en bout
- Que lui réponds-tu, et pourquoi ?
@@ Voici un cas d'école, avec une règle inventée. La livraison est gratuite à partir de cinquante euros. L'équipe veut vérifier quatre montants autour de cette limite, et elle propose quatre parcours complets dans le navigateur.
@@ Que lui réponds-tu ? Mets la vidéo en pause, et cherche une réponse avec une raison pour chaque choix.

=== comparaison | Une réponse possible
## Tests du calcul
- Quatre montants, sans navigateur
- Par test unitaire ou par API
- Réponse très rapide
## Test de l'écran
- Un seul parcours complet
- Vérifie que le message s'affiche
- Prouve que tout est bien relié
@@[g] La règle est un calcul. On vérifie donc les quatre montants avec des tests unitaires ou des tests d'API. Ils sont rapides, et un échec montre directement la règle en cause.
@@[d] On garde un seul test dans le navigateur. Il prouve autre chose : que la valeur calculée arrive bien sous les yeux du client. Répéter quatre fois ce parcours coûterait du temps, sans apporter plus de preuve.

=== comparaison | Choisir Playwright, ou pas
## Bon choix
- Application web moderne
- Équipe à l'aise en TypeScript
- Besoin de tester plusieurs navigateurs
- Besoin de simuler le réseau
## À discuter
- Application mobile native
- Grande suite Selenium déjà stable
- Équipe sans temps pour se former
@@[g] Playwright est un bon choix pour une application web, avec une équipe qui connaît l'un de ses langages, et qui veut plusieurs navigateurs, le contrôle du réseau et de bonnes traces.
@@[d] À l'inverse, si ton équipe possède une suite Selenium stable, qui répond bien au besoin, changer d'outil n'est pas une urgence. Le bon outil est celui que l'équipe saura entretenir. Réponds toujours en parlant du contexte, jamais en disant que c'est le meilleur.

=== quiz | Navigateur, contexte ou page ?
Pour tester un message envoyé par Sara et reçu par Omar, que faut-il ouvrir ?
A. Deux pages dans le même contexte
B. Deux contextes dans le même navigateur
C. Deux ordinateurs différents
Réponse : B
@@ Une question pour vérifier l'essentiel. Sara envoie un message, Omar doit le recevoir. Faut-il ouvrir deux pages dans le même contexte, deux contextes dans le même navigateur, ou utiliser deux ordinateurs ?
@@ Pense aux cookies, et prends quelques secondes pour choisir.
@@ La bonne réponse est la B. Deux contextes donnent deux sessions séparées. Avec la réponse A, les deux pages partageraient les cookies, donc ce serait deux fois la même personne. La réponse C marcherait, mais elle est inutilement lourde.

=== points | À retenir
- Playwright pilote un vrai navigateur depuis Node.js
- Un contexte neuf pour chaque test
- Préparer, agir, vérifier
- Peu de tests de bout en bout, bien choisis
@@ Résumons ce premier module en quatre idées.
@@ Ton test tourne dans Node.js et donne des ordres au navigateur. C'est pour cela qu'on attend chaque réponse.
@@ Chaque test démarre dans une session propre. Mais les données du serveur, elles, sont partagées.
@@ Un test se lit toujours en trois temps : préparer, agir, vérifier.
@@ Et on réserve le navigateur aux parcours qui comptent vraiment. Dans le prochain module, on passe à la pratique : on installe Playwright, on lance le premier test dans trois navigateurs, et on répare les pannes d'installation les plus courantes. À tout de suite.
