# Nova Nexus 2027 — Event Website

Nova Nexus is an event website for presenting the event schedule and accepting participant and mentor registrations. This repository contains two versions: a React app and an HTML/CSS/JavaScript site. Choose one to run or deploy; changes to one version do not automatically update the other.

## What the website contains

- **Home:** event information, schedule, prizes, venue, mentors and frequently asked questions.
- **Register:** participant forms for the Nova Nexus sprint, Broken Web Fix and MindRush events.
- **Mentor:** a form for mentor applications.
- **Team:** numbered member placeholders and their roles.
- **Success:** a confirmation page shown after registration.
- **Admin:** a dashboard for viewing registration data.

Registration and admin features depend on Firebase configuration, network access and appropriate Firestore rules. Google Sheets integration uses a separately configured Apps Script URL.

## Folders and files

| Location | What it contains |
| --- | --- |
| `frontend/` | React version, built with Vite. |
| `frontend/src/pages/` | React pages for home, registration, mentor, team, success and admin. |
| `frontend/src/components/` | Shared React navigation, footer and scroll-to-top button. |
| `frontend/src/utils/` | Firebase initialization, input sanitization and browser security utilities. |
| `frontend/src/App.jsx` | React routes and shared page layout. |
| `frontend/src/main.jsx` | React entry point and global style imports. |
| `frontend/src/*.css` | React site, form and admin styles. |
| `frontend/public/` | Static images and fonts used by React. |
| `frontend/vite.config.js` | Vite build and development server settings. |
| `frontend/obfuscate.cjs` | Post-build JavaScript obfuscation script. |
| `html-site/` | Separate HTML/CSS/JavaScript version. |
| `html-site/*.html` | Entry, home, registration, mentor, team, success and admin pages. |
| `html-site/app.js`, `admin.js`, `success.js` | Browser logic for the HTML pages. |
| `html-site/home.css`, `mentor.css`, `admin.css` | Styles for the HTML site. |
| `html-site/assets/`, `html-site/font/` | HTML site images and fonts. |
| `html-site/backend/firebaseconfig.js` | Firebase client initialization for the HTML site. |
| `html-site/build-env.js` | Generates the HTML site's `env.js` from environment settings. |
| `html-site/build-production.ps1` | Optional Windows production build script. |
| `backend/` | Existing Firebase-related backend files and admin setup script. |
| `font/` | Additional original font and image files. |
| `.gitignore` | Excludes local configuration, credentials, dependencies and generated builds. |

## Requirements

- Node.js and npm.
- A Firebase project with Firestore and security rules configured for the intended users and data.
- An optional Google Apps Script endpoint for sending registrations to Google Sheets.
- A local HTTP server for the HTML site; Python can provide one as shown below.

## Run the React version

1. In a terminal, enter the React folder and install dependencies:

   ```powershell
   cd frontend
   npm install
   ```

2. Create `frontend/.env` with your Firebase project values. Add the Google script URL if you use Sheets integration:

   ```dotenv
   VITE_FIREBASE_API_KEY=your_value
   VITE_FIREBASE_AUTH_DOMAIN=your_value
   VITE_FIREBASE_PROJECT_ID=your_value
   VITE_FIREBASE_STORAGE_BUCKET=your_value
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_value
   VITE_FIREBASE_APP_ID=your_value
   VITE_GOOGLE_SCRIPT_URL=your_value
   ```

3. Run `npm run dev` and open the local address printed by Vite. The configured development port is 3000.
4. Run `npm run build` to build and obfuscate the production files in `frontend/dist/`. Use `npm run build:dev` for a Vite build without the post-build obfuscation step, or `npm run preview` to preview a build.

## Run the HTML version

1. Enter the HTML folder and install its dependencies:

   ```powershell
   cd html-site
   npm install
   ```

2. Create `html-site/.env` with the values required by `build-env.js`:

   ```dotenv
   FIREBASE_API_KEY=your_value
   FIREBASE_AUTH_DOMAIN=your_value
   FIREBASE_PROJECT_ID=your_value
   FIREBASE_STORAGE_BUCKET=your_value
   FIREBASE_MESSAGING_SENDER_ID=your_value
   FIREBASE_APP_ID=your_value
   GOOGLE_SCRIPT_URL=your_value
   ```

3. Run `npm run build` to generate the local `env.js` file. This step generates configuration; it does not build the full static site.
4. From `html-site`, run `npm start`, then open `http://localhost:8000/`. The entry page redirects to the home page. Use Ctrl+C to stop the server.

The optional `build-production.ps1` creates a `dist/` folder and invokes minification tools through `npx`. It requires a generated `env.js` and may need network access to obtain those tools.

## Deployment and security

Set the hosting project root to `frontend` for React or `html-site` for the HTML version. React uses client-side routes, so the host must serve the app entry point for those routes. Deploying from the repository root will not serve either version correctly without additional configuration.

Keep `.env` files and Firebase service-account keys out of Git. Values used in browser code, including generated `env.js` and Vite variables, can be seen by visitors and must not contain secrets. Firestore rules must protect registration and administrative data. The current admin flow reads credentials in client code and should be replaced with Firebase Authentication and server-enforced authorization before relying on it for sensitive data.

The HTML site serves generated `env.js` to browsers, and React embeds `VITE_` variables in its bundle. These values, including any Apps Script URL placed there, are visible to visitors. Use a server-side proxy and server-only environment variables for any value that must remain private. Local `.env` files and private keys are excluded from Git and deployment; this does not hide files from other users of the computer or remove values from Git history.
