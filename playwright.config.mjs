// SPDX-License-Identifier: AGPL-3.0-or-later
// Pruebas de navegador: Chromium, Firefox y WebKit, en escritorio, y Chromium en móvil.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'pruebas/navegador',
  timeout: 60000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  // En castellano: la aplicación toma el idioma del navegador (ADR 13).
  use: { baseURL: 'http://localhost:4291/', acceptDownloads: true, locale: 'es-ES' },
  webServer: { command: 'python3 -m http.server 4291', port: 4291, reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'movil', use: { ...devices['Pixel 7'] } }
  ]
});
