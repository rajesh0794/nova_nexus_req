================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================
================================================================================
================================================================================
================================================================================================================================================================
================================================================================
================================================================================



================================================================================
  NOVA NEXUS 2027 — EVENT WEBSITE
  README
================================================================================

PROJECT OVERVIEW
----------------
Nova Nexus 2027 is a student-built multi-event tech competition website for
Kuppam Engineering College, Kuppam, Andhra Pradesh. The platform handles
participant and mentor registrations for three events, stores data to Firebase
Firestore and Google Sheets, and provides an admin dashboard for organizers.

EVENT DATE  : June 29, 2027
VENUE       : Kuppam Engineering College, KES Nagar, Kuppam, Chittoor Dist.
              Andhra Pradesh – 517425


--------------------------------------------------------------------------------
EVENTS
--------------------------------------------------------------------------------

1. NOVA NEXUS 24H SPRINT (Hackathon Clash)
   - 24-hour team hackathon
   - Team size: exactly 4 members (1 leader + 3 teammates)
   - Domains: AI, Web Dev, Blockchain, Cloud, Cybersecurity, IoT, Open Innovation
   - Registration fee: ₹500
   - Prizes: 1st ₹15,000 | 2nd ₹10,000 | 3rd ₹5,000 + certificates

2. BROKEN WEB FIX CHALLENGE (WebBroken Fixes)
   - Debug and fix broken websites within a time limit
   - Solo or team (max 3 members)
   - Registration fee: ₹250
   - Prizes: Winner ₹4,000 | Runner-Up ₹2,500 | Best UI Fix Award

3. MINDRUSH QUIZ ARENA
   - Rapid-fire quiz with logic battles and strategy rounds
   - Solo or 2-member team
   - Registration fee: ₹200
   - Prizes: Quiz Champion ₹3,000 | Logic Master ₹2,000 | Fastest Thinker Award


--------------------------------------------------------------------------------
PAGES & FILES
--------------------------------------------------------------------------------

index.html          — Entry point; auto-redirects to homepage.html
homepage.html       — Main landing page (hero, events, schedule, prizes,
                      mentors, location, FAQ, footer)
register.html       — Participant registration form for all 3 events
mentor.html         — Mentor application form (industry professionals / judges)
team.html           — Organizer & team member profiles with LinkedIn links
success.html        — Post-registration success page with Application ID
admin.html          — Protected admin dashboard (login required)

home.css            — Global styles for all pages
admin.css           — Admin dashboard styles
mentor.css          — Mentor form specific styles
Untitled-1.css      — (Unused / draft CSS)

app.js              — Main frontend logic:
                      · Firebase Firestore write (registration + mentor submit)
                      · Google Sheets sync via Apps Script webhook
                      · Event section toggling (nova / webfix / mindrush)
                      · FAQ accordion, nav mobile menu, scroll-to-top
                      · Form validation, application ID generation (NX-XXXXXXXXXX)
                      · Confetti animation on success
                      · Admin access via footer hidden link

admin.js            — Admin dashboard logic:
                      · Firestore credentials login / session auth
                      · Fetch registrations across all 3 events in parallel
                      · Per-event data tables with full column sets
                      · CSV export / download per event
                      · Summary cards (total, pending, shortlisted counts)
                      · Recent registrations (latest 5 across all events)

success.js          — Reads applicationId + eventName from URL params,
                      displays them on success page, handles clipboard copy,
                      fires confetti animation

backend/
  firebaseconfig.js — Firebase Web SDK v10.12.2 init + Firestore export (db)
  admin.js          — Node.js script to seed admin credentials into Firestore
  firebase.js       — (Empty / placeholder)
  package.json      — Node backend dependencies (firebase-admin, express, cors,
                      bcrypt)
  serviceAccountKey.json — Firebase service account key (DO NOT COMMIT)

assets/
  logo.png          — Navigation logo
  title.png         — Browser favicon
  footer/           — Social icons (Instagram, GitHub, WhatsApp)
  Team/             — Organizer profile photos

font/
  Product Sans *.ttf — Custom Google Product Sans font files


--------------------------------------------------------------------------------
TECH STACK
--------------------------------------------------------------------------------

Frontend
  - HTML5, CSS3, Vanilla JavaScript (ES Modules)
  - Google Fonts: Archivo Black, Inter, Space Grotesk
  - canvas-confetti v1.5.1 (CDN)

Backend / Database
  - Firebase Firestore (Web SDK v10.12.2) — registration storage
  - Firebase Admin SDK (Node.js) — admin credential seeding
  - Google Apps Script webhook — Google Sheets sync

Hosting
  - Static files (no build step required); can be hosted on Firebase Hosting,
    Vercel, Netlify, or any static host


--------------------------------------------------------------------------------
FIREBASE FIRESTORE DATA STRUCTURE
--------------------------------------------------------------------------------

events/
  hackSprint2027/
    registrations/
      NX-XXXXXXXXXX   → { applicationId, event, team, leader, members,
                          technicalReadiness, buildExecution,
                          finalAcknowledgement, status, flags, meta }
  webFix2027/
    registrations/
      NX-XXXXXXXXXX   → { applicationId, event, participant, leader, members,
                          technicalReadiness, participation,
                          finalConfirmation, status, meta }
  mindRush2027/
    registrations/
      NX-XXXXXXXXXX   → { applicationId, event, participant, leader, members,
                          quizProfile, challengeReadiness, funSection,
                          finalConfirmation, status, meta }

admin/
  credentials         → { username, password, createdAt }

mentors/
  mentor2027/
    applications/
      MN-XXXXXXXXXX   → { applicationId, personal, technical, preferences,
                          portfolio, confirmation, status, meta }


--------------------------------------------------------------------------------
APPLICATION ID FORMAT
--------------------------------------------------------------------------------

Participants : NX-XXXXXXXXXX   (10 alphanumeric chars, unique-checked in Firestore)
Mentors      : MN-XXXXXXXXXX   (10 alphanumeric chars, unique-checked in Firestore)
Student Lead : SL-XXXXXXXXXX   (generated client-side, no Firestore check)


--------------------------------------------------------------------------------
REGISTRATION WORKFLOW
--------------------------------------------------------------------------------

1. User visits register.html → selects event from dropdown
2. Relevant form section reveals (nova / webfix / mindrush)
3. On submit → client-side validation runs
4. Unique Application ID generated (collision-checked against Firestore)
5. Data written to Firestore under correct event collection
6. Data also POSTed to Google Apps Script URL → appended to Google Sheet
7. User redirected to success.html?applicationId=...&eventName=...
8. Confetti fires; user can copy Application ID

Mentor workflow is identical but writes to mentors/mentor2027/applications
and shows inline success section (no redirect).


--------------------------------------------------------------------------------
ADMIN DASHBOARD
--------------------------------------------------------------------------------

URL     : admin.html (also reachable via hidden "Built by Demon!" footer link)
Auth    : Username + password checked against Firestore admin/credentials doc
          (seeded via backend/admin.js → default: admin / nova@admin)
Session : sessionStorage key "novaAdminAuthenticated"

Features:
  - Summary cards: total registrations per event + pending/shortlisted counts
  - Recent registrations table: latest 5 across all events
  - Per-event full table with all submitted fields
  - CSV view (inline preview) and CSV download
  - Refresh button to re-fetch live data


--------------------------------------------------------------------------------
BACKEND SETUP (admin credential seeding)
--------------------------------------------------------------------------------

cd Event/backend
npm install
# Add serviceAccountKey.json from Firebase Console → Project Settings → Service Accounts
node admin.js
# Output: ✅ Admin Created


--------------------------------------------------------------------------------
ORGANIZER TEAM
--------------------------------------------------------------------------------

Nanda Kumar T       — Event President
Gnanadeepak KM      — Technical Lead
Akash P             — Operations Head
Charan Tej KM       — Community Lead
Rajesh S            — Development Lead
Sree Harsha         — Creative Director
Somu Sekhar M       — Arena Coordinator
Nikhil Kumar S      — Event Coordinator
Koti K              — Sponsorship Lead
Durga Prasad R      — Marketing Head
Lokesh P            — Outreach Coordinator


--------------------------------------------------------------------------------
SCHEDULE SUMMARY
--------------------------------------------------------------------------------

Nova Nexus 24H Sprint  : 10:00 AM Jun 29 → 10:00 AM Jun 30
  Problem reveal       : 9:45 AM Jun 29
  Submission deadline  : 10:00 AM Jun 30
  Presentations        : 10:30 AM | Jury eval: 1:00 PM | Winners: 2:00 PM

Broken Web Fix         : 11:00 AM – 12:45 PM | Winners: 5:00 PM
MindRush Quiz Arena    : 2:00 PM – 4:00 PM   | Winners: 5:00 PM


--------------------------------------------------------------------------------
NOTES
--------------------------------------------------------------------------------

- serviceAccountKey.json is in .gitignore; never commit it
- Firebase config keys are embedded in firebaseconfig.js (public project);
  Firestore security rules should restrict write access appropriately
- Google Sheets webhook URL is hardcoded in app.js; replace if regenerated
- MindRush registration was partially flagged "Coming Soon" in an earlier build
  but is now fully implemented

================================================================================
© 2027 Tech-Nexus 2027. All rights reserved.
================================================================================
