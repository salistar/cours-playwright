# 11. Déboguer avec la trace
> Comprendre n'importe quel échec avec méthode, en lisant le message puis la trace, au lieu de deviner.

=== titre | Déboguer avec la trace
Module 11 : enquêter au lieu de deviner
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Un test est rouge. Que fais-tu en premier ? Beaucoup de gens relancent, puis changent une ligne au hasard, puis relancent encore. C'est long, et on finit par casser autre chose.
@@ Dans ce module, on travaille comme un enquêteur. On lit les indices dans le bon ordre, on ouvre l'enregistrement du test, et on décide qui a tort : le test, ou l'application.

=== schema | La méthode en cinq étapes
```mermaid
flowchart LR
  A["Lire le message"] --> B["Ouvrir la trace"]
  B --> C["Trouver l'écart"]
  C --> D{"Qui a tort ?"}
  D -->|le test| E["Corriger le test"]
  D -->|l'application| F["Déclarer le défaut"]
```
@@[A] D'abord, on lit le message d'erreur, en entier. Il suffit une fois sur deux.
@@[B] Si ce n'est pas clair, on ouvre la trace, l'enregistrement complet du test.
@@[C] On cherche le premier moment où la réalité s'éloigne de ce qu'on attendait. Pas le dernier, le premier.
@@[D,E,F] Puis on répond à une question : qui a tort ? Si c'est le test, on le corrige. Si c'est l'application, on ne touche surtout pas au test. On déclare un défaut, avec la preuve.

=== terminal | Un vrai échec, ligne par ligne
```console
  x  1 [chromium] › debogage\01-total-faux.spec.ts:4:1
         › total de deux claviers (6.2s)

  Error: expect(locator).toHaveText(expected) failed

  Locator:  getByTestId('total')
  Expected: "49,90 €"
  Received: "99,80 €"
  Timeout:  5000ms

    > 10 |  await expect(page.getByTestId('total'))
                  .toHaveText('49,90 €');
```
@@ Commençons par un message réel. Ce test met deux claviers dans le panier, puis vérifie le total.
@@[1-2] La première ligne dit où : le navigateur, le fichier, la ligne et le titre.
@@[4-6] Ensuite, quoi : la vérification du texte a échoué, sur l'élément total.
@@[7-8] Voici le cœur. Expected, ce que le test attend : quarante-neuf quatre-vingt-dix. Received, ce que la page affiche : quatre-vingt-dix-neuf quatre-vingts.
@@[9] La vérification a insisté cinq secondes. Ce n'est donc pas un simple retard.
@@[11-12] Et enfin, la ligne exacte dans le code. Avant d'aller plus loin, réfléchis : à ton avis, qui a tort ?

=== points | Qui a tort ? Revenir à la règle
- Un clavier coûte 49,90 €
- Deux claviers coûtent 99,80 €
- La page affiche 99,80 €
- Le test attendait le prix d'un seul clavier
@@ Pour trancher, on ne regarde ni le test, ni la page. On revient à la règle du produit.
@@ Le prix d'un clavier est affiché dans le catalogue.
@@ Deux fois ce prix, cela fait quatre-vingt-dix-neuf euros quatre-vingts. C'est un calcul que je fais moi-même.
@@ La page donne ce montant. Elle a donc raison.
@@ C'est le test qui est faux. Attention au réflexe dangereux : copier la valeur reçue dans le test pour qu'il passe. Ici, cela donnerait le bon résultat, mais par chance. Si la page avait été fausse, tu aurais transformé un défaut en vérité officielle.

=== tableau | Traduire les messages courants
| Message | Traduction | Premier geste |
|---|---|---|
| Expected / Received | La page dit autre chose | Relire la règle |
| waiting for getByRole | Élément introuvable | Vérifier le nom |
| strict mode violation | Plusieurs éléments | Préciser le locator |
| element is not enabled | Bouton désactivé | Voir l'état de la page |
| intercepts pointer events | Un élément le recouvre | Chercher la bannière |
| Test timeout of 30000ms | Le test entier est trop long | Chercher l'étape lente |
@@ Presque tous les échecs entrent dans l'une de ces six familles. Avec un peu d'habitude, tu les reconnaîtras d'un coup d'œil.
@@[1] Une valeur différente : on relit la règle.
@@[2] Waiting for, sans rien trouver : le nom est faux, ou la page n'est pas la bonne.
@@[3] Plusieurs éléments : on précise.
@@[4-5] Désactivé, ou recouvert par autre chose, comme une bannière de cookies. L'utilisateur est peut-être bloqué lui aussi.
@@[6] Et si tout le test a dépassé trente secondes, une étape prend trop de temps. La trace dira laquelle.

=== terminal | Deuxième cas : l'élément introuvable
```console
  TimeoutError: locator.click: Timeout 5000ms exceeded.
  Call log:
    - waiting for getByRole('button', { name: 'Ajouter le clavier' })

    > 6 |   await page.getByRole('button',
              { name: 'Ajouter le clavier' }).click();
```
@@ Un deuxième échec réel. Le délai est dépassé pendant un clic.
@@[3] Le journal s'arrête à waiting for. Il n'y a rien après. Playwright n'a donc jamais trouvé ce bouton. Compare avec le casque du module quatre : là, l'élément était trouvé, mais désactivé.
@@[5-6] Dans la boutique, le bouton s'appelle Ajouter Clavier, sans le mot le. Beaucoup de personnes augmentent le délai dans ce cas. Cela ne sert à rien. Attendre une minute ne fera pas apparaître un bouton qui n'existe pas.

=== definition | La trace
Trace
Archive qui enregistre tout le déroulement d'un test : actions, page avant et après, réseau, console et code.
Exemple : npx playwright show-trace chemin\trace.zip l'ouvre dans une visionneuse.
@@ Quand le message ne suffit pas, ouvre la trace. Pense à la boîte noire d'un avion. Tout est enregistré, et on peut rejouer le vol après l'accident.
@@ C'est plus riche qu'une vidéo. Dans une vidéo, tu vois des images. Dans la trace, tu peux inspecter la page à chaque instant, lire les échanges avec le serveur, et voir la ligne de code en cause. Et le plus beau, c'est que tu peux l'ouvrir sur ton ordinateur, même si l'échec a eu lieu sur un serveur, la nuit.

=== tableau | Quand enregistrer une trace ?
| Réglage de trace | Ce qui est gardé |
|---|---|
| on | Tous les tests |
| retain-on-failure | Seulement les échecs |
| on-first-retry | La première relance |
| off | Rien |
@@ La configuration décide de ce qui est gardé.
@@[1] On garde tout. C'est lourd. À réserver à une séance de recherche.
@@[2] On garde seulement les échecs. C'est le choix de notre projet, et un très bon point de départ.
@@[3] On enregistre seulement pendant la première relance. C'est économique, mais le premier échec n'a pas de trace. Pour un test instable, tu risques d'enregistrer la fois où tout va bien.
@@[4] Et rien du tout. Dans ce cas, prépare-toi à deviner.

=== image | La visionneuse de traces
captures/web-trace.png
La trace du test « total de deux claviers »
@@ Voici la vraie trace de notre premier échec. L'écran est chargé, mais il se lit très bien zone par zone.
@@[0,17,22,48] À gauche, la liste des actions, dans l'ordre. Ouvrir les produits, cliquer, cliquer, ouvrir le panier, vérifier.
@@[0,56,22,7] L'action en échec est en rouge. Elle a duré cinq secondes, le temps que la vérification renonce.
@@[0,4,100,12] En haut, la frise du temps, avec des petites images. En passant dessus, tu vois la page changer.
@@[38,21,46,46] Au centre, la page à cet instant. Ce n'est pas une photo, c'est une vraie copie de la page, que tu peux inspecter. Le total est surligné : quatre-vingt-dix-neuf quatre-vingts.
@@[0,66,100,34] En bas, les détails : les erreurs, la console, le réseau, le code.

=== points | Lire une trace dans le bon ordre
- L'erreur : attendu et reçu
- La dernière action réussie, avant et après
- Le réseau à cet instant
- La console de la page
- Un essai réussi, pour comparer
@@ Face à tant d'informations, il faut un ordre. Voici le mien pour ce cours.
@@ D'abord l'erreur, pour savoir ce que l'on cherche.
@@ Ensuite, la dernière action qui a réussi. Compare la page avant et après. Le clic a-t-il vraiment produit quelque chose ?
@@ Puis le réseau. La demande est-elle partie ? Le serveur a-t-il répondu, et avec quel code ?
@@ Puis la console. Une erreur dans le code de la page peut bloquer tout le reste.
@@ Et si le test passe parfois, ouvre aussi la trace d'un essai réussi. La différence entre les deux te donnera souvent la réponse.

=== schema | Ce que chaque onglet t'apprend
```mermaid
flowchart TD
  Q{"Que cherches-tu ?"} --> A["Le clic a-t-il agi ?"]
  Q --> B["Le serveur a-t-il répondu ?"]
  Q --> C["La page a-t-elle planté ?"]
  Q --> D["Quelle ligne de code ?"]
  A --> A2["Before et After"]
  B --> B2["Network"]
  C --> C2["Console"]
  D --> D2["Source"]
```
@@ Associe chaque question à un onglet, et tu iras droit au but.
@@[A,A2] Le clic a-t-il agi ? Compare Before et After, avant et après.
@@[B,B2] Le serveur a-t-il répondu ? Ouvre Network, le réseau.
@@[C,C2] La page a-t-elle planté ? Regarde la console.
@@[D,D2] Quelle ligne a lancé cette action ? L'onglet Source te la montre.

=== image | Le rapport HTML d'un échec
captures/web-detail-rouge.png
Le détail d'un test échoué dans le rapport
@@ Tu n'es pas obligé de chercher le fichier de trace dans les dossiers. Le rapport HTML te donne tout au même endroit.
@@[6,44,28,6] Tu retrouves la valeur attendue et la valeur reçue, en couleur.
@@[6,67,64,12] En dessous, le code, avec la ligne en cause.
@@[78,14,19,5] Et en haut à droite, le lien View Trace ouvre la visionneuse. Quand tu demandes de l'aide à un collègue, envoie-lui ce rapport, plutôt qu'une phrase comme : ça ne marche pas.

=== image | Le mode interactif, pendant l'écriture
captures/web-ui.png
Le mode UI de Playwright
@@ La trace sert après l'échec. Pendant que tu écris un test, il y a encore mieux : le mode interactif. On l'ouvre avec l'option tiret tiret u i.
@@[0,12,22,52] À gauche, tous tes tests. Un clic sur le triangle, et le test se lance.
@@[22,14,21,51] Au milieu, les étapes, comme dans une trace.
@@[43,16,57,50] Puis la page à l'étape choisie. Le point rouge montre l'endroit exact du clic.
@@[22,67,78,31] En bas, le code. La petite icône en forme d'œil relance le test à chaque enregistrement du fichier. Tu corriges, tu enregistres, tu vois le résultat. C'est la façon la plus agréable de travailler.

=== tableau | Le bon outil au bon moment
| Moment | Outil | Commande |
|---|---|---|
| J'écris un test | Mode interactif | --ui |
| Je veux avancer pas à pas | Inspecteur | --debug |
| Je découvre une page | Codegen | codegen |
| Échec dans la CI | Trace | show-trace |
| Échec instable | Répétition | --repeat-each=20 |
@@ Tu as maintenant cinq outils. Le secret est de choisir selon le moment.
@@[1-2] Pendant l'écriture, le mode interactif. Pour comprendre une action précise, l'inspecteur, avec l'option debug. Il s'arrête avant chaque action et attend ton clic.
@@[3] Pour découvrir une page inconnue, codegen écrit un brouillon pendant que tu cliques.
@@[4] Pour un échec sur le serveur, la trace.
@@[5] Et pour un test instable, la répétition, que nous avons utilisée dans le module dix.

=== points | Attention aux données dans une trace
- Elle contient les textes saisis, mots de passe compris
- Elle contient les réponses du serveur
- Comptes et données d'essai seulement
- Durée de conservation courte dans la CI
@@ Une boîte noire enregistre tout. C'est sa force, et c'est aussi un risque.
@@ Les textes tapés dans les champs sont dedans, y compris les mots de passe.
@@ Les réponses du serveur aussi, avec des noms, des adresses, ou des jetons de session.
@@ La meilleure protection est en amont : n'utilise que des comptes d'essai et des données inventées.
@@ Et dans la CI, garde les traces quelques jours, pas un an. Ne publie jamais une trace d'une vraie application sur un forum, même pour demander de l'aide.

=== exercice | À toi : mène l'enquête
- Le test clique sur « Valider », puis attend « Merci »
- Erreur : waiting for getByText('Merci')
- Network : POST /api/commandes, réponse 422
- Le test a envoyé une quantité de 0
@@ Voici une enquête d'entraînement. Un test valide une commande, puis attend le mot Merci, qui ne vient jamais. Dans la trace, le clic a bien eu lieu. L'onglet Network montre une réponse quatre cent vingt-deux. Et la demande contient une quantité de zéro.
@@ Qui a tort ? Et que regardes-tu encore, avant de conclure ? Mets la vidéo en pause.

=== points | Correction
- Le serveur refuse une quantité de 0 : règle respectée
- Le test envoie une mauvaise donnée : il a tort
- L'écran affiche-t-il un message clair ?
- Sinon, c'est un second défaut, dans l'application
@@ Reprenons les indices.
@@ La quantité doit être comprise entre un et dix. Le serveur a donc raison de refuser zéro.
@@ Le test a préparé une mauvaise donnée. On corrige le test.
@@ Mais l'enquête n'est pas finie. Regarde la page après le clic. Le client voit-il pourquoi sa commande est refusée ?
@@ Si l'écran reste muet, c'est un vrai défaut, et tu viens de le trouver grâce à un test mal écrit. Un bon testeur ne s'arrête pas à la première explication.

=== quiz | Received: "0 produit"
Le test attendait 4 produits, il en lit 0. Par quoi commences-tu ?
A. Remplacer 4 par 0 dans le test
B. Ajouter une pause de 5 secondes
C. Regarder dans la trace si la liste est arrivée
Réponse : C
@@ Un test attendait quatre produits, et il en lit zéro. Est-ce que tu remplaces quatre par zéro, est-ce que tu ajoutes une pause de cinq secondes, ou est-ce que tu regardes dans la trace si la liste est arrivée ?
@@ Souviens-toi de la méthode : comprendre d'abord.
@@ La réponse est la C. L'onglet réseau dira si la demande est partie, et quand la réponse est arrivée. La A transforme peut-être une panne en vérité. La B cache peut-être un retard, et ralentit toute la suite.

=== points | À retenir
- Lire tout le message, puis ouvrir la trace
- Chercher le premier écart, pas le dernier
- Décider avec la règle du produit
@@ Résumons ta nouvelle méthode.
@@ Le message d'abord, la trace ensuite. Pas de modification au hasard.
@@ On remonte jusqu'au premier moment où quelque chose diffère.
@@ Et c'est la règle du produit qui dit si le test ou l'application a tort. Il nous reste une dernière étape : faire tourner tout cela sans nous, à chaque changement de code. Rendez-vous dans le dernier module, avec l'intégration continue.
