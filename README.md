# Nova Nexus 2027: Event Website

Shows the event schedule and takes participant and mentor registrations. There are two separate versions, so changes to one don't update the other.

## Events

| Event | Registration |
|---|---|
| Nova Nexus Sprint | Participant form |
| Broken Web Fix | Participant form |
| MindRush | Participant form |

## Pages

- **Home:** schedule, prizes, venue, mentors, FAQ
- **Register:** participant forms for all events
- **Mentor:** mentor application form
- **Team:** members and roles
- **Success:** registration confirmation

## Flow

```mermaid
flowchart TD
    U([Visitor]) --> H[Home]
    H --> R{Register: pick an event}
    H --> M[Mentor Form]
    H --> T[Team]
    R --> E1[Nova Nexus Sprint]
    R --> E2[Broken Web Fix]
    R --> E3[MindRush]
    E1 --> P[Fill participant form]
    E2 --> P
    E3 --> P
    P --> F[(db)]
    P -.optional.-> G[(Google Sheets)]
    P --> S[Success Page]
    M --> F
    A([Admin]) --> D[Admin Dashboard]
    D --> F
```

## Run

**React**
```bash
cd frontend
npm install
npm run dev
```

**HTML**
```bash
cd html-site
npm install
npm run build
npm start
```

Create `html-site/.env` with the values required by `html-site/build-env.js` before running the build; configure the React `VITE_` variables in `frontend/.env`. Open http://localhost:8000 for the HTML site.

Browser configuration, including generated `env.js`, React `VITE_` variables, and any Apps Script URL they contain, is visible to visitors. Keep secrets in server-only environment variables and use a server-side proxy. Local environment files and private keys are excluded from Git and deployment, but remain accessible to users of the computer and may remain in Git history.
