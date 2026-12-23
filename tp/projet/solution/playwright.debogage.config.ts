import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Mêmes réglages que le projet, mais pour les tests volontairement cassés du dossier « debogage ».
export default defineConfig({
  ...base,                                                  // recopier toute la configuration
  testDir: './debogage',                                    // changer de dossier
  use: { ...base.use, actionTimeout: 5_000, trace: 'on' },  // attendre 5 s au plus, tout enregistrer
  projects: base.projects?.filter((p) => p.name === 'chromium'),
});
