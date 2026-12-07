# Ping Pong (Node.js 26 Web App)

A two-player Ping Pong web application built with **Node.js 26** (`v26.x`) and ready to deploy to **Azure App Service Web App**.

## Controls

- **Player 1:** `W` / `S`
- **Player 2:** `Arrow Up` / `Arrow Down`
- **Restart / Pause:** `Space`
- **Win Condition:** First player to **7** points wins. The ball speeds up slightly on each paddle hit and resets to center after each point.

## Project Structure

- `src/server.js` — Zero-dependency Node.js 26 HTTP server listening on `process.env.PORT || 8080` (`0.0.0.0`), with `/health` endpoint and graceful shutdown.
- `src/public/index.html` — Game UI and `<canvas>` arena.
- `src/public/styles.css` — Responsive dark-mode styles.
- `src/public/game.js` — Pure game physics, collision, and scoring logic (shared by browser & tests).
- `src/public/main.js` — Canvas renderer, keyboard input handling, and game loop.
- `scripts/build.js` — Build script that emits the production bundle into `dist/`.
- `test/game.test.js` & `test/server.test.js` — Unit and HTTP integration tests using `node --test`.
- `.deployment` & `.github/workflows/azure-webapps-node.yml` — Azure App Service deployment configuration.

## Local Development & Build (Node.js 26)

```bash
# Run unit & server integration tests
npm test

# Build production artifacts into dist/
npm run build

# Start production server (serves dist/)
npm start

# Start development server directly from src/
npm run dev
```

Once running, open `http://localhost:8080` (or check `http://localhost:8080/health`).

## Deploy to Azure App Service Web App (Node 26)

### Option 1: Azure CLI (`NODE:26` on Linux App Service)

```bash
npm run build
az webapp up \
  --resource-group <your-resource-group> \
  --name <your-webapp-name> \
  --runtime "NODE:26"
```

### Option 2: GitHub Actions (`.github/workflows/azure-webapps-node.yml`)

1. Create a Linux Azure App Service Web App configured for **Node 26** (`NODE:26`).
2. Set repository variable `AZURE_WEBAPP_NAME` to your Web App name.
3. Add repository secret `AZURE_WEBAPP_PUBLISH_PROFILE` from the Azure Portal (**Get publish profile**).
4. Push to `agent/game` (or `main`) to trigger build, tests, and deployment.
