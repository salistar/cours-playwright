import type { Locator, Page } from '@playwright/test';

export class PanierPage {
  readonly lignes: Locator;
  readonly total: Locator;
  readonly messageVide: Locator;

  constructor(readonly page: Page) {
    this.lignes = page.getByTestId('ligne');
    this.total = page.getByTestId('total');
    this.messageVide = page.getByText('Votre panier est vide.');
  }

  async ouvrir() {
    await this.page.goto('/panier');
  }

  async vider() {
    await this.page.getByRole('button', { name: 'Vider le panier' }).click();
  }
}
