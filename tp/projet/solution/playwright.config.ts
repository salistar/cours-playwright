import { defineConfig, devices } from '@playwright/test';

// Le port du site : 4300 par défaut, ou la variable d'environnement PORT.
const PORT = process.env.PORT ?? '4300';
const adresse = `http://localhost:${PORT}`;

// Ces dossiers ont leur propre projet, plus bas.
const aPart = /(espace|visuel)\//;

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
    { name: 'chromium', testIgnore: aPart, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: aPart, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: aPart, use: { ...devices['Desktop Safari'] } },
    // La connexion se fait une fois, puis les tests de l'espace client en profitent.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'espace',
      testMatch: /espace\/.*\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/client.json' },
    },
    { name: 'visuel', testMatch: /visuel\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {                              // Playwright démarre le site, puis l'arrête
    command: 'node site/server.mjs',
    url: adresse,
    reuseExistingServer: !process.env.CI,
  },
});
