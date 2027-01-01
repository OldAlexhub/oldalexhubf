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

## Pricing

Open [the local pricing page](http://localhost:3000/pricing) with Vite and the API running. The backend supplies all prices and generates the anonymous estimate PDF. Local preview marks proposed rates while commercial review is pending. Review and approve terms under Administration → Pricing policies as described in the server pricing guide. For the proposed feature pricing, select Small, Web application and Customer portal. Shared components count once. The adjusted development price is $1,440 before any agreement discount or credit. No contact details are required.

Client navigation uses My Project, Messages, Invoices and Documents. Only the publishable Stripe key goes in the Vite environment. Follow the backend docs/STRIPE_SETUP.md for sandbox configuration.
