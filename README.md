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
python -m http.server 8000
```
