import type { Locator, Page } from '@playwright/test';

export class ProduitsPage {
  readonly titre: Locator;
  readonly recherche: Locator;
  readonly produits: Locator;
  readonly compteur: Locator;

  constructor(readonly page: Page) {
    this.titre = page.getByRole('heading', { name: 'Produits' });
    this.recherche = page.getByLabel('Rechercher');
    this.produits = page.getByTestId('produit');
    this.compteur = page.getByTestId('compteur');
  }

  async ouvrir() {
    await this.page.goto('/produits');
  }

  // Le paramètre « fois » vaut 1 si on ne le donne pas
  async ajouter(nom: string, fois = 1) {
    for (let i = 0; i < fois; i++) {
      await this.page.getByRole('button', { name: `Ajouter ${nom}` }).click();
    }
  }
}
