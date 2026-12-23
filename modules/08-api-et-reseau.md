# 8. API et réseau
> Tester une API sans navigateur, puis simuler les pannes et les lenteurs du serveur que l'on ne peut pas provoquer autrement.

=== titre | API et réseau
Module 8 : parler au serveur, et parfois à sa place
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Jusqu'ici, nous avons surtout testé ce qui se voit. Mais derrière chaque écran, il y a des échanges avec un serveur, et c'est là que se cachent beaucoup de défauts.
@@ Ce module contient deux idées différentes. D'abord, appeler l'API directement, sans navigateur. Ensuite, intercepter les échanges de la page, pour simuler une panne ou une lenteur.

=== comparaison | Deux gestes à ne pas confondre
## Appeler l'API
- Le test envoie une requête
- Aucun navigateur
- On vérifie le vrai serveur
## Intercepter le réseau
- La page envoie une requête
- Le test répond à la place du serveur
- On vérifie la réaction de l'écran
@@[g] Premier geste : ton test parle au serveur. Il envoie une demande et contrôle la réponse. L'écran n'existe pas dans ce test. C'est rapide et précis.
@@[d] Second geste : ton test se place entre la page et le serveur. Il attrape la demande et fabrique lui-même la réponse. Là, c'est l'écran que l'on teste. Avec le premier geste, tu prouves que le serveur respecte la règle. Avec le second, tu prouves que l'application réagit bien.

=== tableau | Les codes de réponse à connaître
| Code | Signification | Exemple dans la boutique |
|---|---|---|
| 200 | Réussi | Lire les produits |
| 201 | Créé | Passer une commande |
| 400 | Demande illisible | Un texte qui n'est pas du JSON |
| 401 | Non connecté | Commandes sans session |
| 403 | Connecté, mais interdit | Un client sur /admin |
| 422 | Donnée refusée | Une quantité de 11 |
| 500 | Erreur du serveur | Une panne |
@@ Chaque réponse du serveur porte un code. Pas besoin de tous les connaître, sept suffisent pour commencer.
@@[1-2] Ceux qui commencent par deux sont des réussites. Deux cents pour une lecture, deux cent un pour une création.
@@[3-6] Ceux qui commencent par quatre signalent un problème dans la demande. Elle est illisible, la personne n'est pas connectée, elle n'a pas le droit, ou la donnée ne respecte pas une règle.
@@[7] Ceux qui commencent par cinq signalent un problème du serveur. Une donnée invalide doit donner un code quatre cents quelque chose. Si tu obtiens cinq cents, tu as trouvé un défaut.

=== code | Un premier test d'API
```typescript
test('GET /api/produits renvoie 4 produits', async ({ request }) => {
  const reponse = await request.get('/api/produits');

  expect(reponse.status()).toBe(200);

  const produits = await reponse.json();
  expect(produits).toHaveLength(4);
  expect(produits[0]).toMatchObject({ nom: 'Clavier', prix: 49.9 });
});
```
@@[1] Ce test demande la fixture request au lieu de page. Aucun navigateur ne s'ouvre.
@@[2] On envoie une demande de lecture. En anglais, get.
@@[4] Puis on vérifie le code. Attention, Playwright ne fait pas échouer le test tout seul si le serveur répond quatre cents ou cinq cents. C'est ton assertion qui décide.
@@[6-7] On lit le contenu, au format JSON, un format de texte pour échanger des données. Il doit y avoir quatre produits.
@@[8] To match object vérifie seulement les champs cités. Si l'équipe ajoute un champ, le test ne casse pas. To equal, lui, exige l'objet entier.
@@ Tu remarques qu'il n'y a pas de await devant expect. C'est normal ici : la réponse est déjà arrivée, elle ne changera plus.

=== points | Qui est connecté dans un test d'API ?
- request : session de la configuration, séparée de la page
- page.request : les mêmes cookies que la page
- Un nouveau contexte : une autre personne
@@ Une question revient souvent : quand j'appelle l'API, est-ce que je suis connecté ?
@@ La fixture request démarre avec la session indiquée dans la configuration, puis elle vit sa vie, à côté de la page.
@@ Page point request, lui, partage les cookies de la page, dans les deux sens. Si tu te connectes à l'écran, tes appels sont connectés aussi.
@@ Et pour agir au nom d'une autre personne, on crée un nouveau contexte, comme dans le module précédent.

=== code | Le cycle complet : créer, relire, supprimer
```typescript
test('créer, relire, supprimer', async ({ request }) => {
  const creation = await request.post('/api/commandes', {
    data: { produit: 'Souris', quantite: 1 },
  });
  expect(creation.status()).toBe(201);
  const commande = await creation.json();
  const adresse = `/api/commandes/${commande.id}`;

  const lecture = await request.get(adresse);
  await expect(lecture).toBeOK();
  expect(await lecture.json()).toEqual(commande);

  expect((await request.delete(adresse)).status()).toBe(204);
  expect((await request.get(adresse)).status()).toBe(404);
});
```
@@ Un bon test d'API suit souvent la vie complète d'une donnée.
@@[2-5] On crée une commande. Le serveur doit répondre deux cent un, puis donner un numéro.
@@[9-11] On la relit. C'est important : une réponse positive à la création ne prouve pas que la commande est vraiment enregistrée. To be OK accepte tous les codes de réussite.
@@[13] On la supprime. Deux cent quatre veut dire : c'est fait, et je n'ai rien à te renvoyer.
@@[14] Et on vérifie qu'elle a bien disparu. Combien de suppressions, dans de vraies applications, répondent oui sans rien supprimer ? Ce dernier contrôle est celui que l'on oublie.

=== code | Les valeurs limites, une ligne par cas
```typescript
// La quantité acceptée va de 1 à 10
const limites = [
  { quantite: 0, statut: 422 },
  { quantite: 1, statut: 201 },
  { quantite: 10, statut: 201 },
  { quantite: 11, statut: 422 },
];

for (const { quantite, statut } of limites) {
  test(`quantité ${quantite} : ${statut}`, async ({ request }) => {
    const reponse = await request.post('/api/commandes', {
      data: { produit: 'Souris', quantite },
    });
    expect(reponse.status()).toBe(statut);
  });
}
```
@@ L'API est l'endroit idéal pour vérifier une règle. Ici, on peut commander de un à dix articles.
@@[2-7] On teste autour des deux limites : zéro et un, puis dix et onze. C'est la technique des valeurs limites. Les défauts aiment les bords, par exemple quand quelqu'un écrit plus grand que, au lieu de plus grand ou égal.
@@[9-15] Une boucle crée quatre tests indépendants. Dans le vrai projet, on supprime aussi la commande créée, comme on l'a appris avec les fixtures.
@@ Dans notre exécution, ces quatre tests ont pris environ trente millisecondes chacun. À l'écran, le même contrôle aurait demandé plusieurs secondes.

=== schema | Intercepter : le test répond à la place
```mermaid
sequenceDiagram
  participant T as Test
  participant P as Page
  participant S as Serveur
  T->>P: 1. poser la règle route
  T->>P: 2. ouvrir /produits
  P->>T: demande la liste
  T-->>P: réponse 500 fabriquée
  Note over S: ne reçoit rien
  P-->>T: affiche le message d'erreur
```
@@ Passons au second geste. Le serveur marche bien. Comment vérifier ce que voit le client pendant une panne ? On ne va pas éteindre le serveur de toute l'équipe.
@@ Le test pose d'abord une règle : si la page demande la liste des produits, c'est moi qui réponds.
@@ Ensuite, il ouvre la page. Elle envoie sa demande, comme d'habitude, mais c'est le test qui l'attrape. Il renvoie une erreur cinq cents.
@@ Le vrai serveur ne reçoit rien. Et la page, elle, ne voit pas la différence. On peut alors vérifier le message affiché.

=== code | Simuler une panne du serveur
```typescript
test('une erreur 500 affiche un message clair', async ({ page }) => {
  // 1. Poser la règle AVANT d'ouvrir la page
  await page.route('**/api/produits', (route) =>
    route.fulfill({ status: 500, json: { erreur: 'panne' } }),
  );

  // 2. Ouvrir
  await page.goto('/produits');

  // 3. Vérifier ce que voit le client
  await expect(page.getByRole('alert'))
    .toHaveText('Produits indisponibles.');
});
```
@@ Voici le code de ce scénario.
@@[3] Page point route prend un modèle d'adresse. Les deux étoiles veulent dire : n'importe quel début.
@@[4] Fulfill fabrique la réponse. Ici, le code cinq cents et un petit contenu.
@@[8] Puis on ouvre la page.
@@[11-12] Et on vérifie que le client reçoit un message clair, et pas une page blanche. C'est un test très rentable : ces écrans d'erreur sont rarement vérifiés à la main, et ils apparaissent toujours au pire moment.

=== terminal | Panne réelle : la règle posée trop tard
```console
  x  4 [chromium] › ... › route trop tard (2.3s)

  Error: expect(locator).toHaveText(expected) failed
  Locator: getByRole('alert')
  Expected: "Produits indisponibles."
  Error: element(s) not found

    16 |   await page.goto('/produits');
    17 |   await page.route('**/api/produits', (route) => ...
```
@@ Voici l'erreur que tout le monde fait au moins une fois. Nous l'avons reproduite.
@@[3-6] Le message d'erreur attendu n'apparaît jamais. On pourrait croire que l'application est en faute.
@@[8-9] Mais regarde l'ordre des lignes. La page est ouverte d'abord, et la règle est posée ensuite. La demande était déjà partie, et le vrai serveur a répondu. Retiens la règle : on installe le filet avant le saut.

=== tableau | Ce que peut faire une route
| Méthode | Effet | Usage |
|---|---|---|
| fulfill | Répondre soi-même | Panne, liste vide |
| abort | Couper la connexion | Réseau perdu |
| fetch | Appeler le vrai serveur | Modifier sa réponse |
| continue | Laisser passer | Retarder ou observer |
@@ Quand une demande est attrapée, tu as quatre possibilités.
@@[1] Fulfill répond à la place du serveur. C'est la plus utilisée.
@@[2] Abort coupe la connexion, comme un téléphone dans un tunnel. Ce n'est pas pareil qu'une erreur cinq cents : dans un cas, le serveur répond mal, et dans l'autre, il ne répond pas du tout. L'application doit gérer les deux.
@@[3] Fetch appelle le vrai serveur, puis te donne sa réponse, pour que tu la modifies.
@@[4] Et continue laisse partir la demande normalement, au moment que tu choisis.

=== code | Modifier une vraie réponse
```typescript
await page.route('**/api/produits', async (route) => {
  const reponse = await route.fetch();
  const produits = await reponse.json();

  produits[0].stock = 0;   // le clavier devient épuisé

  await route.fulfill({ response: reponse, json: produits });
});

await page.goto('/produits');
await expect(page.getByRole('button', { name: 'Ajouter Clavier' }))
  .toBeDisabled();
```
@@ Un cas très pratique. Tu veux voir l'écran avec un clavier épuisé, sans modifier la base de données.
@@[2-3] On demande la vraie liste au serveur.
@@[5] On change une seule valeur : le stock du premier produit passe à zéro.
@@[7] Et on renvoie cette liste modifiée à la page.
@@[10-12] Le bouton du clavier doit alors être désactivé. L'avantage sur une liste entièrement inventée : si le serveur ajoute un champ demain, ton test l'aura aussi. Nous avons exécuté ce code, il passe.

=== code | Tester « Chargement… » sans pause
```typescript
let liberer = () => {};
const feuVert = new Promise<void>((ok) => { liberer = ok; });

await page.route('**/api/produits', async (route) => {
  await feuVert;            // retenir la demande
  await route.continue();   // puis la laisser partir
});

await page.goto('/produits');
await expect(page.getByText('Chargement…')).toBeVisible();

liberer();
await expect(page.getByTestId('produit')).toHaveCount(4);
await expect(page.getByText('Chargement…')).toBeHidden();
```
@@ Comment vérifier un message qui reste affiché moins d'une seconde ? Avec une pause, ce serait un pari. Avec une barrière, c'est sûr.
@@[1-2] On prépare un feu de circulation, rouge au départ. La fonction libérer le fait passer au vert.
@@[4-7] La règle retient la demande tant que le feu est rouge.
@@[9-10] On ouvre la page. La liste est bloquée, donc le message chargement est forcément visible. On a tout le temps de le vérifier.
@@[12-14] Puis on libère. Les quatre produits arrivent, et le message disparaît. Le test décide du moment, donc il est stable sur un ordinateur lent comme sur un ordinateur rapide.

=== points | Le danger de tout simuler
- Une réponse simulée est une supposition
- Le vrai serveur peut changer sans que le test le voie
- Garder quelques parcours sans simulation
- Vérifier le contrat avec des tests d'API
@@ La simulation est puissante, et c'est justement pour cela qu'elle est dangereuse.
@@ Quand tu fabriques une réponse, tu écris ce que tu crois que le serveur renvoie.
@@ Si demain le serveur renomme le champ prix, tes tests simulés resteront verts, alors que la boutique sera cassée.
@@ Garde donc quelques parcours complets avec le vrai serveur. Se connecter, acheter, payer.
@@ Et ajoute des tests d'API qui vérifient la forme des réponses. Les deux ensemble donnent confiance, un seul des deux ne suffit pas.

=== schema | Réel ou simulé ?
```mermaid
flowchart TD
  Q{"Que veux-tu prouver ?"} --> A["Le parcours marche"]
  Q --> B["Une règle du serveur"]
  Q --> C["L'écran gère une panne"]
  A --> A2["Navigateur + vrai serveur"]
  B --> B2["Test d'API"]
  C --> C2["Réseau simulé"]
```
@@ Voici comment je te propose de décider. Pose-toi une seule question : que veux-tu prouver ?
@@[A,A2] Que le parcours d'achat marche de bout en bout ? Navigateur et vrai serveur.
@@[B,B2] Qu'une règle est bien appliquée, comme la quantité maximale ? Test d'API.
@@[C,C2] Que l'écran réagit bien à une panne, à une liste vide ou à une lenteur ? Réseau simulé. Et pour un service extérieur, comme une banque, on simule presque toujours, car on ne contrôle pas ses pannes, ni ses tarifs.

=== exercice | À toi : trois états d'un écran
- La liste des produits est vide
- Le serveur répond 503
- Le réseau est coupé
- Pour chacun : quelle méthode, quelle vérification ?
@@ Trois situations pour la page des produits. La liste est vide. Le serveur est indisponible, avec le code cinq cent trois. Et le réseau est coupé.
@@ Pour chaque situation, choisis la méthode de la route, puis dis ce que tu vérifies à l'écran. Mets la vidéo en pause.

=== code | Correction
```typescript
// 1. Liste vide : une réussite, avec zéro produit
await page.route(url, (r) => r.fulfill({ json: [] }));
await expect(page.getByText('Aucun produit trouvé.')).toBeVisible();

// 2. Serveur indisponible : une réponse d'erreur
await page.route(url, (r) => r.fulfill({ status: 503 }));
await expect(page.getByRole('alert')).toBeVisible();

// 3. Réseau coupé : aucune réponse
await page.route(url, (r) => r.abort('internetdisconnected'));
await expect(page.getByRole('alert')).toBeVisible();
```
@@ Voici l'essentiel des trois tests. Entre la route et la vérification, il y a bien sûr l'ouverture de la page, que je n'ai pas répétée.
@@[1-3] Pour la liste vide, on répond normalement, avec une liste sans élément. Ce n'est pas une erreur, donc il ne faut pas de message d'alerte.
@@[5-7] Pour le serveur indisponible, on répond avec le code cinq cent trois.
@@[9-11] Pour la coupure, on utilise abort. Dans la boutique, les deux dernières situations donnent le même message. Est-ce suffisant ? Dire vérifiez votre connexion serait plus utile au client. Voilà une bonne remarque à remonter à l'équipe.

=== quiz | Un vert trompeur
Le champ « prix » est renommé côté serveur. Tes tests simulés restent verts. Pourquoi ?
A. Playwright garde les réponses en mémoire
B. Ils utilisent ta réponse inventée, pas la vraie
C. Les tests d'API ont corrigé le champ
Réponse : B
@@ Dernière question. L'équipe renomme le champ prix sur le serveur. La boutique affiche des prix vides, mais tous tes tests simulés sont verts. Pourquoi ? Parce que Playwright garde les réponses en mémoire, parce que tes tests utilisent ta réponse inventée, ou parce que les tests d'API ont corrigé le champ ?
@@ Demande-toi d'où vient la liste dans ces tests.
@@ C'est la réponse B. Ta réponse inventée contient toujours l'ancien champ. La A est fausse, rien n'est gardé entre deux tests. Et la C est impossible, car un test d'API signale un problème, il ne le répare jamais.

=== points | À retenir
- request teste le serveur, route teste l'écran
- La route se pose avant d'ouvrir la page
- Une barrière remplace une pause
- Simuler les pannes, garder de vrais parcours
@@ Quatre idées pour conclure.
@@ Appeler l'API et intercepter le réseau sont deux gestes différents, avec deux buts différents.
@@ La règle se pose toujours avant l'ouverture de la page.
@@ Pour un état très court, retiens la réponse au lieu de faire une pause.
@@ Et ne simule que ce qui est difficile à provoquer. Dans le prochain module, on regarde enfin l'apparence de la page, et on vérifie qu'elle reste utilisable par tous.
