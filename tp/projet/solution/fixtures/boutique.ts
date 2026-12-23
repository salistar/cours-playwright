import { test as base } from '@playwright/test';
import { ConnexionPage } from '../pages/ConnexionPage';
import { ProduitsPage } from '../pages/ProduitsPage';
import { PanierPage } from '../pages/PanierPage';

type Boutique = {
  connexion: ConnexionPage;
  produits: ProduitsPage;
  panier: PanierPage;
};

// On étend le « test » de Playwright : il sait maintenant préparer nos trois pages.
export const test = base.extend<Boutique>({
  connexion: async ({ page }, use) => {
    await use(new ConnexionPage(page));   // « use » donne l'objet au test
  },
  produits: async ({ page }, use) => {
    await use(new ProduitsPage(page));
  },
  panier: async ({ page }, use) => {
    await use(new PanierPage(page));
  },
});

export { expect } from '@playwright/test';
