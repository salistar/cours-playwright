# 7. Connexion et rôles
> Se connecter une seule fois, réutiliser la session, et prouver que chaque rôle voit seulement ce qu'il doit voir.

=== titre | Connexion et rôles
Module 7 : se connecter une fois, tester tous les droits
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Dans une vraie application, presque tout se passe après la connexion. Si chaque test remplit le formulaire de connexion, ta suite devient lente, et une seule panne de cet écran met tout au rouge.
@@ Dans ce module, on se connecte une seule fois par rôle. Ensuite, on répond à une question très sérieuse : est-ce qu'un simple client peut entrer dans l'administration ?

=== comparaison | Deux façons de commencer un test
## Connexion dans chaque test
- 200 tests, 200 connexions
- Quelques secondes perdues à chaque fois
- Un défaut du formulaire casse tout
## Session réutilisée
- Une connexion par rôle
- Les tests démarrent déjà connectés
- Un test dédié vérifie le formulaire
@@[g] À gauche, la méthode naïve. Avec deux cents tests, on remplit deux cents fois le même formulaire. Le temps s'additionne. Et si le formulaire tombe en panne, deux cents tests échouent pour la même raison.
@@[d] À droite, la bonne méthode. On se connecte une fois, on enregistre la session, et on la prête à tous les tests. Bien sûr, on garde un ou deux tests qui vérifient l'écran de connexion lui-même. On ne supprime pas ce contrôle, on évite de le répéter.

=== definition | storageState : la session dans un fichier
storageState
Copie des cookies et du stockage local d'un contexte, écrite dans un fichier JSON.
Exemple : playwright/.auth/client.json permet d'ouvrir un contexte déjà connecté.
@@ Comment un site sait-il que tu es connecté ? Le plus souvent, grâce à un cookie. Le navigateur le renvoie à chaque visite, comme on montre un badge à l'entrée d'un bâtiment.
@@ Playwright sait copier ces cookies, et le stockage local, dans un fichier. On appelle cela le storage state, l'état du stockage. Plus tard, il ouvre un nouveau contexte avec ce fichier. Le site voit le badge, et la porte s'ouvre.

=== schema | Une connexion, puis tous les tests
```mermaid
sequenceDiagram
  participant S as Projet setup
  participant A as Application
  participant F as client.json
  participant T as Tests
  S->>A: se connecter une fois
  A-->>S: cookie de session
  S->>F: enregistrer
  T->>F: lire la session
  T->>A: ouvrir /commandes, déjà connecté
```
@@ Voici le déroulement complet, dans l'ordre.
@@ Avant les tests, le projet setup ouvre la page de connexion et entre avec un compte d'essai. L'application répond avec un cookie de session.
@@ Setup enregistre ce cookie dans un fichier. Son travail est fini.
@@ Ensuite, chaque test lit ce fichier et ouvre directement la page des commandes. Chaque test garde un contexte neuf. Ils ne partagent pas le navigateur, ils partagent seulement une copie du badge.

=== image | L'espace client de la boutique
captures/site-espace.png
La page de connexion de l'espace client
@@ Pour ce module, la Boutique TP possède un espace client. Il a deux comptes : un client et un administrateur.
@@[1,40,36,36] Deux champs avec des étiquettes claires.
@@[1,80,12,12] Et un bouton nommé Entrer. Tu connais déjà tous les locators nécessaires. Seule la suite est nouvelle.

=== code | Écrire le fichier de connexion
```typescript
for (const { role, mdp } of comptes) {
  setup(`connexion ${role}`, async ({ page }) => {
    await page.goto('/espace');
    await page.getByLabel('E-mail').fill(`${role}@example.com`);
    await page.getByLabel('Mot de passe').fill(mdp);
    await page.getByRole('button', { name: 'Entrer' }).click();

    // La preuve que la session existe, AVANT de l'enregistrer
    await expect(
      page.getByRole('heading', { name: 'Mes commandes' }),
    ).toBeVisible();

    await page.context()
      .storageState({ path: `playwright/.auth/${role}.json` });
  });
}
```
@@ Voici le cœur du fichier connexion point setup point ts. Setup est simplement le test de Playwright, renommé pour être plus clair.
@@[1-2] Une boucle crée une connexion par rôle : client, puis admin.
@@[3-6] On remplit le formulaire, comme d'habitude.
@@[8-11] Cette partie est la plus importante. Avant d'enregistrer, on attend la preuve que la connexion a réussi. Ici, le titre Mes commandes. Si tu l'oublies, tu risques d'enregistrer un fichier vide, juste avant l'arrivée du cookie. Tous les tests suivants échoueraient, sans explication claire.
@@[13-14] Enfin, on écrit la session dans un fichier, un par rôle.

=== points | Ce fichier est un secret
- Il permet d'entrer dans le compte
- Le mettre dans .gitignore
- Ne pas le publier avec les rapports
- Comptes d'essai, sans données réelles
@@ Arrêtons-nous sur la sécurité. C'est un point que beaucoup d'équipes découvrent trop tard.
@@ Le fichier de session vaut un mot de passe. Celui qui le possède peut entrer, tant que la session est valable.
@@ Ajoute donc le dossier point auth au fichier git ignore, avant ta première connexion, pas après.
@@ Ne le joins pas non plus aux fichiers publiés par la CI.
@@ Et utilise des comptes créés pour les tests. Les mots de passe viennent de variables secrètes. Dans notre boutique d'essai, ils ont une valeur par défaut, car tout est faux et local. Ne fais pas cela avec une vraie application.

=== terminal | Quinze tests, deux connexions
```console
PS> npx playwright test --project=espace

Running 15 tests using 3 workers

  ok  1 [setup] › tests\connexion.setup.ts:9:3 › connexion client
  ok  2 [setup] › tests\connexion.setup.ts:9:3 › connexion admin
  ok  3 [espace] › ... › un client ne voit pas l'administration (484ms)
  ok  5 [espace] › ... › un client arrive déjà connecté (456ms)
  ok  4 [espace] › ... › un admin ouvre l'administration (594ms)
  ...
  15 passed (4.8s)
```
@@[1] On demande seulement le projet espace.
@@[5-6] Pourtant, Playwright lance d'abord le projet setup, grâce à la dépendance. Deux connexions, une par rôle.
@@[7-9] Ensuite, les tests de l'espace client démarrent. Regarde leur durée : moins d'une seconde. Aucun ne remplit le formulaire.
@@[11] Quinze réussites : deux préparations et treize tests. C'est la sortie réelle du projet du cours, un peu raccourcie pour l'écran.

=== code | Tester un droit : autorisé et interdit
```typescript
test('un client ne voit pas l\'administration', async ({ page }) => {
  const reponse = await page.goto('/admin');
  expect(reponse?.status()).toBe(403);
  await expect(page.getByRole('heading', { name: 'Accès réservé' }))
    .toBeVisible();
});

test.describe('administrateur', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test('un admin ouvre l\'administration', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Administration' }))
      .toBeVisible();
  });
});
```
@@ Passons aux droits. On teste toujours les deux côtés : celui qui doit entrer, et celui qui doit être refusé.
@@[1-6] D'abord, le client. Il essaie d'ouvrir l'adresse de l'administration. On vérifie deux choses : le code quatre cent trois, qui veut dire interdit, et le message affiché.
@@[8-9] Ensuite, l'administrateur. Test point use change la session pour ce groupe seulement. Une ligne suffit.
@@[11-15] Et lui voit bien la page. Sans ce second test, une page en panne pour tout le monde passerait pour une bonne protection.

=== image | Ce que voit le client refusé
captures/site-refus-role.png
La réponse de la boutique à un client qui tente d'ouvrir /admin
@@ Voici la page que reçoit le client. Un titre simple, Accès réservé, et aucune donnée de l'administration.
@@[1,18,28,15] Quand tu testes un refus, regarde aussi ce qui fuit. Un message trop bavard peut donner des informations utiles à un attaquant. Et cacher un lien dans le menu ne protège rien. La protection doit être faite par le serveur, car n'importe qui peut taper une adresse.

=== code | Le visiteur, sans aucune session
```typescript
test.describe('visiteur', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('est renvoyé vers la connexion', async ({ page }) => {
    await page.goto('/commandes');
    await expect(page).toHaveURL('/espace');
  });

  test('l\'API refuse un visiteur', async ({ request }) => {
    const reponse = await request.get('/api/commandes');
    expect(reponse.status()).toBe(401);
  });
});
```
@@ Il reste un troisième profil : la personne qui n'est pas connectée du tout.
@@[2] On lui donne une session vide. Sans cette ligne, il hériterait de la session du client, et le test serait faux.
@@[4-7] Dans le navigateur, il doit être renvoyé vers la page de connexion.
@@[9-12] Et on vérifie aussi l'API. C'est essentiel. Une page peut être bien protégée, alors que l'API derrière donne toutes les données. Quatre cent un signifie : je ne sais pas qui tu es. Quatre cent trois signifie : je sais qui tu es, et tu n'as pas le droit.

=== tableau | La matrice des droits
| Page | Visiteur | Client | Admin |
|---|---|---|---|
| /commandes | Renvoyé | Autorisé | Autorisé |
| /admin | Renvoyé | Refusé | Autorisé |
| /api/commandes | Erreur 401 | Ses commandes | Ses commandes |
@@ Avant d'écrire ces tests, dessine toujours ce tableau. On l'appelle une matrice des droits. Les pages d'un côté, les rôles de l'autre.
@@[1] Les commandes sont ouvertes à toute personne connectée.
@@[2] L'administration a trois réponses différentes. C'est la ligne la plus intéressante à tester.
@@[3] Et l'API doit suivre les mêmes règles que les pages. Fais valider ce tableau par le responsable du produit. Une case vide est souvent une règle que personne n'a encore décidée.

=== code | Deux rôles dans le même test
```typescript
test('deux rôles dans le même test', async ({ browser }) => {
  const client = await browser.newContext({
    storageState: 'playwright/.auth/client.json' });
  const admin = await browser.newContext({
    storageState: 'playwright/.auth/admin.json' });
  try {
    const pageClient = await client.newPage();
    const pageAdmin = await admin.newPage();
    await pageClient.goto('/commandes');
    await pageAdmin.goto('/commandes');
    await expect(pageClient.getByText('client@example.com')).toBeVisible();
    await expect(pageAdmin.getByText('admin@example.com')).toBeVisible();
  } finally {
    await client.close();
    await admin.close();
  }
});
```
@@ Parfois, deux personnes doivent agir ensemble. Un client écrit, le support répond.
@@[1-5] On demande alors le navigateur, et on ouvre deux contextes, chacun avec sa session.
@@[7-12] Puis une page dans chacun. Les deux utilisateurs sont connectés en même temps, dans un seul test.
@@[13-16] Et comme nous avons créé ces contextes nous-mêmes, nous devons les fermer. Le bloc finally s'exécute même après un échec. Pour la fixture page, Playwright s'en occupe. Ici, c'est à nous.

=== code | Lire la commande d'un autre
```typescript
test('un client ne lit pas la commande d\'un autre',
  async ({ request, playwright, baseURL }) => {
    const admin = await playwright.request.newContext({
      baseURL, storageState: 'playwright/.auth/admin.json' });
    const creation = await admin.post('/api/commandes', {
      data: { produit: 'Écran', quantite: 1 } });
    const { id } = await creation.json();

    const lecture = await request.get(`/api/commandes/${id}`);
    expect(lecture.status()).toBe(404);

    await admin.delete(`/api/commandes/${id}`);
    await admin.dispose();
  });
```
@@ Voici un défaut classique, et souvent grave. Un client est bien connecté, mais il change le numéro dans l'adresse, et il lit la commande d'une autre personne.
@@[3-7] Pour le tester, on crée une commande avec un autre compte. Ici, celui de l'administrateur, grâce à un second contexte d'API.
@@[9-10] Puis notre client essaie de la lire. Le serveur répond quatre cent quatre, introuvable. C'est un bon choix : il ne confirme même pas que cette commande existe.
@@[12-13] Enfin, on nettoie. Dans une banque ou une boutique, ce petit test vaut bien plus que dix vérifications de couleur.

=== points | Trois cas particuliers
- Le jeton est dans sessionStorage : non copié
- La connexion demande un code sur le téléphone
- La session expire pendant une longue suite
@@ Ta propre application sera peut-être différente. Voici trois cas à connaître.
@@ Certaines applications rangent leur jeton dans le session storage. Playwright ne le copie pas dans le fichier. Il faut alors le remettre soi-même, avec un script lancé avant la page.
@@ Pour un code reçu sur le téléphone, demande à l'équipe un moyen officiel de test, par exemple un code fixe en recette. Ne cherche pas à contourner la sécurité.
@@ Et si la session expire trop tôt, demande une durée plus longue en recette, ou recrée la session plus souvent.

=== terminal | Panne réelle : la connexion échoue
```console
PS> npx playwright test --project=espace

  x   1 [setup] › ... › connexion client (5.5s)

  Error: expect(locator).toBeVisible() failed
  Locator: getByRole('heading', { name: 'Mes commandes' })
  Error: element(s) not found

  1 failed
    [setup] › tests\connexion.setup.ts:9:3 › connexion client
  13 did not run
  1 passed (7.3s)
```
@@ Provoquons une panne : nous avons mis un mauvais mot de passe pour le client.
@@[3-7] La préparation échoue. Le titre Mes commandes n'est jamais apparu. L'erreur est au bon endroit, et elle est facile à comprendre.
@@[11] Et regarde cette ligne : thirteen did not run, treize tests n'ont pas été lancés. Ils ne sont ni verts, ni rouges. Si tu lis un rapport trop vite, tu peux croire qu'un seul test a un problème. En réalité, tout l'espace client n'a pas été vérifié.

=== schema | Un compte partagé, ou un compte par worker ?
```mermaid
flowchart TD
  Q{"Les tests modifient-ils le compte ?"} -->|non| A["Un compte partagé"]
  Q -->|oui| B["Un compte par worker"]
  A --> A2["Setup, un fichier par rôle"]
  B --> B2["parallelIndex choisit le compte"]
```
@@ Une dernière décision. Peut-on partager le même compte entre tous les tests ?
@@[A,A2] Si les tests lisent seulement, ou s'ils créent des données bien séparées, oui. C'est notre cas : chaque test cherche sa commande par son numéro.
@@[B,B2] Mais si un test change la langue ou l'adresse du compte, il gêne les autres. Il faut alors un compte par worker. Playwright donne à chacun un numéro, parallel index, qui sert à choisir le compte.

=== exercice | À toi : un nouveau rôle
- Un rôle « finance » doit ouvrir /admin/remboursements
- Le client et le visiteur doivent être refusés
- Dessine la matrice, puis liste tes tests
- Combien de tests, et à quels niveaux ?
@@ Cas d'école. On ajoute un rôle finance. Il doit pouvoir ouvrir la page des remboursements, comme l'administrateur. Le client et le visiteur doivent être refusés.
@@ Dessine la matrice, puis écris la liste de tes tests, avec leur niveau : page ou API. Mets la vidéo en pause.

=== points | Correction
- Quatre rôles, donc quatre tests sur la page
- Quatre tests sur l'API des remboursements
- Une boucle sur les rôles, une ligne par cas
- Une connexion de plus dans setup
@@ Voici une réponse solide.
@@ Quatre rôles existent maintenant : visiteur, client, finance et administrateur. On écrit donc quatre tests de page, deux autorisés et deux refusés.
@@ Et quatre tests de l'API, car c'est elle qui protège vraiment l'argent.
@@ Une liste de données suffit : le rôle, et le code attendu. Le corps du test ne change pas.
@@ Dans le fichier setup, on ajoute un compte finance. Tu vois l'intérêt de la structure : un nouveau rôle, c'est quelques lignes, pas un nouveau chantier.

=== quiz | Le fichier de session
Où garder le fichier client.json créé par storageState ?
A. Dans Git, pour que toute l'équipe l'utilise
B. Hors de Git, et recréé à chaque exécution
C. Dans le rapport HTML
Réponse : B
@@ Dernière question. Où garder le fichier client point json, qui contient la session ? Dans Git pour toute l'équipe, hors de Git et recréé à chaque exécution, ou dans le rapport ?
@@ Pense à ce que ce fichier permet de faire.
@@ La réponse est la B. Ce fichier ouvre un compte, donc il reste privé. De plus, une session expire : même sans parler de sécurité, un fichier enregistré dans Git finirait par ne plus fonctionner.

=== points | À retenir
- Se connecter une fois par rôle, dans setup
- Attendre la preuve avant d'enregistrer
- Tester l'autorisé et l'interdit, page et API
@@ Résumons.
@@ Le projet setup se connecte, et les tests profitent de la session.
@@ On attend toujours un signe visible de réussite avant d'écrire le fichier.
@@ Et un droit se teste des deux côtés, à l'écran et sur l'API. Justement, le prochain module est consacré à l'API et au réseau. On y apprendra à provoquer une panne du serveur, sans toucher au serveur.
