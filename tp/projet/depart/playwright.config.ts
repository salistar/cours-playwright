import { defineConfig, devices } from '@playwright/test';

// Le port du site : 4300 par défaut, ou la variable d'environnement PORT.
const PORT = process.env.PORT ?? '4300';
const adresse = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',                       // où chercher les fichiers *.spec.ts
  fullyParallel: true,                      // les tests d'un même fichier peuvent tourner ensemble
  forbidOnly: !!process.env.CI,             // refuse un test.only oublié sur le serveur
  retries: process.env.CI ? 2 : 0,          // nouvelles tentatives seulement sur le serveur
  workers: process.env.CI ? 1 : 3,          // nombre de tests lancés en même temps
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: adresse,                       // goto('/panier') devient http://localhost:4300/panier
    locale: 'fr-FR',
    screenshot: 'only-on-failure',          // une image si le test échoue
    trace: 'retain-on-failure',             // l'enregistrement complet si le test échoue
    video: 'retain-on-failure',             // la vidéo si le test échoue
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {                              // Playwright démarre le site, puis l'arrête
    command: 'node site/server.mjs',
    url: adresse,
    reuseExistingServer: !process.env.CI,
  },
});
