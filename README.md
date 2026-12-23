# Playwright avec TypeScript

**Auteur : Idriss Kriouile, Tech Lead Automation et QA.**

Un cours vidéo en français simple pour apprendre à tester un site web avec Playwright, de l'installation jusqu'à l'intégration continue. Il dure environ deux heures et contient 12 modules, un support de cours et 4 travaux pratiques.


[![Couverture du cours](support/couverture.jpg)](https://salistar.com/formation/playwright)

- **Suivre le cours en ligne** : https://salistar.com/formation/playwright
- **Support écrit** : [PDF, 20 pages](support/cours-playwright.pdf)
- **Travaux pratiques et corrigés** : [archive ZIP](support/tp-playwright.zip) ou dossier [tp](tp)
- **Vidéos** : 12 modules, 2 h 02 au total, dans la [publication « videos »](../../releases/tag/videos), sous-titres dans [sous-titres](sous-titres)

## Pour qui ?

Pour les débutants en automatisation, les testeurs manuels qui veulent coder, et les développeurs qui veulent des tests fiables. Il faut savoir ouvrir un terminal et lire un peu de code.

## Programme

| N° | Module | Ce que tu sais faire après |
|---|---|---|
| 1 | Comprendre Playwright | Dire ce que l'outil fait, et ce qu'il ne fait pas |
| 2 | Installer et premier test | Obtenir un test vert dans trois navigateurs |
| 3 | Locators | Trouver un élément sans dépendre de la mise en page |
| 4 | Actions et assertions | Agir et vérifier sans pause fixe |
| 5 | Fixtures et Page Object | Organiser une suite qui grandit |
| 6 | Configuration et projets | Régler navigateurs et environnements |
| 7 | Connexion et rôles | Réutiliser une session et vérifier les droits |
| 8 | API et réseau | Tester sans navigateur et simuler une panne |
| 9 | Visuel et accessibilité | Détecter un changement d'apparence, tester au clavier |
| 10 | Parallélisme et relances | Accélérer et réparer un test instable |
| 11 | Débogage avec la trace | Expliquer un échec avec méthode |
| 12 | Intégration continue | Faire tourner la suite pour l'équipe |

## Comment suivre le cours

1. Regarde un module, et mets en pause à chaque exercice.
2. Relis le chapitre qui porte le même numéro dans `cours.md`.
3. Fais le TP quand ses modules sont terminés.
4. Essaie seul avant de lire les solutions.

## Travaux pratiques

| TP | Modules | Sujet |
|---|---|---|
| [TP 1](tp/tp-1-installer-et-premiers-tests.md) | 1 à 4 | Installer, tester la connexion, la recherche et le panier |
| [TP 2](tp/tp-2-api-reseau-et-page-object.md) | 5, 6, 8 | API, panne simulée, données multiples, Page Object |
| [TP 3](tp/tp-3-roles-donnees-et-debogage.md) | 7, 10, 11 | Deux rôles, données indépendantes, enquêtes avec la trace |
| [TP 4](tp/tp-4-visuel-parts-et-ci.md) | 9, 10, 12 | Capture comparée, clavier, répartition, fichier de CI |

Chaque commande est expliquée avant et après.

## Démarrer vite

Il faut Node.js 22, 24 ou 26.

```bash
cd tp/projet/depart
npm ci
npx playwright install
npx playwright test
```

Résultat attendu : `3 passed`, un test dans trois navigateurs. Sous Windows, si PowerShell bloque ces commandes, utilise `npm.cmd` et `npx.cmd`.

Pour voir le résultat final, fais la même chose dans `tp/projet/solution`. Les tests visuels ont des images de référence créées sous Windows : sur un autre système, le premier passage de ces tests échoue et crée les images manquantes.

## Structure

```text
modules/        les 12 modules, texte et diapositives
captures/       les images utilisées dans les modules
tp/             les 4 travaux pratiques
tp/projet/      le projet de départ et la solution
cours.md        le support de cours, avec exercices corrigés
lexique.txt     la prononciation des mots anglais pour la voix
infos.json      le titre, le niveau et le programme
```

## Ce qui a été vérifié

- Les tests de la solution passent sous Windows avec Playwright 1.66.1 : 126 exécutions.
- Les fichiers du dossier `debogage/` contiennent des tests cassés exprès. Ils ne font pas partie de la suite normale.
- Le fichier GitHub Actions n'a pas été exécuté en ligne, et l'exemple GitLab non plus.
- L'exemple avec axe demande un paquet supplémentaire, et n'a pas été exécuté.

Les comptes et mots de passe de la boutique sont des valeurs de démonstration, valables uniquement sur ce site local.

## Crédits

Cours conçu par Idriss Kriouile, Ingénieur QA Senior, Test Automation et Qualité en CI/CD, aujourd'hui Tech Lead Automation & QA chez ALTEN. Textes préparés avec l'aide d'outils d'IA. Narration en voix de synthèse Kokoro, entraînée sur la voix française SIWIS (CC BY 4.0). Sous-titres synchronisés avec Whisper.
