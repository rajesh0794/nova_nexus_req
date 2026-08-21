import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';

export default function SuccessPage() {
  const [searchParams] = useSearchParams();
  const applicationId = searchParams.get('applicationId');
  const eventName = searchParams.get('eventName') || 'Nova Nexus 24H Sprint';

  useEffect(() => {
    // Confetti
    const colors = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
    function burst(ox, oy, count, spread) {
      confetti({ particleCount: count, spread, origin: { x: ox, y: oy }, colors, ticks: 220, gravity: 0.9, scalar: 1.1, drift: 0.1, shapes: ["square", "circle"] });
    }
    burst(0.5, 0.4, 100, 90);
    setTimeout(() => { burst(0.2, 0.5, 60, 55); burst(0.8, 0.5, 60, 55); }, 300);
    setTimeout(() => { burst(0.1, 0.2, 50, 40); burst(0.9, 0.2, 50, 40); }, 600);
    setTimeout(() => { burst(0.5, 0.3, 80, 120); }, 900);
    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 200;
      const opacity = Math.max(0, 1 - elapsed / 3000);
      confetti({ particleCount: Math.floor(12 * opacity), spread: 70, origin: { x: Math.random(), y: 0 }, colors, ticks: 180, gravity: 1.1, scalar: 0.9, drift: 0.2, shapes: ["square", "circle"] });
      if (elapsed >= 3000) clearInterval(interval);
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = () => {
    if (applicationId) {
      navigator.clipboard.writeText(applicationId).then(() => {
        const btn = document.getElementById('copyBtn');
        if (btn) { btn.innerText = 'Copied'; setTimeout(() => { btn.innerText = 'Copy'; }, 2000); }
      });
    }
  };

  return (
    <section className="success-section">
      <div className="success-card">
        <div className="success-top-line"></div>
        <div className="success-icon">✓</div>
        <h1>Your Team Has Entered The Arena</h1>
        <p className="success-desc">
          Your registration has been securely received and added to our review pipeline.
          Our team will carefully evaluate your application and shortlisted teams will receive confirmation through email shortly.
        </p>
        <p className="success-event">
          Event: <strong id="successEventName">{eventName}</strong>
        </p>
        <div className="application-highlight">
          <span>APPLICATION ID</span>
          <div className="application-id-wrapper">
            <h2 id="applicationIdText">{applicationId || '--'}</h2>
            <button id="copyBtn" onClick={copyToClipboard} disabled={!applicationId}>Copy</button>
          </div>
        </div>
        <div className="important-note">
          Your application has been securely recorded.<br /><br />
          Keep your Application ID safe and stay tuned to your inbox for shortlist announcements, participation updates, and final event instructions.
        </div>
        <div className="mail-info">
          A confirmation email has been queued for your registered email address.
        </div>
        <div className="next-steps">
          <h3>What Happens Next?</h3>
          <ul>
            <li>Registration Review</li>
            <li>Shortlist Evaluation</li>
            <li>Shortlist confirmation shared via email</li>
          </ul>
        </div>
        <div className="success-actions">
          <Link to="/" className="primary-btn">Back to Home</Link>
          <Link to="/register" className="secondary-btn">Submit Another Response</Link>
        </div>
      </div>
    </section>
  );
}
