import { useState, useEffect, useCallback } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../utils/firebase';
import '../admin.css';

const EVENT_CONFIG = {
  nova: { key: ["novaNexus2027", "hackSprint2027"], label: "Nova Nexus 24H Sprint", icon: "🚀" },
  webfix: { key: "webFix2027", label: "Broken Web Fix Challenge", icon: "🛠" },
  mindrush: { key: "mindRush2027", label: "MindRush Quiz Challenge", icon: "🧠" }
};

const TABLE_HEADS = {
  nova: ["App ID", "Team Name", "Domain", "Team Size", "Leader Name", "Leader Email", "Leader Phone", "College", "Year", "City", "GitHub", "LinkedIn", "Member 1", "Member 2", "Member 3", "Primary Skills", "Tech Stack", "Experience", "Shortlisted", "Winner", "Checked In", "Reg Status", "Submitted"],
  webfix: ["App ID", "Participation Type", "Team Size", "Team Name", "Leader Name", "Leader Email", "Leader Phone", "College", "City", "GitHub", "Portfolio", "Member 1", "Member 2", "Primary Skills", "Dev Environment", "Experience", "Debug Confidence", "Participation Mode", "Availability", "Agree Rules", "Understand Shortlisting", "Reg Status", "Shortlist Status", "Submitted"],
  mindrush: ["App ID", "Participation Type", "Team Size", "Team Name", "Leader Name", "Leader Email", "Leader Phone", "College", "City", "LinkedIn", "Member 1", "Quiz Categories", "Skill Confidence", "Previous Experience", "Problem Solving", "Participation Mode", "Devices", "Collaboration Style", "Availability", "Quiz Fuel", "Last 5 Seconds", "Agree Rules", "Understand Decisions", "Reg Status", "Shortlist Status", "Submitted"]
};

function formatDate(value) {
  if (!value) return "—";
  if (value?.toDate) value = value.toDate();
  else if (value?.seconds) value = new Date(value.seconds * 1000);
  else if (typeof value === "string") value = new Date(value);
  if (isNaN(value)) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(value);
}

function getTimestamp(record) {
  const v = record.submittedAt;
  if (!v) return 0;
  if (v?.toDate) return v.toDate().getTime();
  if (v?.seconds) return v.seconds * 1000;
  if (typeof v === "string") return new Date(v).getTime();
  return 0;
}

function arr(v) { return !v ? "" : Array.isArray(v) ? v.join("; ") : String(v); }
function safe(v) { return v || "—"; }

function statusBadge(text) {
  const color = text === "shortlisted" ? "#22c55e" : text === "pending" ? "#f59e0b" : "#94a3b8";
  return <span style={{ color, fontWeight: 700, textTransform: "capitalize" }}>{text || "—"}</span>;
}

function getRegStatus(r) {
  if (!r.status) return "—";
  if (typeof r.status === "string") return r.status;
  return r.status.registration || "pending";
}
function getShortStatus(r) {
  if (!r.status || typeof r.status === "string") return "—";
  return r.status.shortlist || "—";
}

async function fetchRegistrations(eventKey) {
  const keys = Array.isArray(eventKey) ? eventKey : [eventKey];
  const all = [];
  for (const key of keys) {
    try {
      const snap = await getDocs(collection(db, "events", key, "registrations"));
      snap.docs.forEach(d => all.push({ ...d.data(), _docId: d.id }));
    } catch (e) { console.warn("Fetch failed for", key, e); }
  }
  const seen = new Set();
  return all.filter(r => {
    const id = r.applicationId || r._docId;
    if (seen.has(id)) return false;
    seen.add(id); return true;
  }).sort((a, b) => getTimestamp(b) - getTimestamp(a));
}

function buildCsvRow(records, eventType) {
  let headers, rows = [];
  if (eventType === "nova") {
    headers = ["applicationId","event","teamName","domain","leaderName","leaderEmail","leaderPhone","college","year","city","github","linkedin","member1","member2","member3","primarySkills","techStack","experience","shortlisted","winner","checkedIn","registrationStatus","submittedAt"];
    records.forEach(r => {
      const t = r.team || {}, l = r.leader || {}, m = r.members || [], fl = r.flags || {}, tr = r.technicalReadiness || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "";
      rows.push([r.applicationId, r.event, t.teamName, t.domain, l.fullName, l.email, l.primaryPhone || l.phone, l.college, l.year, l.city, l.github, l.linkedin, mc(0), mc(1), mc(2), tr.primarySkills, tr.techStack, tr.experience, fl.shortlisted, fl.winner, fl.checkedIn, getRegStatus(r), formatDate(r.submittedAt)].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
    });
  } else if (eventType === "webfix") {
    headers = ["applicationId","event","participationType","teamSize","teamName","leaderName","leaderEmail","leaderPhone","college","city","github","portfolio","member1","member2","primarySkills","devEnvironment","experience","debuggingConfidence","participationMode","availability","agreeRules","understandShortlisting","registrationStatus","shortlistStatus","submittedAt"];
    records.forEach(r => {
      const p = r.participant || {}, l = r.leader || {}, m = r.members || [], tr = r.technicalReadiness || {}, pa = r.participation || {}, fc = r.finalConfirmation || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "";
      rows.push([r.applicationId, r.event, p.participationType, p.teamSize, p.teamName, l.fullName, l.email, l.phone, l.organization, l.location, l.github, l.portfolio, mc(0), mc(1), arr(tr.primarySkills), arr(tr.developmentEnvironment), arr(tr.experience), tr.debuggingConfidence, pa.mode, pa.availability, fc.agreeRules, fc.understandShortlisting, getRegStatus(r), getShortStatus(r), formatDate(r.submittedAt)].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
    });
  } else {
    headers = ["applicationId","event","participationType","teamSize","teamName","leaderName","leaderEmail","leaderPhone","college","city","linkedin","member1","quizCategories","skillConfidence","previousExperience","problemSolving","participationMode","devices","collaborationStyle","availability","quizFuel","lastFiveSeconds","agreeRules","understandDecisions","registrationStatus","shortlistStatus","submittedAt"];
    records.forEach(r => {
      const p = r.participant || {}, l = r.leader || {}, m = r.members || [], qp = r.quizProfile || {}, cr = r.challengeReadiness || {}, fs = r.funSection || {}, fc = r.finalConfirmation || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "";
      rows.push([r.applicationId, r.event, p.participationType, p.teamSize, p.teamName, l.fullName, l.email, l.phone, l.organization, l.location, l.portfolio, mc(0), arr(qp.preferredCategory), qp.skillConfidence, arr(qp.previousExperience), qp.problemSolvingAbility, cr.participationMode, arr(cr.deviceAvailability), arr(cr.teamCollaborationStyle), cr.availabilityConfirmation, arr(fs.quizFuel), arr(fs.lastFiveSeconds), fc.agreeRules, fc.understandDecisions, getRegStatus(r), getShortStatus(r), formatDate(r.submittedAt)].map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
    });
  }
  return headers.join(",") + "\n" + rows.join("\n");
}

function buildMainTableRows(records, eventType) {
  if (eventType === "nova") {
    return records.map(r => {
      const t = r.team || {}, l = r.leader || {}, m = r.members || [], fl = r.flags || {}, tr = r.technicalReadiness || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "—";
      return [<code key="id">{r.applicationId || r._docId}</code>, safe(t.teamName), safe(t.domain), safe(t.teamSize || t.teamName?.split(" ").length), safe(l.fullName), safe(l.email), safe(l.primaryPhone || l.phone), safe(l.college), safe(l.year), safe(l.city), safe(l.github), safe(l.linkedin), mc(0), mc(1), mc(2), safe(tr.primarySkills), safe(tr.techStack), safe(tr.experience), fl.shortlisted ? "✅" : "—", fl.winner ? "✅" : "—", fl.checkedIn ? "✅" : "—", statusBadge(getRegStatus(r)), formatDate(r.submittedAt)];
    });
  } else if (eventType === "webfix") {
    return records.map(r => {
      const p = r.participant || {}, l = r.leader || {}, m = r.members || [], tr = r.technicalReadiness || {}, pa = r.participation || {}, fc = r.finalConfirmation || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "—";
      return [<code key="id">{r.applicationId || r._docId}</code>, safe(p.participationType), safe(p.teamSize), safe(p.teamName), safe(l.fullName), safe(l.email), safe(l.phone), safe(l.organization), safe(l.location), safe(l.github), safe(l.portfolio), mc(0), mc(1), arr(tr.primarySkills), arr(tr.developmentEnvironment), arr(tr.experience), safe(tr.debuggingConfidence), safe(pa.mode), pa.availability ? "✅" : "—", fc.agreeRules ? "✅" : "—", fc.understandShortlisting ? "✅" : "—", statusBadge(getRegStatus(r)), statusBadge(getShortStatus(r)), formatDate(r.submittedAt)];
    });
  } else {
    return records.map(r => {
      const p = r.participant || {}, l = r.leader || {}, m = r.members || [], qp = r.quizProfile || {}, cr = r.challengeReadiness || {}, fs = r.funSection || {}, fc = r.finalConfirmation || {};
      const mc = i => m[i] ? `${m[i].name} <${m[i].email}>` : "—";
      return [<code key="id">{r.applicationId || r._docId}</code>, safe(p.participationType), safe(p.teamSize), safe(p.teamName), safe(l.fullName), safe(l.email), safe(l.phone), safe(l.organization), safe(l.location), safe(l.portfolio), mc(0), arr(qp.preferredCategory), safe(qp.skillConfidence), arr(qp.previousExperience), safe(qp.problemSolvingAbility), safe(cr.participationMode), arr(cr.deviceAvailability), arr(cr.teamCollaborationStyle), cr.availabilityConfirmation ? "✅" : "—", arr(fs.quizFuel), arr(fs.lastFiveSeconds), fc.agreeRules ? "✅" : "—", fc.understandDecisions ? "✅" : "—", statusBadge(getRegStatus(r)), statusBadge(getShortStatus(r)), formatDate(r.submittedAt)];
    });
  }
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(sessionStorage.getItem("novaAdminAuthenticated") === "true");
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginStatus, setLoginStatus] = useState({ msg: "", ok: false });
  const [eventFilter, setEventFilter] = useState('nova');
  const [allRecords, setAllRecords] = useState({ nova: [], webfix: [], mindrush: [] });
  const [currentRecords, setCurrentRecords] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [showCsvPanel, setShowCsvPanel] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [summary, setSummary] = useState({ total: 0, nova: 0, webfix: 0, mindrush: 0, novaPending: 0, webfixPending: 0, mindrushPending: 0, novaShortlisted: 0, webfixShortlisted: 0, mindrushShortlisted: 0 });

  const computeSummary = (records) => {
    const pending = records.filter(r => getRegStatus(r) === "pending").length;
    const shortlisted = records.filter(r => getShortStatus(r) === "shortlisted").length;
    return { total: records.length, pending, shortlisted };
  };

  const loadDashboard = useCallback(async () => {
    const [novaRecs, webfixRecs, mindrushRecs] = await Promise.all([
      fetchRegistrations(EVENT_CONFIG.nova.key),
      fetchRegistrations(EVENT_CONFIG.webfix.key),
      fetchRegistrations(EVENT_CONFIG.mindrush.key)
    ]);
    setAllRecords({ nova: novaRecs, webfix: webfixRecs, mindrush: mindrushRecs });
    const ns = computeSummary(novaRecs), ws = computeSummary(webfixRecs), ms = computeSummary(mindrushRecs);
    setSummary({ total: ns.total + ws.total + ms.total, nova: ns.total, webfix: ws.total, mindrush: ms.total, novaPending: ns.pending, webfixPending: ws.pending, mindrushPending: ms.pending, novaShortlisted: ns.shortlisted, webfixShortlisted: ws.shortlisted, mindrushShortlisted: ms.shortlisted });
    const merged = [...novaRecs, ...webfixRecs, ...mindrushRecs].sort((a, b) => getTimestamp(b) - getTimestamp(a)).slice(0, 5);
    setRecentRecords(merged);
  }, []);

  useEffect(() => {
    if (authenticated) loadDashboard();
  }, [authenticated, loadDashboard]);

  useEffect(() => {
    setCurrentRecords(allRecords[eventFilter] || []);
  }, [eventFilter, allRecords]);

  const handleLogin = async () => {
    if (!username || !password) { setLoginStatus({ msg: "Please enter username and password.", ok: false }); return; }
    try {
      const snap = await getDoc(doc(db, "admin", "credentials"));
      let valid = false;
      if (snap.exists()) {
        const creds = snap.data();
        valid = username === creds.username && password === creds.password;
      } else {
        valid = username === "admin" && password === "nova@admin";
      }
      if (!valid) { setLoginStatus({ msg: "Invalid credentials.", ok: false }); return; }
      sessionStorage.setItem("novaAdminAuthenticated", "true");
      setAuthenticated(true);
    } catch { setLoginStatus({ msg: "Login error.", ok: false }); }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("novaAdminAuthenticated");
    setAuthenticated(false);
    setLoginStatus({ msg: "Logged out.", ok: false });
  };

  const refreshCurrent = async () => {
    const cfg = EVENT_CONFIG[eventFilter];
    const recs = await fetchRegistrations(cfg.key);
    setAllRecords(prev => ({ ...prev, [eventFilter]: recs }));
  };

  const showCsv = () => {
    if (!currentRecords.length) return;
    setCsvText(buildCsvRow(currentRecords, eventFilter));
    setShowCsvPanel(true);
  };

  const downloadCsv = () => {
    if (!currentRecords.length) return;
    const csv = buildCsvRow(currentRecords, eventFilter);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const key = Array.isArray(EVENT_CONFIG[eventFilter].key) ? EVENT_CONFIG[eventFilter].key[0] : EVENT_CONFIG[eventFilter].key;
    a.href = url;
    a.download = `${key}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="admin-shell">
        <header className="admin-header">
          <div>
            <p className="eyebrow">Nova Nexus Operations</p>
            <h1>Admin Dashboard</h1>
            <p>Manage registrations, export CSV reports, and monitor event metrics.</p>
          </div>
        </header>
        <section className="login-panel">
          <div className="panel-card">
            <h2>Admin Login</h2>
            <p>Enter your credentials to access the event admin dashboard.</p>
            <div className="input-grid">
              <label>Username <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="admin" /></label>
              <label>Password <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleLogin()} /></label>
            </div>
            <button className="primary-btn full-width" onClick={handleLogin}>Access Admin Panel</button>
            <p className="status-text" style={{ color: loginStatus.ok ? "#22c55e" : "#f87171" }}>{loginStatus.msg}</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Nova Nexus Operations</p>
          <h1>Admin Dashboard</h1>
          <p>Manage registrations, export CSV reports, and monitor event metrics.</p>
        </div>
        <div className="header-actions">
          <button className="ghost-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard">
        {/* Summary Cards */}
        <section className="dashboard-summary">
          <div className="summary-card accent-purple"><span className="summary-label">Total Registrations</span><strong>{summary.total}</strong></div>
          <div className="summary-card accent-blue"><span className="summary-label">Nova Nexus Sprint</span><strong>{summary.nova}</strong></div>
          <div className="summary-card accent-green"><span className="summary-label">Broken Web Fix</span><strong>{summary.webfix}</strong></div>
          <div className="summary-card accent-pink"><span className="summary-label">MindRush Quiz</span><strong>{summary.mindrush}</strong></div>
        </section>

        {/* Event Cards */}
        <section className="event-cards">
          <article className="event-card"><div className="event-card-icon">🚀</div><h3>Nova Nexus Sprint</h3><p className="card-value">{summary.nova}</p><p className="card-meta">registrations</p><p className="card-status">{summary.novaPending} pending · {summary.novaShortlisted} shortlisted</p></article>
          <article className="event-card"><div className="event-card-icon">🛠</div><h3>Broken Web Fix</h3><p className="card-value">{summary.webfix}</p><p className="card-meta">registrations</p><p className="card-status">{summary.webfixPending} pending · {summary.webfixShortlisted} shortlisted</p></article>
          <article className="event-card"><div className="event-card-icon">🧠</div><h3>MindRush Quiz</h3><p className="card-value">{summary.mindrush}</p><p className="card-meta">registrations</p><p className="card-status">{summary.mindrushPending} pending · {summary.mindrushShortlisted} shortlisted</p></article>
        </section>

        {/* Recent Registrations */}
        <section className="table-panel">
          <div className="table-header"><div><h2>🕐 Recent Registrations</h2><p>Latest 5 across all events.</p></div><button className="secondary-btn" onClick={loadDashboard}>↻ Refresh All</button></div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Application ID</th><th>Event</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Submitted</th></tr></thead>
              <tbody>
                {recentRecords.length === 0 ? (
                  <tr><td colSpan="7" className="empty-state">Loading...</td></tr>
                ) : recentRecords.map((r, i) => {
                  const evLabel = (r.event || "").includes("hackSprint") ? "🚀 Nova" : (r.event || "").includes("webFix") ? "🛠 Web Fix" : (r.event || "").includes("mindRush") ? "🧠 MindRush" : r.event;
                  const name = r.leader?.fullName || r.team?.teamName || r.participant?.teamName || "—";
                  return (
                    <tr key={i}>
                      <td><code>{r.applicationId || r._docId}</code></td>
                      <td>{evLabel}</td>
                      <td>{safe(name)}</td>
                      <td>{safe(r.leader?.email)}</td>
                      <td>{safe(r.leader?.phone || r.leader?.primaryPhone)}</td>
                      <td>{statusBadge(getRegStatus(r))}</td>
                      <td>{formatDate(r.submittedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Filter + Actions */}
        <section className="dashboard-actions">
          <div className="action-group">
            <label>View Event</label>
            <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}>
              <option value="nova">Nova Nexus 24H Sprint</option>
              <option value="webfix">Broken Web Fix Challenge</option>
              <option value="mindrush">MindRush Quiz Challenge</option>
            </select>
          </div>
          <div className="action-group action-row">
            <button className="secondary-btn" onClick={refreshCurrent}>↻ Refresh</button>
            <button className="secondary-btn" onClick={showCsv}>👁 View CSV</button>
            <button className="primary-btn" onClick={downloadCsv}>⬇ Download CSV</button>
          </div>
        </section>

        {/* Full Table */}
        <section className="table-panel">
          <div className="table-header"><div><h2>{EVENT_CONFIG[eventFilter].icon} {EVENT_CONFIG[eventFilter].label}</h2><p>Showing {currentRecords.length} registrations — sorted newest first.</p></div></div>
          <div className="table-wrapper">
            <table>
              <thead><tr>{(TABLE_HEADS[eventFilter] || TABLE_HEADS.nova).map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {currentRecords.length === 0 ? (
                  <tr><td colSpan={(TABLE_HEADS[eventFilter] || TABLE_HEADS.nova).length} className="empty-state">No registrations found.</td></tr>
                ) : buildMainTableRows(currentRecords, eventFilter).map((cells, i) => (
                  <tr key={i}>{cells.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* CSV Panel */}
        {showCsvPanel && (
          <section className="csv-panel">
            <div className="csv-header"><h2>CSV Preview</h2><button className="ghost-btn" onClick={() => setShowCsvPanel(false)}>✕ Close</button></div>
            <textarea readOnly value={csvText}></textarea>
          </section>
        )}
      </main>
    </div>
  );
}
