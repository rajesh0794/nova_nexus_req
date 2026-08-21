import { useState } from 'react';

export default function Footer() {
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (e) => {
    e.preventDefault();
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  return (
    <>
      <footer className="footer-section">
        <br />
        <div className="footer-premium-line">
          <span className="purple"></span>
          <span className="pink"></span>
          <span className="orange"></span>
          <span className="cyan"></span>
        </div>
        <div className="footer-container">
          <div className="footer-left">
            <h2>Nova Nexus'Arena 2027</h2>
            <p>'Crafted by Engineering Minds! <br /></p>
            <p>
              Driven by passionate engineering aspirants, innovators, and creators from across campuses,
              this event is built to unite students who are ready to learn, compete, and build the future together!
            </p>
            <div className="footer-socials">
              <a href="#" className="social-logo"><img src="/assets/footer/instagram.png" alt="Instagram" /></a>
              <a href="#" className="social-logo"><img src="/assets/footer/github.png" alt="GitHub" /></a>
              <a href="#" className="social-logo"><img src="/assets/footer/whatsapp0.png" alt="WhatsApp" /></a>
            </div>
          </div>
          <div className="footer-right">
            <div className="footer-column">
              <div className="footer-heading"><h4>Event Details</h4></div>
              <a href="#" onClick={showToast}>About the Event</a>
              <a href="#" onClick={showToast}>Download Schedule</a>
              <a href="#" onClick={showToast}>Shortlist criteria</a>
              <a href="#" onClick={showToast}>Judging criteria</a>
            </div>
            <div className="footer-column">
              <div className="footer-heading"><h4>Legal & Contact</h4></div>
              <a href="#" onClick={showToast}>Download Brochure</a>
              <a href="#" onClick={showToast}>Download Official Rulebook</a>
              <a href="#" onClick={showToast}>Contact Team</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2027 Tech-Nexus 2027 All rights reserved.</p>
          <div className="footer-built">
            <a href="#" onClick={showToast} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Built by Demon!</a>
          </div>
        </div>
      </footer>
      <div id="notificationToast" className={`notification-toast ${toastVisible ? 'show' : ''}`}>
        we'll update soon
      </div>
    </>
  );
}
