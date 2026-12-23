# 4. Agir et vérifier sans pause fixe
> Écrire des actions et des vérifications qui attendent juste ce qu'il faut, et reconnaître un faux vert.

=== titre | Agir et vérifier
Module 4 : attendre juste ce qu'il faut
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Tu sais trouver un élément. Maintenant, on va agir dessus, et surtout prouver que le résultat est bon.
@@ Ce module répond à une question que tous les testeurs se posent : comment attendre le bon moment, sans mettre des pauses de trois secondes partout ? À la fin, tu n'en utiliseras plus une seule.

=== schema | Ce que Playwright vérifie avant un clic
```mermaid
flowchart LR
  A{"Un seul élément ?"} -->|non| X["Échec clair"]
  A -->|oui| B{"Visible, immobile, actif ?"}
  B -->|pas encore| R["Réessayer"]
  R --> A
  B -->|oui| C{"Reçoit-il le clic ?"}
  C -->|non| R
  C -->|oui| F["Cliquer"]
```
@@ Quand tu écris un clic, Playwright ne clique pas tout de suite. Il fait d'abord une série de contrôles. On appelle cela l'attente automatique.
@@[A,X] Premier contrôle : y a-t-il un seul élément ? S'il y en a plusieurs, il s'arrête avec l'erreur d'ambiguïté du module précédent.
@@[B,R] Deuxième contrôle : est-il visible, immobile et actif ? Un bouton encore en mouvement ou grisé n'est pas prêt. Playwright attend un peu, puis recommence.
@@[C,F] Troisième contrôle : est-ce bien lui qui recevra le clic ? Une bannière de cookies peut être posée par-dessus. Si tout est bon, il clique. Un humain fait la même chose sans y penser.

=== code | Les actions courantes
```typescript
await page.getByLabel('E-mail').fill('testeur@example.com');
await page.getByLabel('Mot de passe').press('Enter');
await page.getByRole('button', { name: 'Se connecter' }).click();

await page.getByLabel('Pays').selectOption({ label: 'Maroc' });
await page.getByLabel('J\'accepte').check();
await page.getByText('Compte').hover();
await page.getByLabel('Rechercher').clear();
```
@@ Voici les actions que tu utiliseras presque tous les jours.
@@[1] Fill remplit un champ. Il remplace la valeur existante d'un coup.
@@[2] Press appuie sur une touche. Ici, la touche Entrée dans le mot de passe. Teste ce cas : beaucoup de personnes n'utilisent pas la souris.
@@[3] Click, que tu connais déjà.
@@[5-8] Select option choisit dans une liste, check coche une case, hover survole un élément, et clear vide un champ. Pour chacune, Playwright fait les contrôles adaptés à l'action.

=== terminal | Panne réelle : cliquer sur un bouton grisé
```console
  TimeoutError: locator.click: Timeout 3000ms exceeded.
  Call log:
    - waiting for getByRole('button', { name: 'Ajouter Casque' })
      - locator resolved to <button disabled ...>Épuisé</button>
    - attempting click action
      2 × waiting for element to be visible, enabled and stable
        - element is not enabled
      - retrying click action
      - waiting 20ms
```
@@ Regardons ce qui arrive avec le casque, qui est épuisé. Le test essaie de cliquer sur son bouton désactivé.
@@[1] Playwright a attendu trois secondes, notre limite pour cet essai, puis il a abandonné.
@@[3-4] Le journal raconte tout. L'élément a été trouvé, et il porte l'attribut disabled.
@@[6-9] Element is not enabled : il n'est pas actif. Playwright a réessayé plusieurs fois. Donc le locator est bon, mais le clic est impossible. Et c'est normal, car c'est la règle du produit.

=== code | Vérifier l'impossible, sans cliquer
```typescript
test('un produit épuisé ne peut pas être ajouté', async ({ page }) => {
  await page.goto('/produits');
  const bouton = page.getByRole('button', { name: 'Ajouter Casque' });

  await expect(bouton).toBeDisabled();
  await expect(bouton).toHaveText('Épuisé');
});
```
@@ Pour tester cette règle, on ne clique pas. On vérifie l'état du bouton.
@@[5] Il doit être désactivé.
@@[6] Et son texte doit dire épuisé, pour que le client comprenne pourquoi.
@@ Il existe une option nommée force, qui oblige Playwright à cliquer sans tous ses contrôles. Évite-la. Si une bannière cache le bouton, ton utilisateur ne peut pas cliquer non plus. Avec force, tu masquerais un vrai problème.

=== definition | L'assertion qui réessaie
Assertion web-first
Vérification sur la page qui recommence jusqu'à ce que la condition soit vraie, ou que le délai soit dépassé.
Exemple : await expect(compteur).toHaveText('1') réessaie pendant 5 secondes au plus.
@@ Passons aux vérifications. En anglais, on dit une assertion. Avec Playwright, une assertion sur la page réessaie toute seule. Par défaut, elle insiste pendant cinq secondes.
@@ Si la bonne valeur arrive après cent millisecondes, le test continue après cent millisecondes. Si elle n'arrive jamais, il échoue avec un message clair. Une pause fixe, elle, fait toujours perdre la même durée, et elle n'est même pas sûre.

=== comparaison | Le détail qui change tout
## Lecture unique
- expect(await x.count()).toBe(4)
- Lit une fois, tout de suite
- Échoue si la page est en retard
## Lecture répétée
- await expect(x).toHaveCount(4)
- Relit jusqu'à la bonne valeur
- Suit le rythme de la page
@@ Regarde bien ces deux écritures. Elles se ressemblent, mais elles n'ont pas du tout le même comportement.
@@[g] À gauche, le mot await est à l'intérieur. On lit le nombre une seule fois, puis on le compare. Si la liste arrive un instant plus tard, c'est perdu.
@@[d] À droite, le mot await est devant expect. On donne le locator à expect, et c'est lui qui relit. Quand tu relis le code d'un collègue, cherche la position du mot await. Tu trouveras beaucoup de tests instables de cette façon.

=== tableau | Les assertions les plus utiles
| Assertion | Ce qu'elle vérifie |
|---|---|
| toBeVisible | L'élément est visible |
| toHaveText | Le texte entier |
| toContainText | Une partie du texte |
| toHaveCount | Le nombre d'éléments |
| toHaveURL | L'adresse de la page |
| toBeDisabled | Le bouton est désactivé |
@@ Six assertions couvrent une grande partie de tes tests.
@@[1] To be visible vérifie que l'utilisateur voit l'élément.
@@[2-3] To have text compare le texte entier, alors que to contain text cherche seulement un morceau. Choisis la version stricte pour un prix, et la version souple pour une phrase longue.
@@[4] To have count vérifie un nombre d'éléments. Elle sert aussi à attendre la fin d'un chargement.
@@[5-6] Et les deux dernières vérifient l'adresse de la page et l'état d'un bouton.

=== code | Un test complet : la connexion refusée
```typescript
test('refusée avec un mauvais mot de passe', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('E-mail').fill('testeur@example.com');
  await page.getByLabel('Mot de passe').fill('mauvais');
  await page.getByRole('button', { name: 'Se connecter' }).click();

  await expect(page.getByRole('alert'))
    .toHaveText('E-mail ou mot de passe incorrect.');
  await expect(page).toHaveURL('/');
});
```
@@ Assemblons tout avec un cas très courant : un mauvais mot de passe.
@@[2-5] On ouvre la page, on remplit les deux champs, on clique.
@@[7-8] On vérifie le message d'erreur, avec son texte entier. Le rôle alert désigne un message important, qu'un lecteur d'écran annonce tout de suite.
@@[9] Et la dernière ligne est essentielle. On vérifie que l'on est resté sur la page de connexion. Un message d'erreur seul ne prouve pas que l'accès a été refusé.

=== image | Le résultat attendu, à l'écran
captures/site-refus.png
Le message affiché après un mauvais mot de passe
@@ Voici ce que voit l'utilisateur dans ce cas.
@@[6,21,88,12] Le message rouge, que notre test compare mot pour mot.
@@[6,42,32,14] L'adresse e-mail est conservée. Est-ce voulu ? C'est une bonne question pour le responsable du produit. Écrire des tests fait souvent naître ce genre de question, et c'est une vraie valeur du travail de testeur.

=== code | Un test par ligne de données
```typescript
const comptesRefuses = [
  { cas: 'mauvais mot de passe', mdp: 'Secret124' },
  { cas: 'mot de passe en minuscules', mdp: 'secret123' },
  { cas: 'espace en trop à la fin', mdp: 'Secret123 ' },
];

for (const { cas, mdp } of comptesRefuses) {
  test(`connexion refusée : ${cas}`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill('testeur@example.com');
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });
}
```
@@ Et si tu as plusieurs mots de passe à refuser ? Ne recopie pas le test. Utilise des données.
@@[1-5] On écrit une liste. Chaque ligne a un nom clair et un seul défaut.
@@[7-8] Une boucle crée un test par ligne. Le titre contient le nom du cas, et chaque titre doit être unique.
@@[9-13] Le contenu du test ne change pas. Avantage : si le cas de l'espace en trop échoue, tu vois quand même le résultat des autres. Avec une boucle placée à l'intérieur d'un seul test, le premier échec arrêterait tout.

=== code | Deux faux tests à reconnaître
```typescript
// Toujours vert : isVisible() renvoie true ou false,
// et les deux sont « définis ».
expect(await page.getByText('Total').isVisible()).toBeDefined();

// Sans await : le test n'attend pas la réponse.
expect(page.getByText('Total')).toBeVisible();
```
@@ Le pire test n'est pas le test rouge. C'est celui qui est vert sans rien prouver. En voici deux, que nous avons exécutés sur un panier vide, où le mot Total n'existe pas.
@@[1-3] Le premier est passé au vert, alors que le total est absent. La réponse est faux, mais faux est une valeur définie, donc la vérification est toujours vraie.
@@[5-6] Dans le second, il manque le mot await. Le test n'attend pas la vérification. Dans notre essai, il a échoué avec la mention test ended. Placé ailleurs, il pourrait se comporter autrement. Un test dont le résultat dépend du hasard ne vaut rien. Il existe une règle ESLint, nommée no floating promises, qui repère cet oubli.

=== terminal | Vérifier plusieurs points d'un coup
```console
  await expect.soft(carte).toContainText('199,00 €');
  await expect.soft(carte.getByRole('button')).toHaveText('Acheter');

  x  1 [chromium] › ... › soft (10.8s)

  Expected substring: "199,00 €"
  Received string:    "Écran189,00 €Ajouter"

  Expected: "Acheter"
  Received: "Ajouter"
```
@@ Normalement, un test s'arrête à la première erreur. Mais parfois, tu veux contrôler dix champs d'un récapitulatif et connaître toutes les erreurs en une fois.
@@[1-2] C'est le rôle de expect point soft. L'erreur est notée, et le test continue. Ici, nous avons mis exprès deux valeurs fausses sur la carte de l'écran.
@@[6-10] Le rapport montre les deux erreurs, avec à chaque fois la valeur attendue et la valeur reçue. Et le test finit bien en échec. Attention à la durée : chaque vérification a insisté cinq secondes, donc le test en a pris plus de dix.
@@ Garde cette forme pour des contrôles indépendants. Si la première erreur rend la suite absurde, par exemple une page qui ne s'ouvre pas, une assertion normale est préférable.

=== tableau | Les délais par défaut
| Délai | Valeur par défaut | Réglage |
|---|---|---|
| Un test complet | 30 secondes | timeout |
| Une assertion | 5 secondes | expect.timeout |
| Une action | Aucune limite propre | actionTimeout |
@@ Un mot sur les délais, car ils expliquent beaucoup de messages d'erreur.
@@[1-2] Un test entier a trente secondes. Une assertion a cinq secondes.
@@[3] Une action n'a pas de limite à elle. Elle peut donc attendre jusqu'à la fin du test. Beaucoup d'équipes fixent une limite de dix secondes, pour obtenir un message plus précis. Et si un test est trop lent, cherche la cause avant d'augmenter le délai.

=== code | Attendre un événement précis
```typescript
// 1. Commencer à écouter, SANS await
const attente = page.waitForResponse('**/api/connexion');

// 2. Déclencher
await page.getByRole('button', { name: 'Se connecter' }).click();

// 3. Récupérer la réponse
expect((await attente).status()).toBe(401);
```
@@ Parfois, tu veux attendre une réponse du serveur, un nouvel onglet ou un téléchargement. L'ordre des lignes est alors capital.
@@[2] On commence par écouter. Et cette fois, c'est voulu, il n'y a pas de await.
@@[5] Ensuite, on clique.
@@[8] Enfin, on attend la réponse et on la vérifie. Quatre cent un veut dire : non autorisé.
@@ Si tu écris l'attente après le clic, la réponse peut arriver avant que tu écoutes. Le test se bloque alors une fois de temps en temps, et tu cherches longtemps pourquoi. C'est comme brancher un répondeur après l'appel.

=== schema | Quelle attente choisir ?
```mermaid
flowchart TD
  Q{"Que veux-tu attendre ?"} --> A["Un élément prêt"]
  Q --> B["Un résultat affiché"]
  Q --> C["Une réponse, un onglet"]
  Q --> D["Une donnée hors de la page"]
  A --> A2["Rien : automatique"]
  B --> B2["await expect"]
  C --> C2["waitFor... avant l'action"]
  D --> D2["expect.poll"]
```
@@ Pour ne plus jamais hésiter, voici la carte complète des attentes.
@@[A,A2] Tu attends qu'un bouton soit prêt ? Ne fais rien, c'est automatique.
@@[B,B2] Tu attends un résultat à l'écran ? Une assertion avec await expect.
@@[C,C2] Tu attends une réponse ou un nouvel onglet ? Prépare l'attente avant l'action.
@@[D,D2] Et pour une donnée hors de la page, comme un statut lu dans une API, expect point poll répète la lecture pour toi. Tu remarques qu'il n'y a aucune pause fixe dans ce schéma.

=== exercice | À toi : supprimer la pause fixe
- Le test ouvre les produits et cherche « clav »
- Il attend 3 secondes avec waitForTimeout
- Il lit count(), puis compare avec 1
- Réécris-le sans pause, et sans faux vert
@@ Un collègue te confie ce test de recherche. Il ouvre la page, tape quatre lettres, attend trois secondes, puis compte les produits. Il est lent, et il échoue quand le serveur est chargé.
@@ Réécris-le. Un indice : au début, il faut aussi être sûr que les quatre produits sont arrivés. Mets la vidéo en pause.

=== code | Correction
```typescript
test('la recherche garde seulement le clavier', async ({ page }) => {
  await page.goto('/produits');
  await expect(page.getByTestId('produit')).toHaveCount(4);

  await page.getByLabel('Rechercher').fill('clav');

  await expect(page.getByTestId('produit')).toHaveCount(1);
  await expect(page.getByTestId('produit')).toContainText('Clavier');
});
```
@@[3] D'abord, on attend les quatre produits. Sans cette ligne, un test qui cherche un produit absent pourrait être vert pour une mauvaise raison : la liste n'était pas encore là.
@@[5] Ensuite, on tape la recherche.
@@[7-8] Enfin, un seul produit reste, et c'est bien le clavier. Compter ne suffit pas : il pourrait rester un seul produit, mais le mauvais.

=== quiz | Le bon await
Quelle ligne attend vraiment que le compteur affiche 1 ?
A. expect(await compteur.textContent()).toBe('1')
B. await page.waitForTimeout(2000)
C. await expect(compteur).toHaveText('1')
Réponse : C
@@ Une question rapide. Quelle ligne attend vraiment que le compteur affiche un ? Celle qui lit le texte puis compare, celle qui attend deux secondes, ou celle qui met await devant expect ?
@@ Regarde la place du mot await.
@@ La réponse est la C. Elle relit le compteur jusqu'à la bonne valeur. La A lit une seule fois. La B attend toujours deux secondes, même quand tout est prêt, et elle ne vérifie rien du tout.

=== points | À retenir
- L'action attend toute seule, le résultat se vérifie
- await devant expect, pas à l'intérieur
- Écouter d'abord, déclencher ensuite
- Voir chaque test échouer au moins une fois
@@ Quatre réflexes à garder pour toute la suite.
@@ Playwright attend avant de cliquer. À toi de vérifier ce que le clic a produit.
@@ Mets await devant expect pour que la vérification réessaie.
@@ Pour un événement, prépare l'attente avant l'action.
@@ Et fais échouer chaque test une fois, pour être sûr qu'il sait dire non. Dans le prochain module, nous allons ranger tout ce code, avec les fixtures et les objets de page.
