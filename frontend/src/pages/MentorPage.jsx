import { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import confetti from 'canvas-confetti';

function generateMentorId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MN-${result}`;
}

export default function MentorPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState('');
  const [mentorName, setMentorName] = useState('');
  const [mentorRole, setMentorRole] = useState('');

  const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

  const getField = (id) => document.getElementById(id)?.value?.trim() || "";
  const getCheckedValues = (name) => Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(i => i.value);
  const getFirstChecked = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!e.target.checkValidity()) { e.target.reportValidity(); return; }
    setSubmitting(true);

    try {
      const id = generateMentorId();
      const mentorData = {
        applicationId: id,
        type: "mentor",
        event: "mentor2027",
        status: { application: "under_review", shortlist: "pending", onboarding: "pending" },
        personal: {
          fullName: getField("mentorFullName"),
          email: getField("mentorEmail"),
          phone: getField("mentorPhone"),
          city: getField("mentorCity"),
          organization: getField("mentorOrg"),
          designation: getField("mentorDesignation")
        },
        technical: {
          skills: getField("mentorSkills"),
          yearsOfExperience: getField("mentorExperience"),
          expertise: getField("mentorExpertise"),
          previousExperience: getField("mentorPrevExp")
        },
        preferences: {
          role: getFirstChecked("mentorRole"),
          tracks: getCheckedValues("mentorTrack"),
          availability: getFirstChecked("mentorAvailability")
        },
        portfolio: {
          linkedin: getField("mentorLinkedin"),
          github: getField("mentorGithub"),
          portfolio: getField("mentorPortfolio")
        },
        confirmation: {
          accurateInfo: !!document.getElementById("mentorConfirmAccurate")?.checked,
          codeOfConduct: !!document.getElementById("mentorConfirmConduct")?.checked,
          subjectToReview: !!document.getElementById("mentorConfirmReview")?.checked,
          consentContact: !!document.getElementById("mentorConfirmContact")?.checked
        },
        meta: { source: "website", version: "1.0" }
      };

      await setDoc(doc(db, "mentors", "mentor2027", "applications", id), mentorData);
      console.log("✅ Mentor Application Saved:", id);

      try {
        const sheetRow = JSON.parse(JSON.stringify(mentorData));
        sheetRow.submittedAt = new Date().toISOString();
        await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sheetRow)
        });
      } catch (err) { console.error("❌ Mentor Sheets Sync Failed:", err); }

      setApplicationId(id);
      setMentorName(mentorData.personal.fullName);
      setMentorRole(mentorData.preferences.role || "Mentor");
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });

      const colors = ["#7C3AED", "#EC4899", "#FBBC05", "#34A853"];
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
    } catch (error) {
      console.error("❌ Mentor Submission Failed:", error);
      alert("Submission failed. Please try again.");
      setSubmitting(false);
    }
  };

  const copyId = () => {
    navigator.clipboard.writeText(applicationId).then(() => {
      const btn = document.getElementById("mentorCopyBtn");
      if (btn) { btn.textContent = "Copied!"; setTimeout(() => { btn.textContent = "Copy ID"; }, 2000); }
    });
  };

  return (
    <>
      <section className="register-hero">
        <div className="register-content">
          <div className="register-breadcrumb">
            <Link to="/">Home</Link><span>/</span><Link to="/register">Register</Link><span>/</span><strong>Apply as Mentor</strong>
          </div>
          <h1>Mentor Application</h1>
          <h2>Guide. Inspire. Shape the Future.</h2>
          <p className="event-info"><strong>Event:</strong> Nova Nexus 2027 · <strong>Date:</strong> June 29, 2027</p>
          <p className="event-dates">Applications close <strong>June 15, 2027</strong> · Confirmations by <strong>June 20, 2027</strong></p>
          <p className="event-note">Submitting this form does not guarantee selection. Selected mentors will be contacted via email.</p>
        </div>
      </section>

      {!submitted ? (
        <section className="mentor-form-section" id="form">
          <div className="mentor-form-container">
            <form id="mentor-form" onSubmit={handleSubmit}>
              <div className="mentor-form-header">
                <div className="mentor-header-line"></div>
                <h2>Mentor Registration</h2>
                <p>Complete all sections to submit your mentor application.</p>
              </div>

              <div className="mentor-form-block">
                <h3>Section 1 · Personal Details</h3>
                <div className="input-group"><label>Full Name <span>*</span></label><input type="text" id="mentorFullName" placeholder="John Doe" required /></div>
                <div className="input-group"><label>Email Address <span>*</span></label><input type="email" id="mentorEmail" placeholder="example@gmail.com" required /></div>
                <div className="input-group"><label>Phone Number <span>*</span></label><input type="tel" id="mentorPhone" placeholder="+91 9876543210" required /></div>
                <div className="input-group"><label>City / State <span>*</span></label><input type="text" id="mentorCity" placeholder="City, State" required /></div>
                <div className="input-group"><label>Current Organization / Company <span>*</span></label><input type="text" id="mentorOrg" placeholder="Company / Institution" required /></div>
                <div className="input-group"><label>Designation / Role <span>*</span></label><input type="text" id="mentorDesignation" placeholder="Senior Engineer / Professor" required /></div>
              </div>

              <div className="mentor-form-block">
                <h3>Section 2 · Technical Background</h3>
                <div className="input-group"><label>Technical Skills <span>*</span></label><small>List your primary technical skills and tools.</small><input type="text" id="mentorSkills" placeholder="React, AI/ML, Cloud, UI/UX, DevOps" required /></div>
                <div className="input-group"><label>Years of Experience <span>*</span></label><input type="text" id="mentorExperience" placeholder="5+ Years" required /></div>
                <div className="input-group"><label>Area of Expertise <span>*</span></label><small>Describe your domain expertise in detail.</small><textarea id="mentorExpertise" rows="4" placeholder="Describe your expertise..." required></textarea></div>
                <div className="input-group"><label>Previous Mentoring / Judging Experience</label><small>Hackathons, workshops, or events you have mentored or judged.</small><textarea id="mentorPrevExp" rows="3" placeholder="e.g. Judged at Smart India Hackathon 2024..."></textarea></div>
              </div>

              <div className="mentor-form-block">
                <h3>Section 3 · Event Preferences</h3>
                <div className="input-group"><label>Preferred Mentoring Role <span>*</span></label><div className="checkbox-grid">
                  <label className="checkbox-item"><input type="radio" name="mentorRole" value="Technical Mentor" required /> Technical Mentor</label>
                  <label className="checkbox-item"><input type="radio" name="mentorRole" value="Judge" /> Judge</label>
                  <label className="checkbox-item"><input type="radio" name="mentorRole" value="Both Mentor & Judge" /> Both Mentor & Judge</label>
                </div></div>
                <div className="input-group"><label>Preferred Event Track <span>*</span></label><div className="checkbox-grid">
                  <label className="checkbox-item"><input type="checkbox" name="mentorTrack" value="Nova Nexus 24H Sprint" /> Nova Nexus 24H Sprint</label>
                  <label className="checkbox-item"><input type="checkbox" name="mentorTrack" value="Broken Web Fix Challenge" /> Broken Web Fix Challenge</label>
                  <label className="checkbox-item"><input type="checkbox" name="mentorTrack" value="MindRush Quiz Arena" /> MindRush Quiz Arena</label>
                </div></div>
                <div className="input-group"><label>Availability <span>*</span></label><div className="checkbox-grid">
                  <label className="checkbox-item"><input type="radio" name="mentorAvailability" value="Full Event (June 29)" required /> Full Event (June 29)</label>
                  <label className="checkbox-item"><input type="radio" name="mentorAvailability" value="Morning Session Only" /> Morning Session Only</label>
                  <label className="checkbox-item"><input type="radio" name="mentorAvailability" value="Afternoon Session Only" /> Afternoon Session Only</label>
                </div></div>
              </div>

              <div className="mentor-form-block">
                <h3>Section 4 · Portfolio & Profiles</h3>
                <div className="input-group"><label>LinkedIn Profile <span>*</span></label><input type="url" id="mentorLinkedin" placeholder="https://linkedin.com/in/username" required /></div>
                <div className="input-group"><label>GitHub Profile</label><input type="url" id="mentorGithub" placeholder="https://github.com/username" /></div>
                <div className="input-group"><label>Portfolio / Website</label><input type="url" id="mentorPortfolio" placeholder="https://yourportfolio.com" /></div>
              </div>

              <div className="mentor-form-block">
                <h3>Section 5 · Confirmation</h3>
                <div className="checkbox-grid">
                  <label className="checkbox-item"><input type="checkbox" id="mentorConfirmAccurate" required /> I confirm all information provided is accurate.</label>
                  <label className="checkbox-item"><input type="checkbox" id="mentorConfirmConduct" required /> I agree to uphold the event's code of conduct.</label>
                  <label className="checkbox-item"><input type="checkbox" id="mentorConfirmReview" required /> I understand selection is subject to review.</label>
                  <label className="checkbox-item"><input type="checkbox" id="mentorConfirmContact" required /> I consent to being contacted for onboarding.</label>
                </div>
                <button type="submit" className="mentor-submit-btn" id="mentorSubmitBtn" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Mentor Application"}
                </button>
              </div>
            </form>
          </div>
        </section>
      ) : (
        <section className="mentor-success-section" id="mentorSuccessSection" style={{ display: 'flex' }}>
          <div className="mentor-success-card">
            <div className="mentor-success-top-line"></div>
            <div className="mentor-success-icon">✓</div>
            <h1>Application Submitted!</h1>
            <p className="mentor-success-desc">Thank you for applying as a mentor for Nova Nexus 2027. Our team will review your application.</p>
            <div className="mentor-app-highlight">
              <span>Your Application ID</span>
              <div className="mentor-app-id-wrapper">
                <h2>{applicationId}</h2>
                <button id="mentorCopyBtn" onClick={copyId}>Copy ID</button>
              </div>
            </div>
            <div className="mentor-success-details">
              <div className="mentor-detail-box"><span className="mentor-detail-label">Name</span><span className="mentor-detail-value">{mentorName}</span></div>
              <div className="mentor-detail-box"><span className="mentor-detail-label">Role</span><span className="mentor-detail-value">{mentorRole}</span></div>
              <div className="mentor-detail-box"><span className="mentor-detail-label">Status</span><span className="mentor-detail-value mentor-status-badge">Under Review</span></div>
            </div>
            <div className="mentor-important-note">⚠ Save your Application ID. You will need it to track your application status.</div>
            <div className="mentor-success-actions">
              <Link to="/" className="mentor-action-btn mentor-action-primary">Back to Home</Link>
              <Link to="/register" className="mentor-action-btn mentor-action-secondary">Register as Participant</Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
