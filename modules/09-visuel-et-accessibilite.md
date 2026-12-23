# 9. Tests visuels et accessibilité
> Détecter un changement d'apparence non voulu et repérer les défauts qui empêchent certaines personnes d'utiliser le site.

=== titre | Visuel et accessibilité
Module 9 : ce que les autres tests ne voient pas
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Imagine que le bouton de paiement devienne blanc sur fond blanc. Tous nos tests restent verts, car Playwright trouve toujours le bouton par son nom. Le client, lui, ne voit rien.
@@ Dans ce module, on ajoute deux regards. Le test visuel compare l'apparence. Et le test d'accessibilité vérifie que la page reste utilisable avec un clavier ou un lecteur d'écran.

=== tableau | Chaque contrôle voit autre chose
| Contrôle | Ce qu'il voit | Ce qu'il ne voit pas |
|---|---|---|
| Assertion classique | Un texte, un nombre, un état | La couleur, la mise en page |
| Capture comparée | Tout changement de pixels | Si le changement est voulu |
| Instantané ARIA | Rôles, noms, structure | L'apparence |
| axe | Certains défauts d'accès | Le sens d'un texte |
@@ Avant de coder, comparons les outils. Aucun ne remplace les autres.
@@[1] L'assertion classique vérifie une valeur précise. Elle ne sait rien des couleurs.
@@[2] La capture comparée voit le moindre changement d'apparence. Mais elle ne sait pas s'il est voulu. Il faut une personne pour en juger.
@@[3] L'instantané ARIA regarde la structure : les liens, les titres, leur nom. Il ignore le style.
@@[4] Et axe, un moteur libre, cherche des défauts d'accessibilité connus. Il ne comprend pas le sens d'une phrase.

=== schema | Le principe du test visuel
```mermaid
flowchart LR
  R["Image de référence"] --> C{"Identiques ?"}
  A["Image actuelle"] --> C
  C -->|oui| V["Test vert"]
  C -->|non| D["Image des différences"]
  D --> H["Une personne décide"]
```
@@[R] On garde une image de référence. C'est l'apparence que l'équipe a validée.
@@[A,C] À chaque exécution, Playwright prend une nouvelle image et la compare, pixel par pixel.
@@[V] Si elles sont identiques, le test est vert.
@@[D,H] Sinon, il fabrique une troisième image qui montre les différences. Et là, une personne décide. Soit c'est un défaut, et on le corrige. Soit le changement est voulu, et on met à jour la référence. L'outil signale, l'humain juge.

=== code | Un premier test visuel
```typescript
test('la carte du clavier garde son apparence', async ({ page }) => {
  await page.goto('/produits');

  const carte = page
    .getByTestId('produit')
    .filter({ hasText: 'Clavier' });

  await expect(carte).toHaveScreenshot('carte-clavier.png');
});
```
@@ Le code est très court. Tu connais déjà presque tout.
@@[4-6] On trouve la carte du clavier avec un filtre, comme dans le module trois.
@@[8] Et une seule ligne compare son apparence avec l'image de référence. Playwright attend que les polices soient chargées, arrête les animations, et prend des images jusqu'à en obtenir deux identiques à la suite.
@@ Remarque le choix : on capture une carte, pas toute la page. Si on capture tout, le moindre changement en bas de page fait échouer le test, et la différence est difficile à trouver. Un petit cadre donne un message clair.

=== terminal | La première fois, c'est rouge
```console
PS> npx playwright test --project=visuel

  x  1 [visuel] › ... › la carte du clavier garde son apparence (1.8s)

  Error: A snapshot doesn't exist at ...
  Expected: tests\visuel\11-visuel.spec.ts-snapshots\
            carte-clavier-visuel-win32.png

PS> npx playwright test --project=visuel
  3 passed (3.7s)
```
@@ Lançons ce test. Surprise : la première exécution échoue. C'est normal.
@@[5] A snapshot doesn't exist : il n'y a pas encore d'image de référence. Playwright vient donc de l'écrire. Ouvre cette image et regarde-la vraiment, avant de l'ajouter dans Git. Si la page était cassée ce jour-là, tu enregistrerais une panne comme modèle.
@@[6-7] Lis aussi le nom du fichier. Il contient le nom du projet, visuel, et celui du système, win trente-deux pour Windows.
@@[9-10] À la deuxième exécution, la référence existe, et tout est vert.

=== image | Quand l'apparence change
captures/web-diff-visuel.png
Le rapport montre la zone différente en rouge
@@ Pour l'essai, nous avons changé la couleur des boutons de la boutique, du bleu vers le rouge foncé. Voici ce que montre le rapport.
@@[7,33,86,20] La carte apparaît presque effacée, et la zone différente est en rouge vif. C'est le bouton, et seulement le bouton. Le texte et le prix n'ont pas bougé.
@@[31,13,38,8] Au-dessus, tu peux afficher l'image actuelle, l'image attendue, les deux côte à côte, ou avec un curseur. En dix secondes, tu sais ce qui a changé.

=== terminal | Le message dans le terminal
```console
  Error: expect(locator).toHaveScreenshot(expected) failed

  Locator: getByTestId('produit').filter({ hasText: 'Clavier' })
    3623 pixels (ratio 0.06 of all image pixels) are different.

    Snapshot: carte-clavier.png
```
@@ Le terminal donne la même information avec des nombres.
@@[4] Plus de trois mille six cents pixels sont différents, soit environ six pour cent de l'image. Ce pourcentage aide à juger. Une différence de quelques pixels vient souvent du lissage des lettres. Six pour cent, c'est un vrai changement.
@@ On peut accepter une petite marge, avec l'option max diff pixel ratio. Garde-la très basse. Avec une marge de dix pour cent, notre changement de couleur serait passé inaperçu.

=== points | Accepter un changement voulu
- Regarder l'image des différences
- Vérifier avec le design ou le produit
- Lancer avec --update-snapshots
- Relire les nouvelles images avant de les valider
@@ Et si le changement est voulu ? L'équipe a vraiment choisi une nouvelle couleur.
@@ Commence par regarder les différences. Y a-t-il seulement le changement prévu, ou aussi autre chose ?
@@ En cas de doute, demande à la personne qui a décidé du design.
@@ Ensuite, l'option update snapshots réécrit les images de référence.
@@ Enfin, relis chaque nouvelle image dans la demande de fusion, comme tu relis du code. Le piège est de lancer cette commande par réflexe dès que c'est rouge. Dans ce cas, tes tests visuels ne servent plus à rien.

=== tableau | Rendre une capture stable
| Ce qui bouge | Solution |
|---|---|
| Heure, compteur, publicité | mask : cacher la zone |
| Carrousel, animation | L'arrêter ou capturer ailleurs |
| Images en retard | Attendre leur affichage |
| Système différent | Même machine pour les références |
@@ Beaucoup d'équipes abandonnent les tests visuels, car ils échouent sans raison. En réalité, il y a toujours une raison.
@@[1] Une heure ou un compteur change à chaque fois. L'option mask pose un rectangle de couleur par-dessus.
@@[2] Un carrousel tourne pendant la capture. On l'arrête, ou on capture un autre élément.
@@[3] Une photo arrive en retard. On attend qu'elle soit visible avant de comparer.
@@[4] Et le plus fréquent : l'image de référence vient de Windows, mais la CI tourne sur Linux. Les lettres n'y sont pas dessinées de la même façon. Il faut donc créer les références dans le même environnement que la CI. C'est pour cette raison que notre projet visuel ne tourne pas dans la CI du cours.

=== definition | L'accessibilité
Accessibilité numérique
Le fait qu'un site soit utilisable par tous, y compris avec un clavier seul, un lecteur d'écran ou une vision faible.
Exemple : un bouton sans nom est inutilisable avec un lecteur d'écran.
@@ Passons au second regard. L'accessibilité, c'est permettre à tout le monde d'utiliser le site. Une personne aveugle, une personne qui tremble, une personne avec un bras dans le plâtre, ou simplement quelqu'un en plein soleil.
@@ Dans beaucoup de pays, c'est aussi une obligation pour une partie des sites. Et tu as déjà commencé sans le savoir. Chaque fois que tu utilises get by role, tu vérifies qu'un élément a un rôle et un nom.

=== code | L'instantané ARIA : la structure
```typescript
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
@@ Voici un outil moins connu, et très utile. L'instantané ARIA photographie la structure de la page, pas son image. ARIA est le nom d'une norme du web pour l'accessibilité.
@@[4-7] On lit : une navigation, qui contient trois liens, avec leur nom exact. C'est presque ce que dirait un lecteur d'écran.
@@ Si le style change complètement, ce test reste vert. Si un lien disparaît ou change de nom, il échoue. Il est donc plus stable qu'une image, et il convient bien aux menus, aux formulaires et aux tableaux.

=== terminal | Quand la structure ne correspond pas
```console
  Error: expect(locator).toMatchAriaSnapshot(expected) failed

  - Expected
  + Received

    - navigation:
  -   - link "Produits"
  -   - link "Commandes"
  +   - link "Connexion":
  +   - link "Produits":
  +   - link "Panier (0)":
```
@@ Pour voir un échec, nous avons demandé exprès un lien Commandes, qui n'existe pas dans ce menu. La sortie est raccourcie pour l'écran.
@@[7-8] Les lignes avec un moins montrent ce que le test attendait.
@@[9-11] Les lignes avec un plus montrent ce que la page contient vraiment. On voit tout de suite qu'il n'y a pas de lien Commandes. C'est la même présentation que les différences dans Git, donc tu seras vite à l'aise.

=== code | Un parcours sans souris
```typescript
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
@@ Aucun outil automatique ne remplace ce test : peut-on se connecter sans toucher la souris ?
@@[5-6] On appuie quatre fois sur la touche tabulation. Elle passe d'un élément au suivant : les trois liens du menu, puis le champ e-mail. On vérifie que le champ a bien le focus, c'est-à-dire qu'il est prêt à recevoir du texte.
@@[8-11] On tape l'adresse, tabulation, le mot de passe, puis la touche Entrée.
@@[13] Et on arrive sur les produits. Ce test est dans le projet du cours, et il est vert. Écris-en un pour chaque parcours vital. S'il est impossible à écrire, c'est que le parcours est impossible au clavier.

=== code | axe : chercher les défauts connus
```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('aucun défaut détectable sur la connexion', async ({ page }) => {
  await page.goto('/');

  const resultat = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();

  expect(resultat.violations).toEqual([]);
});
```
@@ Dernier outil, axe. Il demande un paquet en plus, axe core playwright. Il n'est pas installé dans le projet du cours, donc ce code est un exemple à essayer chez toi, nous ne l'avons pas exécuté.
@@[7-9] On lance l'analyse sur la page ouverte. Les étiquettes choisissent les règles à appliquer. Elles viennent de WCAG, les règles internationales d'accessibilité du web, niveaux A et double A.
@@[11] Puis on demande une liste de défauts vide. Chaque défaut trouvé contient une explication et l'élément concerné. Par exemple, un contraste trop faible, ou un champ sans étiquette.

=== comparaison | Automatique et humain
## L'outil trouve
- Un champ sans étiquette
- Un contraste insuffisant
- Un rôle invalide
## La personne trouve
- Un ordre de lecture absurde
- Une image décrite par « image1 »
- Un message incompréhensible
@@[g] Un outil trouve très bien les défauts techniques. Il est rapide, et il ne se fatigue pas.
@@[d] Mais il ne comprend pas. Une image avec le texte image un passe le contrôle, alors qu'elle n'aide personne. Zéro défaut trouvé ne veut donc pas dire accessible. Complète toujours avec un essai au clavier, et si possible avec de vrais utilisateurs.

=== schema | Quel contrôle pour quel risque ?
```mermaid
flowchart TD
  R{"Quel est le risque ?"} --> A["Un total faux"]
  R --> B["Un bouton recouvert"]
  R --> C["Un lien disparu du menu"]
  R --> D["Un texte trop pâle"]
  A --> A2["Assertion"]
  B --> B2["Capture comparée"]
  C --> C2["Instantané ARIA"]
  D --> D2["axe"]
```
@@ Avec autant d'outils, il est facile d'en faire trop. Pars toujours du risque.
@@[A,A2] Un total faux se vérifie avec une assertion simple.
@@[B,B2] Un bouton qui glisse sous le pied de page se voit sur une capture.
@@[C,C2] Un lien qui disparaît du menu se voit dans la structure.
@@[D,D2] Et un gris trop pâle sera signalé par axe. Un risque, un outil. Tu gardes ainsi une suite courte, que l'équipe prend le temps de regarder.

=== exercice | Cas d'école : 140 défauts d'un coup
- Le premier passage d'axe trouve 140 défauts
- La direction veut bloquer la CI dès demain
- L'équipe livre chaque semaine
- Que proposes-tu ?
@@ Voici une situation inventée, mais très réaliste. Tu lances axe pour la première fois sur un site ancien. Résultat : cent quarante défauts. La direction, pleine de bonne volonté, veut tout bloquer dès demain.
@@ Que proposes-tu, pour avancer sans arrêter toute l'équipe ? Mets la vidéo en pause.

=== points | Correction
- Enregistrer la liste des 140 défauts connus
- Bloquer seulement les nouveaux
- Corriger d'abord les parcours vitaux
- Faire baisser la liste à chaque livraison
@@ Bloquer tout de suite créerait un mur rouge, et l'équipe finirait par désactiver le contrôle. Voici un plan plus réaliste.
@@ On enregistre l'état actuel. C'est notre point de départ, honnête.
@@ Dès demain, la CI bloque tout nouveau défaut. La situation ne peut donc plus empirer.
@@ On corrige d'abord ce qui empêche une personne de se connecter ou de payer.
@@ Et on fixe un petit objectif à chaque livraison. Cette méthode fonctionne pour toutes les dettes techniques, pas seulement pour l'accessibilité.

=== quiz | La capture échoue seulement dans la CI
Verte sur ton Windows, rouge sur le serveur Linux, avec un texte légèrement différent. Que fais-tu ?
A. J'accepte 20 % de différence
B. Je crée les références dans l'environnement de la CI
C. Je supprime tous les tests visuels
Réponse : B
@@ Une capture est verte sur ton ordinateur Windows, mais rouge sur le serveur Linux. Seul le dessin des lettres change un peu. Acceptes-tu vingt pour cent de différence, crées-tu les références dans l'environnement de la CI, ou supprimes-tu les tests visuels ?
@@ Cherche ce qui est différent entre les deux machines.
@@ La réponse est la B. On compare alors deux images faites dans les mêmes conditions. La A cacherait de vrais défauts, comme notre bouton rouge. Et la C abandonne un outil utile, pour un problème qui a une solution simple.

=== points | À retenir
- Une capture signale, une personne décide
- Petits éléments, même environnement
- Un parcours vital doit marcher au clavier
@@ Ce que je veux que tu retiennes.
@@ Un test visuel ne dit pas si c'est beau ou laid. Il dit que quelque chose a changé.
@@ Capture de petites zones, toujours sur le même type de machine.
@@ Et n'oublie jamais les personnes qui n'utilisent pas la souris. Dans le prochain module, on accélère : on lance les tests en parallèle, et on découvre ce qui casse quand ils se marchent sur les pieds.
