# Nova Nexus 2027

The repository contains two separate versions of the event website:

- `frontend/` is the React application built with Vite. From that directory, run `npm install` and `npm run dev`. Use `npm run build` for a production build. Configure Firebase using the `VITE_FIREBASE_*` environment variables referenced in `frontend/src/utils/firebase.js`.
- `html-site/` is the original HTML, CSS and JavaScript application. From that directory, run `npm install`, provide a local `.env` containing the variables listed in `build-env.js`, and run `npm run build` to generate `env.js`. Serve `html-site` as the web root with a local HTTP server and open `index.html`.

The HTML site's optional `build-production.ps1` script writes a `dist/` directory and requires its command-line minification tools. Firebase access and registrations require a correctly configured Firebase project and security rules. Never commit `.env`, generated `env.js`, service account keys, or dependencies.

Configure your hosting provider's project root to `frontend` for React or `html-site` for the HTML version; the repository root is not a deployable website.
