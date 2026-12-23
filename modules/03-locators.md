# 3. Trouver les éléments avec les locators
> Désigner n'importe quel élément d'une page de façon lisible et solide, même quand la mise en page change.

=== titre | Trouver les éléments : les locators
Module 3 : la compétence qui rend tes tests solides
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Pose-toi cette question : pourquoi un test casse-t-il alors que l'application marche très bien ? Très souvent, c'est parce qu'il cherche un élément de la mauvaise façon.
@@ Dans ce module, tu vas apprendre à désigner un bouton, un champ ou une ligne de tableau comme le ferait un utilisateur. C'est la compétence qui te fera gagner le plus de temps.

=== definition | Un locator décrit, il ne contient pas
Locator
Description de la façon de trouver un élément. La recherche est refaite à chaque action et à chaque vérification.
Exemple : « le bouton qui s'appelle Se connecter ».
@@ Un locator, en français un localisateur, est une description. Par exemple, le bouton qui s'appelle Se connecter. Ce n'est pas l'élément lui-même.
@@ Pourquoi est-ce important ? Parce que les pages modernes redessinent sans arrêt leurs éléments. Si tu gardais l'élément en mémoire, il pourrait être périmé une seconde plus tard. Le locator, lui, refait la recherche au moment où tu agis. Il trouve donc toujours l'élément actuel.

=== comparaison | Deux façons de désigner un bouton
## Fragile
- Le troisième bloc, puis le bouton
- La classe btn-primary-x9f2
- La position dans la page
## Solide
- Le bouton « Se connecter »
- Le champ « E-mail »
- La ligne de la commande CMD-1001
@@[g] À gauche, des descriptions liées à la structure ou au style. Un développeur ajoute un bloc, change une couleur, et le test casse. Pourtant, rien n'a changé pour l'utilisateur.
@@[d] À droite, des descriptions liées à ce que l'utilisateur voit. Elles changent seulement quand le produit change vraiment. Et si le bouton Se connecter disparaît, alors oui, on veut que le test échoue.

=== definition | Le rôle et le nom accessibles
Rôle et nom accessibles
Le rôle dit ce qu'est l'élément pour une aide technique. Le nom est le texte annoncé à l'utilisateur.
Exemple : un bouton avec le texte Payer a le rôle button et le nom « Payer ».
@@ Pour être solide, Playwright s'appuie sur deux informations. Le rôle, c'est la nature de l'élément : bouton, lien, titre, champ, ligne de tableau. Le nom, c'est ce qu'un lecteur d'écran annoncerait à une personne aveugle.
@@ C'est très malin. Si ton test ne trouve pas un bouton par son nom, une personne qui utilise un lecteur d'écran ne le trouvera peut-être pas non plus. Ton échec révèle alors un vrai défaut d'accessibilité.

=== code | Les quatre locators du quotidien
```typescript
// 1. Par rôle et par nom : boutons, liens, titres
await page.getByRole('button', { name: 'Se connecter' }).click();

// 2. Par étiquette : les champs de formulaire
await page.getByLabel('Mot de passe').fill('Secret123');

// 3. Par texte : un message affiché
await expect(page.getByText('Votre panier est vide.')).toBeVisible();

// 4. Par identifiant de test : une valeur sans repère stable
await expect(page.getByTestId('total')).toHaveText('99,80 €');
```
@@ Quatre méthodes couvrent la grande majorité des besoins. Regardons-les dans l'ordre où tu dois y penser.
@@[2] La première, get by role. Elle prend un rôle, en anglais, puis un nom. C'est ton premier réflexe pour un bouton, un lien ou un titre.
@@[5] La deuxième, get by label, trouve un champ grâce à son étiquette. C'est parfait pour un formulaire.
@@[8] La troisième, get by text, cherche un texte affiché, par exemple un message.
@@[11] La quatrième, get by test id, cherche un attribut ajouté exprès pour les tests, data test id. Ici, le total change sans arrêt, donc on ne peut pas le chercher par son texte. On demande au développeur de poser un repère.

=== schema | Dans quel ordre choisir ?
```mermaid
flowchart LR
  B{"Rôle et nom ?"} -->|oui| R["getByRole"]
  B -->|non| C{"Champ avec étiquette ?"}
  C -->|oui| L["getByLabel"]
  C -->|non| D{"Texte stable ?"}
  D -->|oui| X["getByText"]
  D -->|non| E{"Code modifiable ?"}
  E -->|oui| I["data-testid"]
  E -->|non| S["CSS court"]
```
@@ Voici l'arbre de décision. On part du haut, et on s'arrête à la première réponse oui.
@@[B,R] L'élément a-t-il un rôle et un nom ? Si oui, c'est fini, on prend get by role.
@@[C,L] Sinon, est-ce un champ avec une étiquette ? Alors, get by label.
@@[D,X] Sinon, a-t-il un texte qui ne bouge pas ? Alors, get by text.
@@[E,I] Sinon, peut-on modifier le code de l'application ? Alors, on ajoute un identifiant de test. C'est un petit effort pour le développeur, et un grand gain pour la suite.
@@[S] Le sélecteur CSS reste le dernier recours. S'il faut l'utiliser, garde-le court, et écris en commentaire pourquoi tu n'avais pas mieux.

=== image | Lire la page comme Playwright
captures/site-connexion.png
La page de connexion de la Boutique TP
@@ Entraînons-nous sur la vraie page de connexion. Avant de regarder du code, demande-toi ce que tu vois.
@@[5,15,22,11] Un titre, Connexion. Son rôle est heading, son nom est Connexion.
@@[5,29,34,31] Deux champs avec des étiquettes, E-mail et Mot de passe. Get by label est fait pour eux.
@@[5,61,17,12] Un bouton, Se connecter. Rôle button, nom Se connecter. Tu vois, en regardant simplement la page, tu as déjà trouvé tous tes locators.

=== code | Une partie du nom, ou le nom exact
```typescript
// Trouve aussi un bouton « Payer plus tard »
page.getByRole('button', { name: 'Payer' });

// Seulement « Payer », avec la bonne casse
page.getByRole('button', { name: 'Payer', exact: true });

// Une forme variable : commande 12, commande 345...
page.getByRole('heading', { name: /commande \d+/i });
```
@@ Un détail qui surprend souvent. Par défaut, Playwright cherche une partie du nom, et il ne fait pas de différence entre majuscules et minuscules.
@@[2] Donc cette première ligne trouve le bouton Payer, mais aussi un bouton Payer plus tard.
@@[5] Si tu veux le nom entier, ajoute l'option exact à vrai.
@@[8] Et si une partie change, comme un numéro de commande, utilise une expression régulière. Celle-ci veut dire : le mot commande, une espace, puis un ou plusieurs chiffres. Dans la boutique, chercher le lien Panier suffit, même si le texte contient aussi un compteur entre parenthèses.

=== terminal | Panne réelle : le locator est ambigu
```console
PS> npx playwright test -c playwright.debogage.config.ts 04-localisateur

  Error: locator.click: Error: strict mode violation:
  getByRole('button') resolved to 4 elements:
    1) <button aria-label="Ajouter Clavier">Ajouter</button>
       aka getByRole('button', { name: 'Ajouter Clavier' })
    2) <button aria-label="Ajouter Souris">Ajouter</button>
       aka getByRole('button', { name: 'Ajouter Souris' })
    3) <button aria-label="Ajouter Écran">Ajouter</button>
    4) <button disabled aria-label="Ajouter Casque">Épuisé</button>
```
@@ Que se passe-t-il si ta description correspond à plusieurs éléments ? Voici une vraie sortie. Le test demandait un bouton, sans préciser lequel.
@@[3-4] Strict mode violation, puis : quatre éléments trouvés. Playwright refuse de choisir à ta place. C'est une protection. Cliquer sur le mauvais bouton serait bien pire que s'arrêter.
@@[5-8] Et regarde comme le message est utile. Pour chaque élément, il propose un locator précis, après le mot aka, qui veut dire aussi connu comme. Il suffit de recopier celui dont tu as besoin.

=== points | La mauvaise et la bonne réparation
- À éviter : ajouter first pour faire taire l'erreur
- À éviter : compter les positions avec nth
- À faire : préciser le nom
- À faire : partir du bon conteneur
@@ Face à cette erreur, la tentation est grande de prendre un raccourci.
@@ Ajouter first prend le premier élément venu. Le test passe, mais il cache peut-être un bouton affiché deux fois par erreur.
@@ Utiliser une position, avec nth, marche jusqu'au jour où l'ordre des produits change. Et tu testes alors un autre produit sans le savoir.
@@ La bonne réparation commence par le nom. Ajouter Clavier est plus clair que le bouton numéro un.
@@ Et si le nom ne suffit pas, on part du conteneur, par exemple la carte du produit, puis on cherche à l'intérieur. C'est ce que nous allons faire maintenant.

=== code | Filtrer : trouver la bonne carte
```typescript
test('la souris coûte 19,90 €', async ({ page }) => {
  await page.goto('/produits');

  // Parmi toutes les cartes, garder celle qui contient « Souris »
  const carte = page
    .getByTestId('produit')
    .filter({ hasText: 'Souris' });

  await expect(carte).toContainText('19,90 €');
  await expect(carte.getByRole('button')).toBeEnabled();
});
```
@@ Le besoin : vérifier le prix de la souris, et seulement d'elle. Il y a quatre cartes sur la page.
@@[5-7] On prend toutes les cartes, puis on filtre : je garde celle qui contient le texte Souris. Le résultat est rangé dans une constante nommée carte.
@@[9] Ensuite, on vérifie que cette carte contient le bon prix.
@@[10] Et on cherche le bouton à l'intérieur de la carte. Comme on est déjà dans la bonne carte, il n'y a plus d'ambiguïté. Un conteneur, puis un élément dedans : retiens ce geste, il résout presque tous les cas difficiles.

=== image | Un cas plus dur : un tableau
captures/site-commandes.png
L'espace client de la Boutique TP, avec deux commandes
@@ Les tableaux sont partout dans les applications de gestion. Ici, la liste des commandes d'un client. Je veux vérifier la commande mille un.
@@[1,59,98,11] Sa ligne contient quatre cellules : le numéro, le produit, la quantité et le statut. Mais rien ne garantit qu'elle sera toujours la première.
@@[1,47,28,33] Le seul repère fiable, c'est le numéro de commande. On va donc chercher la ligne qui contient cette cellule.

=== code | Trouver une ligne par son contenu
```typescript
const ligne = page.getByRole('row').filter({
  has: page.getByRole('cell', { name: commande.id, exact: true }),
});

await expect(ligne.getByRole('cell')).toHaveText([
  commande.id, 'Clavier', '2', 'Créée',
]);
```
@@[1] On prend toutes les lignes du tableau. En anglais, le rôle d'une ligne est row.
@@[2] Puis on garde celle qui contient une cellule avec exactement ce numéro. Le mot has, avec un locator, est plus précis que has text avec un simple texte.
@@[2] Pourquoi exact ? Imagine deux numéros, cent quatre et mille quarante-deux. Le second commence aussi par les chiffres un, zéro, quatre. Sans l'option exact, chercher le premier garderait donc les deux lignes. Ce genre de défaut ne se voit pas avec deux commandes, mais il apparaît un jour, quand la base en contient des milliers.
@@[5-7] Enfin, on compare les quatre cellules d'un seul coup, avec une liste. L'ordre des lignes n'a plus d'importance. Ce code fait partie du projet du cours, et il a été exécuté.

=== points | Trois pièges à connaître
- Lire une liste avant qu'elle soit arrivée
- Copier le sélecteur proposé par le navigateur
- Oublier que le nom peut venir de aria-label
@@ Avant l'exercice, trois pièges que l'on rencontre souvent.
@@ Premier piège : les méthodes all et count lisent la page à l'instant, sans attendre. Si la liste arrive en retard, tu lis zéro. Vérifie d'abord le nombre d'éléments attendu, et parcours la liste ensuite.
@@ Deuxième piège : le navigateur propose de copier un sélecteur. Il décrit presque toujours une position. C'est rapide, mais c'est fragile.
@@ Troisième piège : dans la boutique, le bouton affiche Ajouter, mais son nom accessible est Ajouter Clavier. Il vient d'un attribut nommé aria label. Pour connaître le vrai nom, utilise un outil, et ne devine pas.

=== schema | Les outils pour découvrir un locator
```mermaid
flowchart LR
  P["La page"] --> A["Pick locator"]
  P --> B["codegen"]
  P --> C["Message d'erreur"]
  A --> R["Locator proposé"]
  B --> R
  C --> R
  R --> V["Tu relis et tu améliores"]
```
@@ Tu n'as pas à deviner. Trois aides te donnent un premier locator.
@@[A] Pick locator, dans l'extension VS Code ou dans le mode interactif. Tu survoles un élément, et le locator s'affiche.
@@[B] Codegen ouvre un navigateur et écrit le code de tes clics. C'est très pratique pour découvrir une page inconnue.
@@[C] Et le message d'erreur, comme nous l'avons vu.
@@[R,V] Mais ce n'est qu'une proposition. C'est toi qui décides si elle exprime bien ton intention.

=== exercice | À toi : choisis le locator
- Un bouton avec une croix, dont le nom annoncé est « Fermer »
- Un champ avec l'étiquette « Code postal »
- Un prix qui change à chaque test, sans étiquette
- Une image avec le texte de remplacement « Logo de la boutique »
@@ Quatre éléments, quatre locators à trouver. Un bouton avec une simple croix. Un champ code postal. Un prix qui change tout le temps. Et une image.
@@ Pour chacun, suis l'arbre de décision depuis le haut. Mets la vidéo en pause et écris tes réponses.

=== code | Correction
```typescript
// 1. Le nom vient de aria-label
page.getByRole('button', { name: 'Fermer' });

// 2. Un champ avec son étiquette
page.getByLabel('Code postal');

// 3. Aucun repère stable : demander un data-testid
page.getByTestId('prix');

// 4. Une image par son texte de remplacement
page.getByRole('img', { name: 'Logo de la boutique' });
```
@@[2] Pour la croix, le rôle est button et le nom est Fermer. L'icône n'a pas d'importance.
@@[5] Pour le champ, l'étiquette suffit.
@@[8] Pour le prix, rien n'est stable, donc on demande un identifiant de test au développeur.
@@[11] Pour l'image, le texte de remplacement devient son nom. La méthode get by alt text est aussi une bonne réponse.

=== quiz | Trois cartes, trois boutons identiques
Chaque carte a un bouton « Ajouter ». Comment ajouter la souris ?
A. getByRole('button').nth(1)
B. La carte filtrée par « Souris », puis son bouton
C. getByText('Ajouter').first()
Réponse : B
@@ Dernière question. Trois cartes de produits ont chacune un bouton Ajouter, avec le même nom. Comment ajouter la souris ? Par sa position, en filtrant la carte puis en prenant son bouton, ou en prenant le premier texte Ajouter ?
@@ Imagine que l'ordre des produits change demain.
@@ La réponse est la B. Le filtre suit la souris, où qu'elle soit. La réponse A et la réponse C dépendent de l'ordre de la page. Elles peuvent ajouter un autre produit, sans aucun message d'erreur.

=== points | À retenir
- Le rôle et le nom d'abord
- Un conteneur, puis un élément dedans
- Une ambiguïté se précise, elle ne se cache pas
@@ Résumons.
@@ Cherche les éléments comme un utilisateur : par leur rôle et leur nom, puis par leur étiquette, puis par leur texte.
@@ Quand il y a plusieurs éléments semblables, filtre d'abord le conteneur.
@@ Et si Playwright se plaint d'une ambiguïté, précise ta demande au lieu de prendre le premier venu. Dans le prochain module, on se sert de ces locators pour agir, et surtout pour vérifier sans jamais utiliser de pause fixe.
