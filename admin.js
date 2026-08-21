import { db } from "./backend/firebaseconfig.js";
import {
    collection,
    doc,
    getDoc,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =========================================================
   EVENT CONFIG
========================================================= */

const EVENT_CONFIG = {
    nova: {
        key: ["novaNexus2027", "hackSprint2027"],
        label: "Nova Nexus 24H Sprint",
        icon: "🚀"
    },
    webfix: {
        key: "webFix2027",
        label: "Broken Web Fix Challenge",
        icon: "🛠"
    },
    mindrush: {
        key: "mindRush2027",
        label: "MindRush Quiz Challenge",
        icon: "🧠"
    }
};

/* =========================================================
   DOM REFS
========================================================= */

const loginSection      = document.getElementById("loginSection");
const dashboardSection  = document.getElementById("dashboardSection");
const loginBtn          = document.getElementById("loginBtn");
const logoutBtn         = document.getElementById("logoutBtn");
const loginStatus       = document.getElementById("loginStatus");
const eventFilter       = document.getElementById("eventFilter");
const refreshBtn        = document.getElementById("refreshBtn");
const refreshAllBtn     = document.getElementById("refreshAllBtn");
const viewCsvBtn        = document.getElementById("viewCsvBtn");
const downloadCsvBtn    = document.getElementById("downloadCsvBtn");
const closeCsvBtn       = document.getElementById("closeCsvBtn");
const csvPanel          = document.getElementById("csvPanel");
const csvText           = document.getElementById("csvText");
const registrationBody  = document.getElementById("registrationBody");
const recentBody        = document.getElementById("recentBody");
const mainTableHead     = document.getElementById("mainTableHead");
const tableSummary      = document.getElementById("tableSummary");
const tableTitle        = document.getElementById("tableTitle");
const summaryTotal      = document.getElementById("summaryTotal");
const summaryNova       = document.getElementById("summaryNova");
const summaryWebfix     = document.getElementById("summaryWebfix");
const summaryMindrush   = document.getElementById("summaryMindrush");
const cardNovaCount     = document.getElementById("cardNovaCount");
const cardWebfixCount   = document.getElementById("cardWebfixCount");
const cardMindrushCount = document.getElementById("cardMindrushCount");
const cardNovaStatus    = document.getElementById("cardNovaStatus");
const cardWebfixStatus  = document.getElementById("cardWebfixStatus");
const cardMindrushStatus= document.getElementById("cardMindrushStatus");

let currentRecords = [];
let allRecordsCache = { nova: [], webfix: [], mindrush: [] };

/* =========================================================
   AUTH
========================================================= */

async function fetchAdminCredentials() {
    try {
        const snap = await getDoc(doc(db, "admin", "credentials"));
        return snap.exists() ? snap.data() : null;
    } catch {
        return null;
    }
}

function setStatus(msg, ok = false) {
    loginStatus.textContent = msg;
    loginStatus.style.color = ok ? "#22c55e" : "#f87171";
}

async function loginAdmin() {
    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;
    if (!username || !password) { setStatus("Please enter username and password."); return; }

    const creds = await fetchAdminCredentials();
    const valid = creds
        ? username === creds.username && password === creds.password
        : username === "admin" && password === "nova@admin";

    if (!valid) { setStatus("Invalid credentials. Please try again."); return; }

    sessionStorage.setItem("novaAdminAuthenticated", "true");
    setStatus("Login successful. Loading dashboard…", true);
    showDashboard();
    await loadDashboard();
}

function showDashboard() {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    setStatus("");
}

function hideDashboard() {
    sessionStorage.removeItem("novaAdminAuthenticated");
    loginSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginStatus.textContent = "Logged out successfully.";
    loginStatus.style.color = "#94a3b8";
}

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value) {
    if (!value) return "—";
    if (value.toDate) value = value.toDate();
    else if (value.seconds) value = new Date(value.seconds * 1000);
    else if (typeof value === "string") value = new Date(value);
    if (isNaN(value)) return "—";
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    }).format(value);
}

function getTimestamp(record) {
    const v = record.submittedAt;
    if (!v) return 0;
    if (v.toDate) return v.toDate().getTime();
    if (v.seconds) return v.seconds * 1000;
    if (typeof v === "string") return new Date(v).getTime();
    return 0;
}

function arr(v) {
    if (!v) return "";
    return Array.isArray(v) ? v.join("; ") : String(v);
}

function safe(v) {
    return v || "—";
}

function statusBadge(text) {
    const color = text === "shortlisted" ? "#22c55e"
                : text === "pending"     ? "#f59e0b"
                : "#94a3b8";
    return `<span style="color:${color};font-weight:700;text-transform:capitalize">${text || "—"}</span>`;
}

function getRegStatus(record) {
    if (!record.status) return "—";
    if (typeof record.status === "string") return record.status;
    return record.status.registration || "pending";
}

function getShortStatus(record) {
    if (!record.status || typeof record.status === "string") return "—";
    return record.status.shortlist || "—";
}

function detectEventType(record) {
    const ev = (record.event || "").toLowerCase();
    if (ev.includes("webfix") || ev.includes("web")) return "webfix";
    if (ev.includes("mindrush") || ev.includes("quiz")) return "mindrush";
    return "nova";
}

/* =========================================================
   FETCH
========================================================= */

async function fetchRegistrations(eventKey) {
    const keys = Array.isArray(eventKey) ? eventKey : [eventKey];
    const all = [];
    for (const key of keys) {
        try {
            const snap = await getDocs(collection(db, "events", key, "registrations"));
            snap.docs.forEach(d => all.push({ ...d.data(), _docId: d.id }));
        } catch (e) {
            console.warn("Fetch failed for", key, e);
        }
    }
    // deduplicate by applicationId
    const seen = new Set();
    return all.filter(r => {
        const id = r.applicationId || r._docId;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
    }).sort((a, b) => getTimestamp(b) - getTimestamp(a)); // newest first
}

/* =========================================================
   RECENT TABLE (all events, latest 5)
========================================================= */

function renderRecentTable(allRecords) {
    // merge and sort newest first, take top 5
    const merged = [...allRecords.nova, ...allRecords.webfix, ...allRecords.mindrush]
        .sort((a, b) => getTimestamp(b) - getTimestamp(a))
        .slice(0, 5);

    if (!merged.length) {
        recentBody.innerHTML = '<tr><td colspan="7" class="empty-state">No registrations found across any event.</td></tr>';
        return;
    }

    recentBody.innerHTML = merged.map(r => {
        const id   = r.applicationId || r._docId || "—";
        const type = detectEventType(r);
        const cfg  = Object.values(EVENT_CONFIG).find(c => {
            const keys = Array.isArray(c.key) ? c.key : [c.key];
            return keys.some(k => (r.event || "").includes(k) || type === Object.keys(EVENT_CONFIG).find(ek => EVENT_CONFIG[ek] === c));
        }) || { label: r.event || "—", icon: "📋" };

        const name  = r.leader?.fullName || r.team?.teamName || r.participant?.teamName || "—";
        const email = r.leader?.email || "—";
        const phone = r.leader?.phone || r.leader?.primaryPhone || "—";
        const reg   = getRegStatus(r);
        const date  = formatDate(r.submittedAt);

        // resolve label from event key
        const evLabel = (() => {
            if ((r.event || "").includes("novaNexus") || (r.event || "").includes("hackSprint")) return "🚀 Nova Nexus";
            if ((r.event || "").includes("webFix")) return "🛠 Web Fix";
            if ((r.event || "").includes("mindRush")) return "🧠 MindRush";
            return r.event || "—";
        })();

        return `<tr>
            <td><code>${id}</code></td>
            <td>${evLabel}</td>
            <td>${safe(name)}</td>
            <td>${safe(email)}</td>
            <td>${safe(phone)}</td>
            <td>${statusBadge(reg)}</td>
            <td>${date}</td>
        </tr>`;
    }).join("");
}

/* =========================================================
   MAIN TABLE — per-event columns
========================================================= */

const TABLE_HEADS = {
    nova: [
        "App ID", "Team Name", "Domain", "Team Size",
        "Leader Name", "Leader Email", "Leader Phone", "College", "Year", "City",
        "GitHub", "LinkedIn",
        "Member 1", "Member 2", "Member 3",
        "Primary Skills", "Tech Stack", "Experience",
        "Roles", "Workflow", "Cloud",
        "Shortlisted", "Winner", "Checked In",
        "Reg Status", "Submitted"
    ],
    webfix: [
        "App ID", "Participation Type", "Team Size", "Team Name",
        "Leader Name", "Leader Email", "Leader Phone", "College", "City",
        "GitHub", "Portfolio",
        "Member 1", "Member 2",
        "Primary Skills", "Dev Environment", "Experience", "Debug Confidence",
        "Participation Mode", "Availability",
        "Agree Rules", "Understand Shortlisting",
        "Reg Status", "Shortlist Status", "Submitted"
    ],
    mindrush: [
        "App ID", "Participation Type", "Team Size", "Team Name",
        "Leader Name", "Leader Email", "Leader Phone", "College", "City", "LinkedIn",
        "Member 1",
        "Quiz Categories", "Skill Confidence", "Previous Experience", "Problem Solving",
        "Participation Mode", "Devices", "Collaboration Style", "Availability",
        "Quiz Fuel", "Last 5 Seconds",
        "Agree Rules", "Understand Decisions",
        "Reg Status", "Shortlist Status", "Submitted"
    ]
};

function renderMainTableHead(eventType) {
    const heads = TABLE_HEADS[eventType] || TABLE_HEADS.nova;
    mainTableHead.innerHTML = `<tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>`;
}

function buildNovaRow(r) {
    const id = r.applicationId || r._docId || "—";
    const t  = r.team || {};
    const l  = r.leader || {};
    const m  = Array.isArray(r.members) ? r.members : [];
    const tr = r.technicalReadiness || {};
    const be = r.buildExecution || {};
    const fl = r.flags || {};

    const memberCell = (i) => m[i] ? `${m[i].name || "—"} &lt;${m[i].email || ""}&gt;` : "—";

    return [
        `<code>${id}</code>`,
        safe(t.teamName), safe(t.domain), safe(t.teamSize),
        safe(l.fullName), safe(l.email), safe(l.primaryPhone || l.phone),
        safe(l.college), safe(l.year), safe(l.city),
        safe(l.github), safe(l.linkedin),
        memberCell(0), memberCell(1), memberCell(2),
        safe(tr.primarySkills), safe(tr.techStack), safe(tr.experience),
        arr(be.roles), arr(be.workflow), arr(be.cloudFamiliarity),
        fl.shortlisted ? "✅" : "—", fl.winner ? "✅" : "—", fl.checkedIn ? "✅" : "—",
        statusBadge(getRegStatus(r)),
        formatDate(r.submittedAt)
    ];
}

function buildWebfixRow(r) {
    const id = r.applicationId || r._docId || "—";
    const p  = r.participant || {};
    const l  = r.leader || {};
    const m  = Array.isArray(r.members) ? r.members : [];
    const tr = r.technicalReadiness || {};
    const pa = r.participation || {};
    const fc = r.finalConfirmation || {};

    const memberCell = (i) => m[i] ? `${m[i].name || "—"} &lt;${m[i].email || ""}&gt;` : "—";

    return [
        `<code>${id}</code>`,
        safe(p.participationType), safe(p.teamSize), safe(p.teamName),
        safe(l.fullName), safe(l.email), safe(l.phone),
        safe(l.organization), safe(l.location),
        safe(l.github), safe(l.portfolio),
        memberCell(0), memberCell(1),
        arr(tr.primarySkills), arr(tr.developmentEnvironment),
        arr(tr.experience), safe(tr.debuggingConfidence),
        safe(pa.mode), pa.availability ? "✅" : "—",
        fc.agreeRules ? "✅" : "—", fc.understandShortlisting ? "✅" : "—",
        statusBadge(getRegStatus(r)), statusBadge(getShortStatus(r)),
        formatDate(r.submittedAt)
    ];
}

function buildMindrushRow(r) {
    const id = r.applicationId || r._docId || "—";
    const p  = r.participant || {};
    const l  = r.leader || {};
    const m  = Array.isArray(r.members) ? r.members : [];
    const qp = r.quizProfile || {};
    const cr = r.challengeReadiness || {};
    const fs = r.funSection || {};
    const fc = r.finalConfirmation || {};

    const memberCell = (i) => m[i] ? `${m[i].name || "—"} &lt;${m[i].email || ""}&gt;` : "—";

    return [
        `<code>${id}</code>`,
        safe(p.participationType), safe(p.teamSize), safe(p.teamName),
        safe(l.fullName), safe(l.email), safe(l.phone),
        safe(l.organization), safe(l.location), safe(l.portfolio),
        memberCell(0),
        arr(qp.preferredCategory), safe(qp.skillConfidence),
        arr(qp.previousExperience), safe(qp.problemSolvingAbility),
        safe(cr.participationMode), arr(cr.deviceAvailability),
        arr(cr.teamCollaborationStyle), cr.availabilityConfirmation ? "✅" : "—",
        arr(fs.quizFuel), arr(fs.lastFiveSeconds),
        fc.agreeRules ? "✅" : "—", fc.understandDecisions ? "✅" : "—",
        statusBadge(getRegStatus(r)), statusBadge(getShortStatus(r)),
        formatDate(r.submittedAt)
    ];
}

function renderMainTable(records, eventType) {
    renderMainTableHead(eventType);

    if (!records.length) {
        const cols = (TABLE_HEADS[eventType] || TABLE_HEADS.nova).length;
        registrationBody.innerHTML = `<tr><td colspan="${cols}" class="empty-state">No registrations found for this event.</td></tr>`;
        return;
    }

    registrationBody.innerHTML = records.map(r => {
        let cells;
        if (eventType === "webfix")   cells = buildWebfixRow(r);
        else if (eventType === "mindrush") cells = buildMindrushRow(r);
        else cells = buildNovaRow(r);
        return `<tr>${cells.map(c => `<td>${c}</td>`).join("")}</tr>`;
    }).join("");
}

/* =========================================================
   CSV EXPORT
========================================================= */

function escCsv(v) {
    return `"${String(v || "").replace(/"/g, '""')}"`;
}

function buildCsvNova(records) {
    const headers = [
        "applicationId","event","teamName","domain","teamSize",
        "leaderName","leaderEmail","leaderPhone","college","year","city","github","linkedin",
        "member1","member2","member3",
        "primarySkills","techStack","experience","cloudExperience","preferredDomain","teamStrength",
        "roles","workflow","environment","cloud","api","hackathonExperience","rapidExecution",
        "participationMode","teamAvailability","accommodation",
        "debugFuel","survivalStrategy",
        "agreeRules","understandSelection",
        "shortlisted","winner","checkedIn",
        "registrationStatus","submittedAt"
    ];
    const rows = [headers.join(",")];
    records.forEach(r => {
        const t  = r.team || {};
        const l  = r.leader || {};
        const m  = Array.isArray(r.members) ? r.members : [];
        const tr = r.technicalReadiness || {};
        const be = r.buildExecution || {};
        const fs = r.funSection || {};
        const fc = r.finalConfirmation || {};
        const fl = r.flags || {};
        const row = [
            r.applicationId || r._docId, r.event,
            t.teamName, t.domain, t.teamSize,
            l.fullName, l.email, l.primaryPhone || l.phone, l.college, l.year, l.city, l.github, l.linkedin,
            m[0] ? `${m[0].name} <${m[0].email}>` : "",
            m[1] ? `${m[1].name} <${m[1].email}>` : "",
            m[2] ? `${m[2].name} <${m[2].email}>` : "",
            tr.primarySkills, tr.techStack, tr.experience, tr.cloudExperience, tr.preferredDomain, tr.teamStrength,
            arr(be.roles), arr(be.workflow), arr(be.developmentEnvironment), arr(be.cloudFamiliarity),
            arr(be.apiExperience), arr(be.hackathonExperience), arr(be.rapidExecution),
            arr(be.participationMode), arr(be.teamAvailability), arr(be.accommodation),
            arr(fs.debugFuel), arr(fs.survivalStrategy),
            fc.agreeRules, fc.understandSelection,
            fl.shortlisted, fl.winner, fl.checkedIn,
            getRegStatus(r), formatDate(r.submittedAt)
        ];
        rows.push(row.map(escCsv).join(","));
    });
    return rows.join("\n");
}

function buildCsvWebfix(records) {
    const headers = [
        "applicationId","event","participationType","teamSize","teamName",
        "leaderName","leaderEmail","leaderPhone","college","city","github","portfolio",
        "member1","member2",
        "primarySkills","devEnvironment","experience","debuggingConfidence",
        "participationMode","availability",
        "agreeRules","understandShortlisting",
        "registrationStatus","shortlistStatus","submittedAt"
    ];
    const rows = [headers.join(",")];
    records.forEach(r => {
        const p  = r.participant || {};
        const l  = r.leader || {};
        const m  = Array.isArray(r.members) ? r.members : [];
        const tr = r.technicalReadiness || {};
        const pa = r.participation || {};
        const fc = r.finalConfirmation || {};
        const row = [
            r.applicationId || r._docId, r.event,
            p.participationType, p.teamSize, p.teamName,
            l.fullName, l.email, l.phone, l.organization, l.location, l.github, l.portfolio,
            m[0] ? `${m[0].name} <${m[0].email}>` : "",
            m[1] ? `${m[1].name} <${m[1].email}>` : "",
            arr(tr.primarySkills), arr(tr.developmentEnvironment), arr(tr.experience), tr.debuggingConfidence,
            pa.mode, pa.availability,
            fc.agreeRules, fc.understandShortlisting,
            getRegStatus(r), getShortStatus(r), formatDate(r.submittedAt)
        ];
        rows.push(row.map(escCsv).join(","));
    });
    return rows.join("\n");
}

function buildCsvMindrush(records) {
    const headers = [
        "applicationId","event","participationType","teamSize","teamName",
        "leaderName","leaderEmail","leaderPhone","college","city","linkedin",
        "member1",
        "quizCategories","skillConfidence","previousExperience","problemSolving",
        "participationMode","devices","collaborationStyle","availability",
        "quizFuel","lastFiveSeconds",
        "agreeRules","understandDecisions",
        "registrationStatus","shortlistStatus","submittedAt"
    ];
    const rows = [headers.join(",")];
    records.forEach(r => {
        const p  = r.participant || {};
        const l  = r.leader || {};
        const m  = Array.isArray(r.members) ? r.members : [];
        const qp = r.quizProfile || {};
        const cr = r.challengeReadiness || {};
        const fs = r.funSection || {};
        const fc = r.finalConfirmation || {};
        const row = [
            r.applicationId || r._docId, r.event,
            p.participationType, p.teamSize, p.teamName,
            l.fullName, l.email, l.phone, l.organization, l.location, l.portfolio,
            m[0] ? `${m[0].name} <${m[0].email}>` : "",
            arr(qp.preferredCategory), qp.skillConfidence, arr(qp.previousExperience), qp.problemSolvingAbility,
            cr.participationMode, arr(cr.deviceAvailability), arr(cr.teamCollaborationStyle), cr.availabilityConfirmation,
            arr(fs.quizFuel), arr(fs.lastFiveSeconds),
            fc.agreeRules, fc.understandDecisions,
            getRegStatus(r), getShortStatus(r), formatDate(r.submittedAt)
        ];
        rows.push(row.map(escCsv).join(","));
    });
    return rows.join("\n");
}

function buildCsv(records, eventType) {
    if (eventType === "webfix")    return buildCsvWebfix(records);
    if (eventType === "mindrush")  return buildCsvMindrush(records);
    return buildCsvNova(records);
}

/* =========================================================
   SUMMARY UPDATE
========================================================= */

function updateSummary(counts) {
    summaryTotal.textContent    = counts.total;
    summaryNova.textContent     = counts.nova;
    summaryWebfix.textContent   = counts.webfix;
    summaryMindrush.textContent = counts.mindrush;

    cardNovaCount.textContent     = counts.nova;
    cardWebfixCount.textContent   = counts.webfix;
    cardMindrushCount.textContent = counts.mindrush;

    cardNovaStatus.textContent     = `${counts.novaPending} pending · ${counts.novaShortlisted} shortlisted`;
    cardWebfixStatus.textContent   = `${counts.webfixPending} pending · ${counts.webfixShortlisted} shortlisted`;
    cardMindrushStatus.textContent = `${counts.mindrushPending} pending · ${counts.mindrushShortlisted} shortlisted`;
}

function computeSummary(records) {
    const pending     = records.filter(r => getRegStatus(r) === "pending").length;
    const shortlisted = records.filter(r => getShortStatus(r) === "shortlisted").length;
    return { total: records.length, pending, shortlisted };
}

/* =========================================================
   LOAD DASHBOARD
========================================================= */

async function loadDashboard() {
    // fetch all events in parallel
    const [novaRecs, webfixRecs, mindrushRecs] = await Promise.all([
        fetchRegistrations(EVENT_CONFIG.nova.key),
        fetchRegistrations(EVENT_CONFIG.webfix.key),
        fetchRegistrations(EVENT_CONFIG.mindrush.key)
    ]);

    allRecordsCache = { nova: novaRecs, webfix: webfixRecs, mindrush: mindrushRecs };

    const ns = computeSummary(novaRecs);
    const ws = computeSummary(webfixRecs);
    const ms = computeSummary(mindrushRecs);

    updateSummary({
        total: ns.total + ws.total + ms.total,
        nova: ns.total, webfix: ws.total, mindrush: ms.total,
        novaPending: ns.pending, webfixPending: ws.pending, mindrushPending: ms.pending,
        novaShortlisted: ns.shortlisted, webfixShortlisted: ws.shortlisted, mindrushShortlisted: ms.shortlisted
    });

    renderRecentTable(allRecordsCache);

    // load selected event table
    const sel = eventFilter.value;
    currentRecords = allRecordsCache[sel] || [];
    tableTitle.textContent = `${EVENT_CONFIG[sel].icon} ${EVENT_CONFIG[sel].label}`;
    tableSummary.textContent = `Showing ${currentRecords.length} registrations — sorted newest first.`;
    renderMainTable(currentRecords, sel);
}

async function refreshCurrentEvent() {
    const sel = eventFilter.value;
    const cfg = EVENT_CONFIG[sel];
    currentRecords = await fetchRegistrations(cfg.key);
    allRecordsCache[sel] = currentRecords;
    tableTitle.textContent = `${cfg.icon} ${cfg.label}`;
    tableSummary.textContent = `Showing ${currentRecords.length} registrations — sorted newest first.`;
    renderMainTable(currentRecords, sel);
}

/* =========================================================
   CSV ACTIONS
========================================================= */

function showCsvPanel() {
    if (!currentRecords.length) { setStatus("No records to export."); return; }
    csvText.value = buildCsv(currentRecords, eventFilter.value);
    csvPanel.classList.remove("hidden");
    csvPanel.scrollIntoView({ behavior: "smooth" });
}

function hideCsvPanel() {
    csvPanel.classList.add("hidden");
}

function downloadCsv() {
    if (!currentRecords.length) { setStatus("No records available to download."); return; }
    const csv  = buildCsv(currentRecords, eventFilter.value);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const sel  = EVENT_CONFIG[eventFilter.value];
    const key  = Array.isArray(sel.key) ? sel.key[0] : sel.key;
    a.href     = url;
    a.download = `${key}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/* =========================================================
   INIT
========================================================= */

function addListeners() {
    loginBtn.addEventListener("click", loginAdmin);
    logoutBtn.addEventListener("click", hideDashboard);

    refreshBtn.addEventListener("click", async () => {
        await refreshCurrentEvent();
        setStatus("Data refreshed.", true);
        setTimeout(() => setStatus(""), 2500);
    });

    refreshAllBtn.addEventListener("click", async () => {
        await loadDashboard();
        setStatus("All data refreshed.", true);
        setTimeout(() => setStatus(""), 2500);
    });

    viewCsvBtn.addEventListener("click", showCsvPanel);
    downloadCsvBtn.addEventListener("click", downloadCsv);
    closeCsvBtn.addEventListener("click", hideCsvPanel);

    eventFilter.addEventListener("change", async () => {
        const sel = eventFilter.value;
        currentRecords = allRecordsCache[sel] || [];
        tableTitle.textContent = `${EVENT_CONFIG[sel].icon} ${EVENT_CONFIG[sel].label}`;
        tableSummary.textContent = `Showing ${currentRecords.length} registrations — sorted newest first.`;
        renderMainTable(currentRecords, sel);
    });

    // allow Enter key on login
    document.getElementById("adminPassword").addEventListener("keydown", e => {
        if (e.key === "Enter") loginAdmin();
    });
}

async function init() {
    addListeners();
    if (sessionStorage.getItem("novaAdminAuthenticated") === "true") {
        showDashboard();
        await loadDashboard();
    }
}

init();
