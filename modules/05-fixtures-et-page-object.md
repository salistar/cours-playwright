# 5. Organiser avec les fixtures et le Page Object
> Ranger une suite de tests pour qu'un changement de l'application se corrige à un seul endroit.

=== titre | Fixtures et Page Object
Module 5 : une suite qui reste facile à modifier
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Écrire dix tests, c'est facile. En entretenir deux cents pendant trois ans, c'est un autre métier.
@@ Dans ce module, on apprend à ranger. Deux outils suffisent : le Page Object, qui décrit une page, et la fixture, qui prépare ce dont le test a besoin. Et tu verras aussi quand il ne faut pas s'en servir.

=== points | Le problème : tout se répète
- Le même bouton est écrit dans quinze tests
- Le bouton change de nom
- Quinze tests deviennent rouges
- Quinze fichiers sont à corriger
@@ Imagine un cas d'école. La connexion est nécessaire dans beaucoup de tests, alors chacun a recopié les trois mêmes lignes.
@@ Le locator du bouton Se connecter se retrouve donc dans quinze fichiers.
@@ Un jour, l'équipe produit décide de le renommer. Elle préfère le mot Entrer.
@@ Le lendemain matin, quinze tests sont rouges. Pourtant, l'application marche très bien.
@@ Et il faut corriger quinze fichiers, sans en oublier un. Ce travail est ennuyeux, et il use la confiance de l'équipe. La solution est de n'écrire cette information qu'une seule fois.

=== definition | Le Page Object
Page Object
Classe qui représente une page ou une partie de page : ses éléments, et ce que l'utilisateur peut y faire.
Exemple : ConnexionPage, avec le champ e-mail et l'action « se connecter ».
@@ Un Page Object, en français un objet de page, est une classe. Elle regroupe tout ce qu'il faut savoir d'une page.
@@ D'un côté, les éléments : le champ e-mail, le mot de passe, le bouton. De l'autre, les actions de l'utilisateur : ouvrir la page, se connecter. Le test, lui, parle le langage du métier. Il ne connaît plus les locators. C'est comme conduire une voiture sans ouvrir le capot.

=== code | Une page de connexion : les éléments
```typescript
import type { Locator, Page } from '@playwright/test';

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
  // ... les actions, juste après
}
```
@@ Voici la première moitié de cette classe, telle qu'elle est dans le projet du cours.
@@[4-7] On déclare quatre éléments. Le mot read only indique qu'on ne les remplacera pas. Locator est leur type.
@@[9] Le constructeur reçoit la page. C'est la fonction appelée à la création de l'objet.
@@[10-13] Puis on décrit chaque élément. Rappelle-toi : un locator ne cherche rien tant qu'on ne l'utilise pas. On peut donc tout déclarer ici, même le message d'erreur qui n'est pas encore affiché.

=== code | Une page de connexion : les actions
```typescript
  async ouvrir() {
    await this.page.goto('/');
  }

  // Une action de l'utilisateur, pas une suite de clics
  async seConnecter(email: string, motDePasse: string) {
    await this.email.fill(email);
    await this.motDePasse.fill(motDePasse);
    await this.bouton.click();
  }
```
@@ La deuxième moitié contient les actions.
@@[1-3] Ouvrir va sur la bonne adresse. Si l'adresse change, une seule ligne est à corriger.
@@[6-10] Se connecter reçoit un e-mail et un mot de passe, remplit les champs et clique. Le nom décrit une intention. Je n'ai pas écrit une méthode nommée remplir les champs puis cliquer sur le bouton bleu.
@@ Remarque ce qui est absent : aucune vérification. La page dit ce qu'on peut faire, et le test décide de ce qui est juste. Ainsi, la même méthode sert à tester une connexion réussie et une connexion refusée.

=== definition | La fixture
Fixture
Objet que Playwright prépare avant le test, lui donne en paramètre, puis nettoie après lui.
Exemple : page est une fixture. On peut créer les siennes.
@@ Il reste une question : qui crée ces objets de page ? On pourrait écrire new ConnexionPage dans chaque test. Ce serait encore une répétition.
@@ Playwright a une meilleure réponse, la fixture. Tu en utilises une depuis le début : page. Tu la demandes entre accolades, et elle arrive toute prête. Après le test, Playwright la nettoie. Eh bien, tu peux fabriquer les tiennes.

=== code | Créer ses propres fixtures
```typescript
import { test as base } from '@playwright/test';
import { ConnexionPage } from '../pages/ConnexionPage';
import { ProduitsPage } from '../pages/ProduitsPage';

type Boutique = { connexion: ConnexionPage; produits: ProduitsPage };

export const test = base.extend<Boutique>({
  connexion: async ({ page }, use) => {
    await use(new ConnexionPage(page));
  },
  produits: async ({ page }, use) => {
    await use(new ProduitsPage(page));
  },
});

export { expect } from '@playwright/test';
```
@@[1] On importe le test de Playwright, en le renommant base.
@@[5] On décrit le type de nos fixtures. Grâce à lui, l'éditeur proposera les bonnes méthodes.
@@[7] Extend fabrique un nouveau test, qui sait faire tout ce que faisait l'ancien, plus nos ajouts.
@@[8-10] Pour chaque fixture, on écrit une petite fonction. Elle reçoit la page, crée l'objet, puis le prête au test avec use. Use est le moment où le test s'exécute.
@@[16] Enfin, on exporte aussi expect, pour que les tests n'aient qu'un seul import à écrire. La version complète du projet contient aussi la page du panier.

=== code | Le test devient une histoire
```typescript
import { test, expect } from '../fixtures/boutique';

test('acheter un écran et trois souris',
  async ({ connexion, produits, panier }) => {
    await connexion.ouvrir();
    await connexion.seConnecter(compteValide.email, compteValide.mdp);
    await expect(produits.titre).toBeVisible();

    await produits.ajouter('Écran');
    await produits.ajouter('Souris', 3);

    await panier.ouvrir();
    await expect(panier.total).toHaveText('248,70 €');
  });
```
@@ Regarde maintenant le test. Je le raccourcis un peu pour l'écran.
@@[1] Attention à la première ligne : l'import vient de notre fichier, pas de Playwright. C'est l'oubli le plus fréquent. Dans ce cas, le message dit que la fixture est inconnue.
@@[4] On demande les trois pages dont on a besoin.
@@[5-7] Se connecter, et vérifier qu'on est arrivé.
@@[9-10] Ajouter un écran, puis trois souris.
@@[12-13] Et contrôler le total. Cent quatre-vingt-neuf, plus trois fois dix-neuf euros quatre-vingt-dix, cela fait deux cent quarante-huit euros soixante-dix. Je l'ai calculé, je ne l'ai pas recopié de la page. Même une personne qui ne code pas peut relire ce scénario.

=== image | Nommer les étapes d'un long parcours
captures/web-etapes.png
Le rapport d'un parcours découpé avec test.step
@@ Un long parcours peut rester difficile à suivre dans un rapport. Playwright propose test point step, qui donne un nom à un groupe d'actions.
@@[4,59,92,15] Voici le rapport de notre parcours complet. On lit : se connecter, remplir le panier, contrôler le total puis vider. Chaque étape a sa durée.
@@[4,64,92,6] Remplir le panier prend presque une seconde. C'est normal, la liste des produits arrive avec un petit retard. Et le jour où ce test échoue, on sait tout de suite quelle étape est en cause, sans lire une ligne de code.

=== schema | Qui utilise quoi
```mermaid
flowchart LR
  T["Test"] --> F["Fixtures"]
  T --> D["Données"]
  F --> C["ConnexionPage"]
  F --> P["ProduitsPage"]
  F --> A["PanierPage"]
  C --> S["La boutique"]
  P --> S
  A --> S
```
@@[T,F,D] Le test demande des fixtures et lit des données. Il ne connaît aucun locator.
@@[C,P,A] Les fixtures créent les pages. Et chaque page connaît ses propres éléments.
@@[S] Si la boutique change, seule la page concernée est à corriger. C'est tout l'intérêt : un changement, un endroit.

=== code | Une fixture qui prépare une donnée
```typescript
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
```
@@ Les fixtures ne servent pas seulement aux pages. Elles sont encore plus utiles pour les données. Ici, chaque test qui en a besoin reçoit sa propre commande.
@@[2-7] Avant use, on prépare. La commande est créée par l'API, sans passer par l'écran. C'est rapide. Et on vérifie que la création a marché. Sinon, le test échouerait plus loin, avec un message trompeur.
@@[10] Ensuite, on prête la commande au test. Il s'exécute à cet instant.
@@[13] Après use, on nettoie. Ce code s'exécute même si le test a échoué. En revanche, si l'ordinateur s'éteint au milieu, rien n'est supprimé. Une équipe prudente prévoit donc aussi un nettoyage régulier de sa base de test.

=== schema | La vie d'une fixture
```mermaid
sequenceDiagram
  participant P as Playwright
  participant F as Fixture commande
  participant T as Test
  P->>F: préparer
  F->>T: use(commande)
  T-->>F: réussi ou échoué
  F->>F: supprimer la commande
  F-->>P: terminé
```
@@ Suivons cette vie dans l'ordre. Playwright voit que le test demande une commande. Il lance donc la fixture.
@@ La fixture crée la commande, puis passe la main au test, avec use. Le test réussit ou échoue, peu importe.
@@ La main revient à la fixture, qui supprime la commande. Si un autre test n'en a pas besoin, elle n'est jamais créée. Playwright prépare seulement ce qui est demandé. C'est une grande différence avec un before each, qui s'exécute pour tous les tests du groupe, qu'ils en aient besoin ou non.

=== tableau | Quelle préparation choisir ?
| Besoin | Outil |
|---|---|
| Même départ pour un groupe de tests | beforeEach |
| Objet ou donnée utile à plusieurs fichiers | Fixture de test |
| Ressource lente et sans danger à partager | Fixture de worker |
| Connexion faite une seule fois | Projet setup |
@@ Voici un guide pour choisir.
@@[1] Une petite préparation commune à quelques tests du même fichier, comme ouvrir la page des produits ? Un before each est parfait. Reste simple.
@@[2] Une donnée ou un objet utile dans plusieurs fichiers ? Une fixture de test. Elle est recréée pour chaque test.
@@[3] Une ressource longue à démarrer, comme un serveur local ? On peut la créer une fois par worker, avec l'option scope. Mais seulement si les tests ne la modifient pas.
@@[4] Et la connexion ? Elle mérite un traitement spécial, que nous verrons dans le module sept.

=== terminal | La preuve que le nettoyage fonctionne
```console
PS> npx playwright test --project=espace

  ok 11 [espace] › ... › la commande préparée est affichée (315ms)
  ok 10 [espace] › ... › créer, relire, supprimer (62ms)
  ok 12 [espace] › ... › quantité 0 : réponse 422 (33ms)
  ok 13 [espace] › ... › quantité 1 : réponse 201 (33ms)

  15 passed (4.8s)
```
@@ Voici un extrait d'une vraie exécution, avec les tests des commandes.
@@[3] Le premier utilise notre fixture. Il a reçu sa commande, il l'a trouvée dans le tableau, et la fixture l'a supprimée.
@@[4-6] Les suivants travaillent en même temps, dans d'autres processus. Ils ne se gênent pas, car aucun ne suppose qu'il est seul. Chacun cherche sa commande, par son numéro.

=== comparaison | Garder des objets de page sains
## À faire
- Petites classes, une par page ou par zone
- Noms qui parlent du métier
- Vérifications dans les tests
## À éviter
- Une classe géante pour tout le site
- Des pauses fixes cachées dedans
- Une méthode qui renvoie vrai ou faux
@@ Un Page Object peut aussi devenir un problème s'il grossit sans contrôle.
@@[g] Garde des classes petites. Si un menu est présent sur toutes les pages, fais-en un objet à part. Choisis des noms que le métier comprend, et laisse les vérifications dans les tests.
@@[d] Évite la classe géante. Évite de cacher une pause fixe dedans, car plus personne ne la verra. Et méfie-toi d'une méthode qui renvoie faux quand elle échoue : le test peut ignorer cette réponse et rester vert.

=== code | Un piège récent avec les classes
```typescript
export class PanierPage {
  // Risqué : ce champ peut être calculé AVANT que this.page existe
  // readonly total = this.page.getByTestId('total');

  // Sûr : déclarer ici, puis remplir dans le constructeur
  readonly total: Locator;

  constructor(readonly page: Page) {
    this.total = page.getByTestId('total');
  }
}
```
@@ Un piège technique mérite une minute, car il touche des projets qui marchaient bien avant une mise à jour.
@@[2-3] Certains écrivent le locator directement à côté du champ. Selon les réglages de TypeScript, ce champ peut être calculé avant que la page soit rangée dans l'objet. Le test s'arrête alors avec une erreur sur une valeur indéfinie. Depuis la version un point soixante-cinq, Playwright suit ce réglage.
@@[5-10] La forme sûre consiste à déclarer le champ, puis à le remplir dans le constructeur, à partir de la page reçue en paramètre. Elle fonctionne partout. C'est celle de tout le cours.

=== exercice | À toi : relire cette classe
- Elle attend 2 secondes, puis clique avec force
- Son sélecteur : troisième bloc, puis button
- Elle renvoie faux si une erreur est visible
- Trouve quatre défauts, et propose mieux
@@ Relisons une classe imaginaire, écrite par un collègue pressé. Sa méthode payer attend deux secondes, clique avec l'option force sur le bouton du troisième bloc, puis renvoie faux si une erreur est visible.
@@ Trouve au moins quatre défauts, et propose une correction pour chacun. Mets la vidéo en pause.

=== points | Correction
- Pause fixe : la supprimer, Playwright attend déjà
- Position : un rôle et un nom, « Payer »
- force : la retirer, elle cache un vrai blocage
- Vrai ou faux : exposer l'erreur, vérifier dans le test
@@ Comparons avec ta liste.
@@ Un, la pause de deux secondes. Elle ralentit tous les tests, et elle ne garantit rien.
@@ Deux, le sélecteur par position. On le remplace par le bouton qui s'appelle Payer.
@@ Trois, l'option force. Si le bouton est recouvert, l'utilisateur est bloqué aussi. On veut le savoir.
@@ Quatre, le résultat vrai ou faux, lu trop tôt et facile à ignorer. La page expose plutôt le locator de l'erreur, et le test écrit une vraie assertion.

=== quiz | Où mettre la vérification ?
Où vérifier que le total du panier vaut 248,70 euros ?
A. Dans la méthode ouvrir() de PanierPage
B. Dans la fixture panier
C. Dans le test
Réponse : C
@@ Où faut-il vérifier que le total vaut deux cent quarante-huit euros soixante-dix ? Dans la méthode ouvrir de la page, dans la fixture, ou dans le test ?
@@ Demande-toi qui connaît le contenu attendu du panier.
@@ C'est le test, réponse C. Lui seul sait ce qui a été acheté. Si la vérification était dans la page ou dans la fixture, ces outils ne serviraient plus qu'à un seul scénario.

=== points | À retenir
- Un changement de l'application, un seul fichier à corriger
- La page agit, le test vérifie
- La fixture prépare, prête, puis nettoie
@@ En résumé.
@@ Le Page Object range les locators à un seul endroit.
@@ La page propose des actions, et le test garde les vérifications.
@@ La fixture prépare ce que le test demande, le lui prête, et nettoie derrière lui. Notre projet est maintenant bien rangé. Dans le prochain module, on ouvre le fichier de configuration, qui commande toute la suite.
