# 10. Parallélisme, répartition et relances
> Accélérer une suite sans la rendre instable, et traiter un test instable au lieu de le relancer.

=== titre | Parallélisme et relances
Module 10 : aller vite sans casser la confiance
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Une suite de tests qui dure deux heures, personne ne l'attend. Et une suite qui échoue au hasard, plus personne ne la croit.
@@ Dans ce module, on traite ces deux problèmes ensemble, car ils sont liés. On lance les tests en parallèle pour gagner du temps. Puis on découvre, avec de vraies pannes, pourquoi certains tests ne le supportent pas.

=== definition | Le worker
Worker
Processus lancé par Playwright pour exécuter des tests. Chaque worker a son propre navigateur et sa propre mémoire.
Exemple : avec 3 workers, 3 tests avancent en même temps.
@@ Tu as vu ce mot dans toutes nos sorties. Un worker est un ouvrier. Il prend un test, l'exécute, puis prend le suivant.
@@ Chaque worker a son navigateur et sa mémoire. Une variable changée dans l'un n'existe pas dans l'autre. Par défaut, Playwright utilise la moitié des cœurs de ton processeur. Attention, en ajouter trop ralentit tout : les ouvriers se disputent les mêmes outils.

=== schema | Trois workers se partagent les tests
```mermaid
flowchart LR
  F["File de tests"] --> W1["Worker 1"]
  F --> W2["Worker 2"]
  F --> W3["Worker 3"]
  W1 --> S["Même serveur, mêmes données"]
  W2 --> S
  W3 --> S
```
@@[F] Imagine une file d'attente à la caisse d'un magasin, avec trois caisses ouvertes.
@@[W1,W2,W3] Dès qu'une caisse est libre, elle prend le client suivant. L'ordre exact n'est donc pas prévisible. Un test ne doit jamais compter sur celui d'avant.
@@[S] Et voici le point faible. Les navigateurs sont séparés, mais tous les workers parlent au même serveur, avec les mêmes données. C'est là que les ennuis commencent.

=== terminal | Le gain, en vrai
```console
PS> npx playwright test 04-panier --project=chromium --workers=1
Running 4 tests using 1 worker
  4 passed (7.6s)

PS> npx playwright test 04-panier --project=chromium
Running 4 tests using 3 workers
  4 passed (5.1s)
```
@@ Mesurons avec les quatre tests du panier.
@@[1-3] Avec un seul worker, un peu plus de sept secondes et demie.
@@[5-7] Avec trois workers, environ cinq secondes. Pourquoi pas trois fois moins ? Parce qu'il y a des coûts fixes : démarrer les navigateurs et le site. Sur une grande suite, le gain est plus net. Retiens surtout qu'on mesure avant et après. Une impression ne suffit pas.

=== points | Trois réglages du parallélisme
- workers : combien d'ouvriers au maximum
- fullyParallel : même les tests d'un même fichier
- mode serial : l'un après l'autre, en exception
@@ Trois réglages commandent ce comportement.
@@ Workers fixe le nombre d'ouvriers. Tu peux aussi le donner dans la commande, avec tiret tiret workers.
@@ Sans fully parallel, seuls les fichiers tournent en même temps, et les tests d'un même fichier se suivent. Avec ce réglage, tous les tests peuvent être mélangés.
@@ Le mode serial force un ordre. Si le premier échoue, les suivants sont ignorés. On le réserve aux cas rares, car il cache souvent des tests qui dépendent les uns des autres. Et une longue chaîne de tests casse au premier maillon.

=== code | Trois tests qui se gênent
```typescript
// VOLONTAIREMENT FRAGILE : tous utilisent le même compte
for (const produit of ['Clavier', 'Souris', 'Écran']) {
  test(`une seule commande : ${produit}`, async ({ page }) => {
    // ... connexion avec le compte client
    const r = await page.request.post('/api/commandes',
      { data: { produit, quantite: 1 } });
    const { id } = await r.json();

    await page.goto('/commandes');
    const lignes = page.locator('tbody').getByRole('row');
    await expect(lignes).toHaveCount(1);

    await page.request.delete(`/api/commandes/${id}`);
  });
}
```
@@ Voici trois tests fragiles, écrits exprès pour la démonstration. Au premier regard, ils semblent corrects.
@@[5-7] Chacun crée une commande avec le même compte client.
@@[9-11] Puis il ouvre la liste, et il affirme : il y a exactement une ligne.
@@[13] Et il nettoie derrière lui. Où est le problème ? Il est dans cette phrase : exactement une ligne. Le test suppose qu'il est seul au monde.

=== terminal | Vert tout seul, rouge ensemble
```console
PS> npx playwright test -c playwright.debogage.config.ts 07-donnee
    --workers=1
  3 passed (2.3s)

PS> npx playwright test -c playwright.debogage.config.ts 07-donnee
    --workers=3
  x  1 [chromium] › ... › une seule commande : Clavier (2.7s)
  x  2 [chromium] › ... › une seule commande : Souris (2.8s)
  x  3 [chromium] › ... › une seule commande : Écran (2.9s)

  Expected: 1
  Received: 3
```
@@[1-3] Avec un seul worker, tout est vert. Chaque test crée sa commande, la vérifie, la supprime, et laisse la place au suivant.
@@[5-9] Avec trois workers, tout est rouge. Le code n'a pourtant pas changé d'une lettre.
@@[11-12] La cause est écrite ici. Attendu : une ligne. Reçu : trois. Les trois commandes existaient en même temps, dans le même compte. Selon l'instant, on peut aussi en lire deux. Quand un échec disparaît avec un seul worker, cherche toujours une donnée partagée.

=== comparaison | Deux façons de réparer
## Chercher sa propre donnée
- Retrouver la commande par son numéro
- Accepter que d'autres existent
- Marche avec un compte partagé
## Avoir son propre espace
- Un compte par worker
- Le total reste prévisible
- Demande plus de préparation
@@[g] La première solution est la plus simple. Au lieu de compter toutes les lignes, le test cherche la sienne, par son numéro. Les commandes des autres ne le gênent plus. C'est ce que fait notre fixture du module cinq.
@@[d] La seconde donne un compte différent à chaque worker, grâce à son numéro. Elle est nécessaire si le test vérifie un total ou change un réglage du compte. Dans les deux cas, on garde le parallélisme. Passer toute la suite à un seul worker, ce serait soigner la fièvre en cassant le thermomètre.

=== code | Donner un compte à chaque worker
```typescript
export const test = base.extend<{}, { compte: { email: string } }>({
  compte: [async ({}, use, workerInfo) => {
    const n = workerInfo.parallelIndex;       // 0, 1, 2...
    await use({ email: `client-${n}@example.com` });
  }, { scope: 'worker' }],
});
```
@@ Voici à quoi ressemble la seconde solution. C'est un exemple, car notre boutique n'a qu'un seul compte client.
@@[1-2] On crée une fixture nommée compte.
@@[3] Parallel index est le numéro du worker : zéro, un, deux, et ainsi de suite. Deux workers actifs n'ont jamais le même.
@@[4-5] On construit l'adresse du compte avec ce numéro. Et le mot worker, à la fin, indique que la fixture est créée une seule fois par ouvrier. Il faut bien sûr que ces comptes existent dans l'environnement de test.

=== terminal | Vérifier l'indépendance des tests
```console
PS> npx playwright test --project=chromium --shuffle --reporter=dot

Running 36 tests using 3 workers, shuffle seed 331755303
····································
  36 passed (11.5s)
```
@@ Comment savoir si tes tests dépendent de leur ordre ? Mélange-les.
@@[1] L'option shuffle, présente depuis la version un point soixante-quatre, les lance dans un ordre aléatoire.
@@[3] Playwright affiche un nombre, appelé graine. En anglais, seed. Garde-le si un test échoue : il permet de rejouer exactement le même ordre.
@@[5] Nos trente-six tests passent. Ce n'est pas une preuve absolue, mais c'est un bon signe. Lance cette commande de temps en temps, par exemple une fois par semaine.

=== definition | Le test instable
Test instable (flaky)
Test qui passe parfois et échoue parfois, sans changement du code ni de l'application.
Exemple : 11 réussites et 9 échecs sur 20 exécutions identiques.
@@ Parlons maintenant du vrai ennemi : le test instable. On dit souvent flaky, en anglais.
@@ Il est plus dangereux qu'un test rouge. Un test rouge, on le répare. Un test instable, on le relance, puis on l'ignore. Et le jour où il signale un vrai défaut, personne ne le regarde. C'est l'alarme de voiture qui sonne tous les soirs dans la rue.

=== terminal | Mesurer l'instabilité
```console
PS> npx playwright test -c playwright.debogage.config.ts 05-instable
    --repeat-each=20 --reporter=dot

Running 20 tests using 3 workers
··F··F···F·F·FF·FFF·

    Expected: 4
    Received: 0

    > 7 |   expect(await page.getByTestId('produit').count()).toBe(4);
```
@@ Pour étudier un test instable, on le répète. Ici, vingt fois le même test, avec l'option repeat each.
@@[5] Un point est une réussite, un F est un échec. Onze réussites, neuf échecs. On dirait un tirage au sort.
@@[7-10] Le message donne la cause. On attendait quatre produits, on en a lu zéro. Le test faisait une pause de trois cent cinquante-cinq millisecondes, puis il comptait une seule fois. Parfois la liste était arrivée, parfois non. Tu reconnais les deux erreurs du module quatre : une pause fixe, et une lecture unique.

=== terminal | Les relances cachent le problème
```console
PS> npx playwright test -c playwright.debogage.config.ts 05-instable
    --repeat-each=10 --retries=2 --reporter=dot

Running 10 tests using 3 workers
·××±××·±±·××±××±±××±

  7 flaky
  3 passed
```
@@ Beaucoup d'équipes répondent par une relance automatique. Regardons ce que cela donne.
@@[1-2] On autorise deux nouvelles tentatives par test.
@@[5] La croix est un échec qui sera retenté. Le signe plus ou moins est une réussite après un échec.
@@[7-8] Bilan : trois réussites du premier coup, et sept tests instables. La commande se termine pourtant sans erreur. La CI serait verte. Playwright a l'honnêteté de compter les instables à part. À toi de lire cette ligne.

=== schema | La vie d'un test avec relance
```mermaid
stateDiagram-v2
  [*] --> Essai
  Essai --> Passed : réussit
  Essai --> Relance : échoue
  Relance --> Flaky : réussit
  Relance --> Failed : échoue encore
```
@@ Ce schéma résume les trois résultats possibles. Un test qui réussit du premier coup est passé, tout simplement.
@@ S'il échoue, Playwright arrête le worker, en démarre un neuf, et recommence.
@@ S'il réussit alors, il est instable, flaky. S'il échoue encore, il est en échec. La relance a donc un vrai usage : ne pas bloquer toute une équipe pour un incident de réseau. Mais c'est un pansement. Il existe même un réglage, fail on flaky tests, qui refuse les instables. Garde-le pour le jour où l'équipe est prête.

=== code | La vraie correction
```typescript
// Avant : un pari sur la durée
await page.waitForTimeout(355);
expect(await page.getByTestId('produit').count()).toBe(4);

// Après : l'assertion attend juste ce qu'il faut
await expect(page.getByTestId('produit')).toHaveCount(4);

// Vérifié : 20 passed (13.7s) avec --repeat-each=20
```
@@ Réparons la cause. La correction tient en une ligne.
@@[1-3] Avant, on pariait que la liste arriverait en moins d'une demi-seconde.
@@[5-6] Après, on demande quatre produits, et l'assertion réessaie jusqu'à les voir.
@@[8] Puis on prouve la correction, avec la même mesure : vingt réussites sur vingt. Toujours la même méthode : mesurer, comprendre, corriger, mesurer à nouveau.

=== points | Si tu ne peux pas réparer tout de suite
- Sortir le test du chemin bloquant
- Donner un responsable
- Fixer une date limite
- Noter le risque non couvert
@@ Parfois, la cause est longue à trouver, et l'équipe doit livrer. On peut alors mettre le test en quarantaine, mais avec des règles.
@@ On lui donne une étiquette, pour qu'il continue à tourner sans bloquer.
@@ Une personne est responsable, pas toute l'équipe. Quand tout le monde est responsable, personne ne l'est.
@@ On fixe une date. Sans date, la quarantaine devient une suppression silencieuse.
@@ Et on écrit ce qui n'est plus vérifié, pour décider de livrer en connaissance de cause.

=== tableau | Causes fréquentes et corrections
| Signe | Cause probable | Correction |
|---|---|---|
| Échoue même tout seul | Pause ou lecture unique | await expect |
| Échoue en groupe seulement | Donnée partagée | Une donnée par test |
| Échoue avec shuffle | Dépend de l'ordre | Test autonome |
| Échoue la nuit | Date ou heure | Fixer l'horloge |
| Échoue certains jours | Service extérieur | Simuler ce service |
@@ Garde ce tableau près de toi. Il associe un symptôme à une cause probable.
@@[1] S'il échoue même seul, regarde les attentes.
@@[2-3] S'il échoue seulement en groupe, cherche une donnée partagée. S'il échoue quand on mélange, il dépend d'un autre test.
@@[4] S'il échoue la nuit ou en fin de mois, soupçonne la date. Playwright sait fixer l'horloge de la page, avec page point clock.
@@[5] Et si un service extérieur est en cause, simule-le. Une dernière possibilité, à ne jamais oublier : l'instabilité vient parfois d'un vrai défaut de l'application.

=== schema | Répartir sur plusieurs machines
```mermaid
flowchart LR
  T["36 tests"] --> A["Machine 1 : 12"]
  T --> B["Machine 2 : 12"]
  T --> C["Machine 3 : 12"]
  A --> R["Rapport unique"]
  B --> R
  C --> R
```
@@[T] Quand une seule machine ne suffit plus, on partage la suite. En anglais, on parle de shard, un morceau.
@@[A,B,C] L'option shard un sur trois lance le premier tiers, et ainsi de suite. Nous l'avons fait : douze tests dans chaque part.
@@[R] À la fin, on réunit les résultats dans un seul rapport. Nous le ferons dans le module douze. Mais respecte cet ordre : d'abord des tests indépendants, ensuite des machines. Ajouter des machines à une suite fragile, c'est surtout ajouter des échecs.

=== exercice | À toi : combien de machines ?
- 36 minutes de tests au total
- 3 minutes d'installation sur chaque machine
- 1 minute pour réunir les rapports
- Objectif : moins de 13 minutes
@@ Un petit calcul de responsable QA, avec des nombres inventés. Trente-six minutes de tests, trois minutes d'installation par machine, une minute de fusion. On veut un résultat en moins de treize minutes.
@@ Combien de machines faut-il, si le partage est parfait ? Mets la vidéo en pause.

=== tableau | Correction
| Machines | Calcul | Durée |
|---|---|---|
| 3 | 3 + 12 + 1 | 16 min |
| 4 | 3 + 9 + 1 | 13 min |
| 5 | 3 + 7,2 + 1 | 11,2 min |
@@[1] Avec trois machines, chacune prend douze minutes de tests. Total : seize minutes. Trop long.
@@[2] Avec quatre, on arrive à treize minutes pile. L'objectif demande moins de treize, donc ce n'est pas suffisant.
@@[3] Il en faut cinq. Mais remarque que la cinquième machine ne fait gagner que deux minutes. L'installation se répète partout. À un certain point, il vaut mieux raccourcir les tests que payer des machines.

=== quiz | Un vert à surveiller
La CI affiche « 7 flaky, 93 passed » et tout est vert. Que fais-tu ?
A. Rien, c'est vert
B. J'augmente le nombre de relances
C. Je cherche la cause des 7 tests instables
Réponse : C
@@ La CI affiche sept tests instables et quatre-vingt-treize réussites. Le voyant est vert. Est-ce que tu ne fais rien, est-ce que tu augmentes les relances, ou est-ce que tu cherches la cause des sept tests ?
@@ Pense à l'alarme de voiture.
@@ La réponse est la C. Sept tests sur cent ne disent plus rien de fiable. Avec la A, on s'habitue, et le nombre grandit. Avec la B, on cache encore mieux le problème, et la suite devient plus lente.

=== points | À retenir
- Paralléliser révèle les données partagées
- Une relance mesure l'instabilité, elle ne la soigne pas
- Mesurer avant, corriger la cause, mesurer après
@@ Pour conclure.
@@ Le parallélisme ne casse pas les tests, il montre ceux qui étaient déjà fragiles.
@@ Une relance évite un blocage, mais la liste des instables doit être traitée.
@@ Et répète un test vingt fois avant et après ta correction. Pour trouver la cause d'un échec, il existe un outil extraordinaire, la trace. C'est le sujet du prochain module.
