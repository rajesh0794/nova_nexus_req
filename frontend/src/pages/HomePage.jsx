import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '../utils/firebase';

const FAQ_DATA = [
  { q: "Is there any registration fee?", a: "Yes. Registration fees vary based on the selected event.\nNova Nexus 24H Sprint ₹500\nBroken Web Fix Challenge ₹250\nMindRush Quiz Arena ₹200", color: "blue" },
  { q: "What is the team size for the hackathon?", a: "Teams can have a maximum of 4 members for Nova Nexus 24H Sprint.", color: "red" },
  { q: "Can I participate in all three events?", a: "Yes. Participants are allowed to compete in the Hack Sprint, MindRush Quiz Arena, and Broken Web Fix Challenge.", color: "yellow" },
  { q: "Will fuel and refreshments be provided?", a: "Yes. Energy fuel, food, snacks, beverages, and refreshments will be provided throughout the event.", color: "green" },
  { q: "Can we start building before the hackathon?", a: "No. All project development must begin only after the official kickoff announcement.", color: "blue" },
  { q: "What should I bring to the event?", a: "Bring your laptop, charger, college ID, and your development setup.", color: "red" },
  { q: "Will Wi-Fi and charging points be available?", a: "Yes. Dedicated high-speed Wi-Fi and charging stations will be available for participants.", color: "yellow" },
  { q: "Are participation certificates provided?", a: "Yes. Participation certificates will be provided for all shortlisted and attended participants.", color: "green" },
  { q: "Is accommodation available for overnight participants?", a: "Yes. Overnight workspace, resting zones, and basic facilities will be available during the 24-hour sprint.", color: "blue" },
  { q: "Can individual participants join the quiz and web fix events?", a: "Yes. MindRush Quiz Arena and Broken Web Fix Challenge support both solo and team participation.", color: "red" },
];

const NOVA_TIMELINE = [
  { num: 1, time: "09:00 AM", title: "Check-in & Registration", desc: "Team onboarding, badge collection, workspace setup, and networking.", color: "blue" },
  { num: 2, time: "09:30 AM", title: "Opening Ceremony & Rules", desc: "Event briefing, judging criteria, hackathon flow, and important guidelines.", color: "red" },
  { num: 3, time: "10:00 AM", title: "24H Sprint Begins", desc: "Teams start building. Mentors and organizers available throughout the sprint.", color: "yellow" },
  { num: 4, time: "01:00 PM", title: "Lunch Break", desc: "Recharge, network, and prepare for the next sprint phase.", color: "green" },
  { num: 5, time: "07:00 PM", title: "Dinner Break", desc: "Dinner served for all participants before the overnight coding session.", color: "red" },
  { num: 6, time: "08:00 PM – 12:00 AM", title: "Night Sprint Session", desc: "High-focus development phase with mentor checkpoints and technical support.", color: "blue" },
  { num: 7, time: "12:00 AM", title: "Midnight Energy Break", desc: "Snacks, refreshments, and quick recharge before the overnight sprint.", color: "yellow" },
  { num: 8, time: "12:30 AM – 06:00 AM", title: "Overnight Development Sprint", desc: "Continue building, debugging, testing, and refining your solution.", color: "green" },
  { num: 9, time: "06:00 AM", title: "Refreshments + Mentor Review", desc: "Morning refreshments and final mentor guidance before submission.", color: "red" },
  { num: 10, time: "07:00 AM – 09:00 AM", title: "Final Build Push", desc: "Optimize, deploy, and finalize presentations before deadline.", color: "blue" },
  { num: 11, time: "10:00 AM", title: "Submission Deadline", desc: "Final code freeze. All repositories and demos must be submitted.", color: "yellow" },
  { num: 12, time: "10:30 AM", title: "Project Presentations", desc: "Teams present their projects to judges with live demos and Q&A.", color: "green" },
  { num: 13, time: "01:00 PM", title: "Jury Evaluation", desc: "Judges review innovation, technical execution, and impact.", color: "red" },
  { num: 14, time: "02:00 PM", title: "Winners Announcement", desc: "Top teams revealed and grand prizes distributed.", color: "blue" },
  { num: 15, time: "02:30 PM", title: "Closing Ceremony", desc: "Event wrap-up, networking, and official closing remarks.", color: "yellow" },
];

const WEBFIX_TIMELINE = [
  { num: 1, time: "11:00 AM", title: "Challenge Begins", desc: "Teams receive broken website files and challenge instructions.", color: "blue" },
  { num: 2, time: "11:15 AM", title: "Debug Round 1", desc: "Identify layout bugs, UI crashes, and functionality issues.", color: "red" },
  { num: 3, time: "12:00 PM", title: "Responsive Fix Round", desc: "Optimize mobile responsiveness, alignment, and performance fixes.", color: "yellow" },
  { num: 4, time: "12:45 PM", title: "Final Submission", desc: "Submit fixed project files before the challenge deadline.", color: "green" },
  { num: 5, time: "01:00 PM", title: "Evaluation Begins", desc: "Judges review debugging accuracy, responsiveness, and UI quality.", color: "red" },
  { num: 6, time: "05:00 PM", title: "Winners Announcement", desc: "Top teams announced and prizes distributed on stage.", color: "blue" },
];

const MINDRUSH_TIMELINE = [
  { num: 1, time: "02:00 PM", title: "Quiz Arena Opens", desc: "Participants enter the arena and receive quiz instructions.", color: "blue" },
  { num: 2, time: "02:15 PM", title: "Rapid Fire Round", desc: "Fast-paced question battle testing speed and instant decision making.", color: "red" },
  { num: 3, time: "03:00 PM", title: "Logic Battle Round", desc: "Solve tricky logic puzzles, analytical challenges, and IQ tasks.", color: "yellow" },
  { num: 4, time: "03:45 PM", title: "Final Faceoff", desc: "Top contestants compete in the ultimate head-to-head showdown.", color: "green" },
  { num: 5, time: "04:00 PM", title: "Quiz Ends", desc: "Final scores locked and leaderboard rankings finalized.", color: "red" },
  { num: 6, time: "05:00 PM", title: "Winners Announcement", desc: "Champions revealed and prizes distributed on stage.", color: "blue" },
];

function Timeline({ items }) {
  return (
    <div className="timeline">
      {items.map(item => (
        <div key={item.num} className={`timeline-item ${item.color}-border`}>
          <div className={`timeline-number ${item.color}-bg`}>{item.num}</div>
          <div className="timeline-card">
            <div className={`timeline-time ${item.color}-bg`}>{item.time}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ScheduleSection({ title, subtitle, desc, timelineItems, id }) {
  return (
    <section id={id} className="schedule-section">
      <div className="schedule-container">
        <div className="schedule-top">
          <div className="mini-dots">
            <span className="violet"></span>
            <span className="cyan"></span>
            <span className="gold"></span>
            <span className="pink"></span>
          </div>
          <h2>{title}</h2>
          <div className="schedule-line"></div>
          <p>{desc}</p>
        </div>
        <Timeline items={timelineItems} />
      </div>
    </section>
  );
}

export default function HomePage() {
  const [activeFaq, setActiveFaq] = useState(0);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? -1 : index);
  };

  const adminAccess = async (e) => {
    e.preventDefault();
    const enteredUsername = prompt("Enter Admin Username");
    if (!enteredUsername) return;
    const enteredPassword = prompt("Enter Admin Password");
    if (!enteredPassword) return;
    try {
      const adminDoc = await getDoc(doc(db, "admin", "credentials"));
      if (adminDoc.exists()) {
        const adminData = adminDoc.data();
        if (enteredUsername === adminData.username && enteredPassword === adminData.password) {
          sessionStorage.setItem("isAdmin", "true");
          window.location.href = "/admin";
        } else {
          alert("Invalid Username or Password");
        }
      } else {
        alert("Admin credentials not found");
      }
    } catch (error) {
      console.error(error);
      alert("Login Error");
    }
  };

  return (
    <>
      {/* HERO SECTION */}
      <section id="about" className="hero">
        <div className="hero-badge">
          <div className="dots">
            <span className="deep-purple"></span>
            <span className="matte-black"></span>
            <span className="steel-gray"></span>
            <span className="dark-gold"></span>
          </div>
          <p>June 29, 2027 Kuppam Engineering College, Kuppam</p>
        </div>
        <h1 className="running-title">NOVA<br />NEXUS</h1>
        <div className="color-line">
          <span className="deep-purple-bg"></span>
          <span className="black-bg"></span>
          <span className="silver-bg"></span>
          <span className="dark-gold-bg"></span>
        </div>
        <p className="hero-desc">
          Three epic events{' '}
          <span className="blue-text">Hackathon Clash</span>,{' '}
          <span className="green-text">WebBroken Fixes</span>{' '}
          and{' '}
          <span className="purple-text">MindRush</span>{' '}
          Powering Innovation, Creativity and Intelligence.
        </p>
        <div className="hero-buttons">
          <Link to="/register"><button className="primary-btn">Register as Developer</button></Link>
          <Link to="/mentor"><button className="secondary-btn">Apply to Mentor</button></Link>
        </div>
      </section>

      {/* CHALLENGE SECTION */}
      <section className="challenge-section">
        <div className="challenge-container">
          <div className="challenge-top">
            <div className="mini-dots">
              <span className="violet"></span>
              <span className="cyan"></span>
              <span className="gold"></span>
              <span className="pink"></span>
            </div>
            <h2>The Challenge</h2>
            <div className="challenge-line"></div>
            <p>Three high-intensity tech battles designed to test innovation, debugging expertise, coding skills and rapid-fire intelligence through live competition and real-time challenges.</p>
          </div>
          <div className="challenge-grid">
            {[
              { icon: "⚡", color: "blue", title: "Hackathon Clash", desc: "A 24-hour coding showdown where teams build impactful solutions, solve real-world problems and innovate under intense pressure." },
              { icon: "🛠", color: "green", title: "WebBroken Fixes", desc: "A fast-paced debugging arena focused on fixing broken websites, UI flaws and performance issues with precision and speed." },
              { icon: "🧠", color: "purple", title: "MindRush", desc: "The ultimate rapid-fire quiz challenge featuring interactive rounds, logic battles and quick-thinking tasks that test intelligence and strategy." },
              { icon: "🏆", color: "orange", title: "Live Battles & Judging", desc: "Participants compete live before judges where creativity, teamwork, innovation and presentation quality all matter." },
            ].map((card, i) => (
              <div key={i} className="challenge-card">
                <div className={`card-glow ${card.color}-glow`}></div>
                <div className={`card-icon ${card.color}-bg`}>{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <div className={`card-line ${card.color}-light`}></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM STATEMENT SECTION */}
      <section className="problem-section">
        <div className="problem-container">
          <div className="problem-top">
            <div className="mini-dots">
              <span className="violet"></span>
              <span className="cyan"></span>
              <span className="gold"></span>
              <span className="pink"></span>
            </div>
            <h2>The Problem Statement</h2>
            <div className="problem-line"></div>
          </div>
          <div className="problem-box">
            <div className="warning-strip">
              <div className="warning-track">
                CLASSIFIED DATA — REVEALING ON JUNE 29 — ⚠ CLASSIFIED DATA — REVEALING ON JUNE 29 — ⚠ CLASSIFIED DATA — REVEALING ON JUNE 29 —
              </div>
            </div>
            <div className="problem-content">
              <div className="lock-box">🔒</div>
              <h3>Sealed Until Day Zero</h3>
              <p className="problem-desc">
                To guarantee equal footing, the problem statement will be revealed only when the clock strikes <span>9:45 AM</span> on event day. No pre-work. No head starts.
              </p>
              <div className="hint-card hack-card">
                <div className="hint-badge hack-badge">💡 Developer Hint - Hack Sprint</div>
                <p className="problem-desc">
                  Brush up on your <span className="blue-text">Quantum Computing</span>, <span className="green-text">Supply Chain Systems</span>, <span className="red-text">Artificial Intelligence</span>, and <span className="purple-text">Machine Learning</span> skills.
                </p>
              </div>
              <div className="hint-card broken-card">
                <div className="hint-badge broken-badge">💡 Developer Hint - Broken Web Fix</div>
                <p className="problem-desc">
                  You'll need strong <span className="blue-text">Frontend Debugging</span>, <span className="green-text">Responsive Design</span>, <span className="red-text">JavaScript Problem Solving</span>, and <span className="purple-text">UI Fixing Skills</span>.
                </p>
              </div>
              <div className="hint-card quiz-card">
                <div className="hint-badge quiz-badge">💡 Developer Hint - MindRush Quiz</div>
                <p className="problem-desc">
                  Based on your profile, prepare for <span className="blue-text">Rapid-Fire Questions</span>, <span className="green-text">Logic Battles</span>, <span className="red-text">Strategy Challenges</span>, and <span className="purple-text">Quick Thinking Tasks</span>.
                </p>
              </div>
            </div>
            <div className="warning-strip">
              <div className="warning-track">
                CLASSIFIED DATA — REVEALING ON JUNE 29 — ⚠ CLASSIFIED DATA — REVEALING ON JUNE 29 — ⚠ CLASSIFIED DATA — REVEALING ON JUNE 29 —
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCHEDULES */}
      <ScheduleSection id="schedule" title={<>Run of Show:<br />Nova Nexus 24H Sprint</>} desc="24 hours. Zero limits. Build, innovate, and survive the ultimate sprint." timelineItems={NOVA_TIMELINE} />
      <ScheduleSection title="Broken Web Fix Challenge" desc="Debug. Repair. Dominate. Fix the broken web before time runs out." timelineItems={WEBFIX_TIMELINE} />
      <ScheduleSection title={<>MindRush<br />Quiz Arena</>} desc="Speed. Logic. Strategy. Only the sharpest minds survive the arena." timelineItems={MINDRUSH_TIMELINE} />

      {/* PRIZES SECTION */}
      <section id="prizes" className="prizes-section">
        <div className="prizes-container">
          <div className="prizes-top">
            <div className="mini-dots">
              <span className="violet"></span><span className="cyan"></span><span className="gold"></span><span className="pink"></span>
            </div>
            <h2>Prizes & Perks</h2>
            <div className="prizes-line"></div>
            <p>Compete across multiple arenas, unlock exclusive rewards, and earn recognition among the best innovators.</p>
          </div>
          <div className="prizes-grid">
            <div className="prize-card">
              <div className="prize-left yellow-bg"><div className="prize-icon">🚀</div><h3>Nova Nexus 24H Sprint</h3></div>
              <div className="prize-right"><h4>Grand Rewards</h4><p><strong>1st Prize ₹15,000 + Premium Kits</strong><br />Outsmart. Outbuild. Outlast.<br /><strong>2nd Prize ₹10,000 + Swag Kits</strong><br />One brilliant build away from the crown.<br /><strong>3rd Prize ₹5,000 + Certificates</strong><br />Strong execution. Smart innovation.<br /><strong>Participation Certificates</strong><br />Every team receives official recognition.</p></div>
            </div>
            <div className="prize-card">
              <div className="prize-left blue-bg"><div className="prize-icon">🧠</div><h3>MindRush Quiz Arena</h3></div>
              <div className="prize-right"><h4>Quiz Rewards</h4><p><strong>Quiz Champion ₹3,000</strong><br />Think faster than everyone else.<br /><strong>Logic Master ₹2,000</strong><br />Crack the toughest puzzles.<br /><strong>Fastest Thinker Award</strong><br />Lightning-fast decision making.<br /><strong>Participation Certificates</strong></p></div>
            </div>
            <div className="prize-card">
              <div className="prize-left green-bg"><div className="prize-icon">🛠</div><h3>Broken Web Fix</h3></div>
              <div className="prize-right"><h4>Arena Rewards</h4><p><strong>Winner ₹4,000</strong><br />Fix the chaos, crush the bugs.<br /><strong>Runner-Up ₹2,500</strong><br />One clean solution away from victory.<br />🎖 <strong>Best UI Fix Award</strong><br /><strong>Participation Certificates</strong></p></div>
            </div>
            <div className="prize-card">
              <div className="prize-left red-bg"><div className="prize-icon">🎁</div><h3>Event Perks</h3></div>
              <div className="prize-right"><h4>Builder Benefits</h4><p>Food & Refreshments Throughout Event<br />Official Community Swag & Kits<br />Networking With Developers & Mentors</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* MENTORS SECTION */}
      <section id="mentors" className="mentors-section">
        <div className="mentors-container">
          <div className="mentors-top">
            <div className="mentors-left">
              <div className="mini-dots"><span className="violet"></span><span className="cyan"></span><span className="gold"></span><span className="pink"></span></div>
              <h2>Mentors & Jury</h2>
              <div className="mentors-line"></div>
              <p>We are searching for passionate mentors, industry professionals, and tech enthusiasts to guide, inspire, and support participants throughout the event.</p>
            </div>
            <div className="mentor-cta">
              <p>Mentor lineup updating soon.</p>
              <Link to="/mentor"><button>Register as a Mentor!</button></Link>
            </div>
          </div>
          <div className="mentors-grid">
            {[
              { color: 'blue', bg: 'blue-bg' },
              { color: 'blue', bg: 'dark-blue' },
              { color: 'green', bg: 'green-bg' },
            ].map((m, i) => (
              <div key={i} className="mentor-card">
                <div className={`mentor-preview ${m.color}-soft`}>
                  <div className={`mentor-avatar ${m.bg}`}>⏳</div>
                  <span>Coming Soon</span>
                </div>
                <div className="mentor-info">
                  <div className={`mentor-tag ${m.bg}`}>Coming Soon</div>
                  <div className="skeleton skeleton-lg"></div>
                  <div className="skeleton skeleton-sm"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LOCATION SECTION */}
      <section id="location" className="location-section">
        <div className="location-top">
          <div className="mini-dots"><span className="violet"></span><span className="cyan"></span><span className="gold"></span><span className="pink"></span></div>
          <h2>Location & Logistics</h2>
          <div className="location-line"></div>
          <p>Everything you need to find the event easily and plan your arrival.</p>
        </div>
        <div className="location-container">
          <div className="location-left">
            <div className="location-cards">
              <div className="location-card">
                <div className="location-icon yellow-bg">📍</div>
                <div className="location-content"><h3>Kuppam Engineering College</h3><p>KES Nagar, Kuppam, Chittoor District, Andhra Pradesh, 517425</p></div>
              </div>
              <div className="location-card">
                <div className="location-icon green-bg">📶</div>
                <div className="location-content"><h3>Unrestricted Network</h3><p>Tested and validated guest Wi-Fi with no corporate firewalls.</p></div>
              </div>
              <div className="location-card">
                <div className="location-icon red-bg">⚡</div>
                <div className="location-content"><h3>Dedicated Power</h3><p>Heavy duty extensions for simultaneous laptop charging.</p></div>
              </div>
              <a href="https://www.google.com/maps/search/?api=1&query=Kuppam+Engineering+College" target="_blank" rel="noreferrer" className="direction-btn">🗺 Get Directions</a>
            </div>
          </div>
          <div className="location-map">
            <iframe src="https://www.google.com/maps?q=Kuppam+Engineering+College&output=embed" allowFullScreen="" loading="lazy" title="Map"></iframe>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="faq-section">
        <div className="faq-container">
          <div className="faq-top">
            <div className="mini-dots"><span className="violet"></span><span className="cyan"></span><span className="gold"></span><span className="pink"></span></div>
            <h2>FAQ</h2>
            <p>Everything you need to know about Nova Nexus, MindRush Quiz Arena, and Broken Web Fix.</p>
          </div>
          <div className="faq-list">
            {FAQ_DATA.map((faq, i) => (
              <div key={i} className={`faq-item faq-${faq.color} ${activeFaq === i ? 'active' : ''}`}>
                <div className="faq-question" onClick={() => toggleFaq(i)}>
                  <h3>{faq.q}</h3>
                  <button className="faq-toggle">{activeFaq === i ? '×' : '+'}</button>
                </div>
                <div className="faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADMIN ACCESS */}
      <div style={{ display: 'none' }}>
        <a href="/admin" id="adminAccess" onClick={adminAccess}>Built by Demon!</a>
      </div>
    </>
  );
}
