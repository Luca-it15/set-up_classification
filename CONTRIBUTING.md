# Contribuire ad Atlas

Crea un ramo a partire da `develop` e apri una pull request verso `develop`. Usa Node.js 22.20+ della serie 22 oppure 24+.

1. Esegui `npm ci`, `npm run lint`, `npm run format:check` e `npm test`.
2. Per modifiche alla UI, installa Playwright con `npm install --no-save playwright` e `npx playwright install chromium`, poi esegui `npm run test:ui`.
3. Esegui `npm run demo` e `node scripts/test-demo.mts dist-demo/index.html`. La demo viene costruita da dati sintetici. Il file di ingresso è `examples/spedizioni.fixture.json`.
4. Aggiungi un test per ogni regressione riprodotta. Mantieni il testo delle prove originale e aggiorna i cataloghi delle lingue. Esegui `npm run typecheck` per controllare app, server, script e test con TypeScript strict. I moduli di `src/graph` sono verificati anche con Prettier.

Evita percorsi personali, file reali di configurazione e token negli esempi.

## Pubblicazione

La [demo pubblica](https://luca-it15.github.io/set-up_classification/) usa GitHub Pages con GitHub Actions. Al push su `main` il workflow Atlas crea e verifica il report, poi pubblica la sola cartella `dist-demo` su Pages. Per la versione inglese aggiungi `?lang=en` all’URL. Un tag `v*` genera una bozza di release con ZIP e snapshot AWDF. Verifica gli artefatti prima di pubblicare la release.
