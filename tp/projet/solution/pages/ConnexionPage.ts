import type { Locator, Page } from '@playwright/test';

// Tout ce qu'il faut savoir de la page de connexion est ici, et nulle part ailleurs.
export class ConnexionPage {
  readonly email: Locator;
  readonly motDePasse: Locator;
  readonly bouton: Locator;
  readonly erreur: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('E-mail');
    this.motDePasse = page.getByLabel('Mot de passe');
    this.bouton = page.getByRole('button', { name: 'Se connecter' });
    this.erreur = page.getByRole('alert');
  }

  async ouvrir() {
    await this.page.goto('/');
  }

  // Une action du point de vue de l'utilisateur, pas une suite de clics
  async seConnecter(email: string, motDePasse: string) {
    await this.email.fill(email);
    await this.motDePasse.fill(motDePasse);
    await this.bouton.click();
  }
}
