# Old Alex Hub client

React, Vite, React Router and TypeScript. Use Node 24 and run commands from this folder.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Start the Express server separately using npm run dev from the server folder. Vite forwards /api to http://127.0.0.1:4000. Set API_URL in a local .env to change the development proxy. VITE_SITE_URL sets the public canonical origin. Never put secrets in the client.

The public routes include /, /solutions, /process, /work, /about, /pricing and /calculator. /start collects a short inquiry. In /admin, open a qualified lead and select Create discovery link to share the full /discovery assessment privately. Clients use /portal to review shared records and handover documents.

 src/pages holds page components. src/components contains the public and private interfaces, src/lib holds content and API utilities and src/shared contains the public contracts.

Use npm run build to create dist, then npm run preview to test the production assets. Serve dist with a fallback to index.html for browser routes and forward /api to Express.

Run npm test, npm run lint and npm run typecheck for local checks. With both apps running, use npx playwright install chromium --only-shell followed by npm run e2e for browser checks.
