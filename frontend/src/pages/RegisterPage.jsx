import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { sanitizeStr, sanitizeUrl, sanitizeEmail, sanitizePhone, sanitizeObject, generateCsrfToken, validateCsrfToken, checkRateLimit } from '../utils/sanitize';

function generateId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 10; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function RegisterPage() {
  const [selectedEvent, setSelectedEvent] = useState('nova');
  const [submitting, setSubmitting] = useState(false);
  const csrfRef = useRef(generateCsrfToken());

  const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

  const eventKey = selectedEvent === 'webfix' ? 'webFix2027'
    : selectedEvent === 'mindrush' ? 'mindRush2027'
    : 'hackSprint2027';

  const generateApplicationId = async (key) => {
    let idExists = true;
    let result = "";
    while (idExists) {
      result = `NX-${generateId()}`;
      const docRef = doc(db, "events", key, "registrations", result);
      const docSnap = await getDoc(docRef);
      idExists = docSnap.exists();
    }
    return result;
  };

  const getCheckedValues = (name) => {
    return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(i => sanitizeStr(i.value, 200));
  };

  const getFirstCheckedValue = (name) => {
    const val = document.querySelector(`input[name="${name}"]:checked`)?.value || "";
    return sanitizeStr(val, 200);
  };

  const getFieldValue = (id) => {
    const el = document.getElementById(id);
    if (!el) return "";
    const val = el.value || "";
    if (el.type === "email") return sanitizeEmail(val);
    if (el.type === "url") return sanitizeUrl(val);
    if (el.type === "tel") return sanitizePhone(val);
    return sanitizeStr(val);
  };

  const buildNovaData = (applicationId) => ({
    applicationId,
    event: eventKey,
    status: "pending",
    submittedAt: serverTimestamp(),
    team: {
      teamName: getFieldValue("teamName"),
      domain: getFieldValue("teamDomain"),
      teamSize: String(1 + [getFieldValue("member1Name"), getFieldValue("member2Name"), getFieldValue("member3Name")].filter(n => n !== "").length)
    },
    leader: {
      fullName: getFieldValue("leaderName"),
      email: getFieldValue("leaderEmail"),
      primaryPhone: getFieldValue("leaderPhone"),
      alternatePhone: getFieldValue("leaderAltPhone"),
      college: getFieldValue("leaderCollege"),
      year: getFieldValue("leaderYear"),
      city: getFieldValue("leaderCity"),
      github: getFieldValue("leaderGithub"),
      linkedin: getFieldValue("leaderLinkedin")
    },
    members: [
      { name: getFieldValue("member1Name"), email: getFieldValue("member1Email"), github: getFieldValue("member1Github") },
      { name: getFieldValue("member2Name"), email: getFieldValue("member2Email"), github: getFieldValue("member2Github") },
      { name: getFieldValue("member3Name"), email: getFieldValue("member3Email"), github: getFieldValue("member3Github") }
    ].filter(m => m.name !== ""),
    meta: { createdAt: serverTimestamp(), updatedAt: serverTimestamp(), source: "website", version: "1.0" },
    flags: { shortlisted: false, winner: false, checkedIn: false },
    technicalReadiness: {
      primarySkills: getFieldValue("primarySkills"),
      techStack: getFieldValue("techStack"),
      experience: getFieldValue("experience"),
      cloudExperience: getFieldValue("cloudExperience"),
      preferredDomain: getFieldValue("preferredDomain"),
      teamStrength: getFieldValue("teamStrength")
    },
    buildExecution: {
      executionPlan: getFieldValue("executionPlan"),
      developmentWorkflow: getFieldValue("developmentWorkflow"),
      developmentEnvironment: getFieldValue("developmentEnvironment"),
      deploymentStrategy: getFieldValue("deploymentStrategy"),
      apiExperience: getFieldValue("apiExperience"),
      hackathonExperience: getFieldValue("hackathonExperience"),
      rapidExecution: getFieldValue("rapidExecution"),
      commitAvailability: !!document.getElementById("commitAvailability")?.checked,
      commitParticipation: !!document.getElementById("commitParticipation")?.checked,
      commitRules: !!document.getElementById("commitRules")?.checked
    },
    finalAcknowledgement: {
      projectVision: getFieldValue("projectVision"),
      teamDeclaration: getFieldValue("teamDeclaration"),
      agreeRules: !!document.getElementById("agreeRules")?.checked,
      aiAcknowledgement: !!document.getElementById("aiAcknowledgement")?.checked,
      understandSelection: !!document.getElementById("understandSelection")?.checked
    }
  });

  const buildWebfixData = (applicationId) => ({
    applicationId,
    event: eventKey,
    status: { registration: "pending", shortlist: "pending" },
    submittedAt: serverTimestamp(),
    participant: {
      participationType: getFirstCheckedValue("participationType"),
      teamSize: getFirstCheckedValue("teamSize"),
      teamName: getFieldValue("participantName")
    },
    leader: {
      fullName: getFieldValue("leaderNameBroken"),
      email: getFieldValue("leaderEmailBroken"),
      phone: getFieldValue("leaderPhoneBroken"),
      organization: getFieldValue("leaderCollegeBroken"),
      location: getFieldValue("leaderCityBroken"),
      github: getFieldValue("leaderGithubBroken"),
      portfolio: getFieldValue("leaderLinkedinBroken")
    },
    members: [
      { name: getFieldValue("member2NameBroken"), email: getFieldValue("member2EmailBroken") },
      { name: getFieldValue("member3NameBroken"), email: getFieldValue("member3EmailBroken") }
    ].filter(m => m.name !== ""),
    technicalReadiness: {
      primarySkills: getCheckedValues("primarySkillSet"),
      developmentEnvironment: getCheckedValues("preferredEnvironment"),
      experience: getCheckedValues("previousExperience"),
      debuggingConfidence: getFirstCheckedValue("debuggingConfidence")
    },
    participation: {
      mode: getFirstCheckedValue("participationMode"),
      availability: !!document.getElementById("availability")?.checked
    },
    finalConfirmation: {
      agreeRules: !!document.getElementById("agreeRules")?.checked,
      understandShortlisting: !!document.getElementById("understandSelection")?.checked
    },
    meta: { source: "website", version: "1.0" }
  });

  const buildMindrushData = (applicationId) => ({
    applicationId,
    event: eventKey,
    eventName: "MindRush Quiz Challenge",
    status: { registration: "pending", shortlist: "pending" },
    submittedAt: serverTimestamp(),
    participant: {
      participationType: getFirstCheckedValue("mindrushParticipationType"),
      teamSize: getFirstCheckedValue("mindrushTeamSize"),
      teamName: getFieldValue("mindrushTeamName")
    },
    leader: {
      fullName: getFieldValue("mindrushLeaderName"),
      email: getFieldValue("mindrushLeaderEmail"),
      phone: getFieldValue("mindrushLeaderPhone"),
      organization: getFieldValue("mindrushLeaderCollege"),
      location: getFieldValue("mindrushLeaderCity"),
      portfolio: getFieldValue("mindrushLeaderLinkedin")
    },
    members: [
      { name: getFieldValue("mindrushMember2Name"), email: getFieldValue("mindrushMember2Email") }
    ].filter(m => m.name !== ""),
    quizProfile: {
      preferredCategory: getCheckedValues("quizCategory"),
      skillConfidence: getFirstCheckedValue("quizSkillConfidence"),
      previousExperience: getCheckedValues("quizExperience"),
      problemSolvingAbility: getFirstCheckedValue("fastProblemSolving")
    },
    challengeReadiness: {
      participationMode: getFirstCheckedValue("quizParticipationMode"),
      deviceAvailability: getCheckedValues("deviceAvailability"),
      teamCollaborationStyle: getCheckedValues("collaborationStyle"),
      availabilityConfirmation: !!document.getElementById("mindrushAvailability")?.checked
    },
    funSection: {
      quizFuel: getCheckedValues("quizSurvivalFuel"),
      lastFiveSeconds: getCheckedValues("quizTimerBehavior")
    },
    finalConfirmation: {
      agreeRules: !!document.getElementById("mindrushFinalAgreement")?.checked,
      understandDecisions: !!document.getElementById("mindrushOrganizerFinal")?.checked
    },
    meta: { source: "website", version: "1.0" }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCsrfToken(csrfRef.current)) {
      alert("Security check failed. Please refresh the page and try again.");
      return;
    }
    if (!checkRateLimit("form_submit", 3, 60000)) {
      alert("Too many submissions. Please wait a moment before trying again.");
      return;
    }

    setSubmitting(true);
    try {
      const applicationId = await generateApplicationId(eventKey);
      let data;
      if (selectedEvent === 'webfix') data = buildWebfixData(applicationId);
      else if (selectedEvent === 'mindrush') data = buildMindrushData(applicationId);
      else data = buildNovaData(applicationId);

      await setDoc(
        doc(collection(db, "events", eventKey, "registrations"), applicationId),
        sanitizeObject(data)
      );

      console.log("✅ Firestore Save Success:", applicationId);

      const eventNameMap = { webfix: "Broken Web Fix Challenge", mindrush: "MindRush Quiz Challenge", nova: "Nova Nexus 24H Sprint" };
      const eventName = eventNameMap[selectedEvent] || "Nova Nexus 24H Sprint";

      try {
        const sheetRow = JSON.parse(JSON.stringify(data));
        sheetRow.submittedAt = new Date().toISOString();
        if (sheetRow.meta) {
          sheetRow.meta.createdAt = new Date().toISOString();
          sheetRow.meta.updatedAt = new Date().toISOString();
        }
        await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sheetRow)
        });
      } catch (err) {
        console.error("❌ Google Sheets Sync Failed:", err);
      }

      window.location.href = `/success?applicationId=${applicationId}&eventName=${encodeURIComponent(eventName)}`;
    } catch (error) {
      console.error("❌ Submission Failed:", error);
      alert("Submission Failed");
      setSubmitting(false);
    }
  };

  const renderNovaForm = () => (
    <div id="nova24sprintSection">
      <div className="form-block">
        <h3>SECTION 1 · TEAM IDENTITY</h3>
        <p className="section-desc">Register your team for the Nova Nexus 24H Sprint hackathon.</p>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-grid">
            <div className="input-group full-width"><label>Team Name <span>*</span></label><input type="text" id="teamName" placeholder="Team Nova" required /></div>
            <div className="input-group full-width"><label>Preferred Domain <span>*</span></label>
              <select id="teamDomain" required><option value="">Select Domain</option><option value="AI">AI</option><option value="Web Dev">Web Dev</option><option value="Blockchain">Blockchain</option><option value="Cloud">Cloud</option><option value="Cybersecurity">Cybersecurity</option><option value="IoT">IoT</option><option value="Open Innovation">Open Innovation</option></select>
            </div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <h4>Team Leader Details</h4>
          <div className="input-grid">
            <div className="input-group full-width"><label>Full Name <span>*</span></label><input type="text" id="leaderName" placeholder="John Doe" required /></div>
            <div className="input-group full-width"><label>Email Address <span>*</span></label><input type="email" id="leaderEmail" placeholder="example@gmail.com" required /></div>
            <div className="input-group full-width"><label>Primary Phone <span>*</span></label><input type="tel" id="leaderPhone" placeholder="+91 9876543210" required /></div>
            <div className="input-group full-width"><label>Alternate Phone</label><input type="tel" id="leaderAltPhone" placeholder="+91 9876543210" /></div>
            <div className="input-group full-width"><label>College / Organization <span>*</span></label><input type="text" id="leaderCollege" placeholder="Institution" required /></div>
            <div className="input-group full-width"><label>Year of Study <span>*</span></label><select id="leaderYear" required><option value="">Select</option><option value="1st Year">1st Year</option><option value="2nd Year">2nd Year</option><option value="3rd Year">3rd Year</option><option value="4th Year">4th Year</option><option value="Graduate">Graduate</option><option value="Postgraduate">Postgraduate</option></select></div>
            <div className="input-group full-width"><label>City <span>*</span></label><input type="text" id="leaderCity" placeholder="City" required /></div>
            <div className="input-group full-width"><label>GitHub Profile</label><input type="url" id="leaderGithub" placeholder="https://github.com/username" /></div>
            <div className="input-group full-width"><label>LinkedIn Profile</label><input type="url" id="leaderLinkedin" placeholder="https://linkedin.com/in/username" /></div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <h4>Team Members (Up to 3)</h4>
          {[1, 2, 3].map(i => (
            <div key={i} className="input-grid">
              <div className="input-group"><label>Member {i} Name</label><input type="text" id={`member${i}Name`} placeholder={`Member ${i} Name`} /></div>
              <div className="input-group"><label>Member {i} Email</label><input type="email" id={`member${i}Email`} placeholder="example@gmail.com" /></div>
              <div className="input-group"><label>Member {i} GitHub</label><input type="url" id={`member${i}Github`} placeholder="https://github.com/username" /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-block">
        <h3>SECTION 2 · TECHNICAL READINESS</h3>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-group"><label>Primary Skills <span>*</span></label><textarea id="primarySkills" rows="3" placeholder="React, Node.js, Python, AI/ML..." required></textarea></div>
          <div className="input-group"><label>Tech Stack <span>*</span></label><textarea id="techStack" rows="3" placeholder="MERN, Django, FastAPI..." required></textarea></div>
          <div className="input-group"><label>Previous Experience <span>*</span></label><textarea id="experience" rows="3" placeholder="Describe your experience..." required></textarea></div>
          <div className="input-group"><label>Cloud Experience</label><textarea id="cloudExperience" rows="2" placeholder="AWS, GCP, Firebase..."></textarea></div>
          <div className="input-group"><label>Preferred Domain</label><input type="text" id="preferredDomain" placeholder="AI, Web Dev, Cloud..." /></div>
          <div className="input-group"><label>Team Strength</label><textarea id="teamStrength" rows="2" placeholder="What makes your team strong?"></textarea></div>
        </div>
      </div>
      <div className="form-block">
        <h3>SECTION 3 · BUILD EXECUTION</h3>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-group"><label>Execution Plan</label><textarea id="executionPlan" rows="3" placeholder="How will you approach the 24h sprint?"></textarea></div>
          <div className="input-group"><label>Development Workflow</label><input type="text" id="developmentWorkflow" placeholder="Git, CI/CD, Agile..." /></div>
          <div className="input-group"><label>Development Environment</label><input type="text" id="developmentEnvironment" placeholder="VS Code, IntelliJ..." /></div>
          <div className="input-group"><label>Deployment Strategy</label><input type="text" id="deploymentStrategy" placeholder="Vercel, AWS, Firebase..." /></div>
          <div className="input-group"><label>API Experience</label><input type="text" id="apiExperience" placeholder="REST, GraphQL..." /></div>
          <div className="input-group"><label>Hackathon Experience</label><input type="text" id="hackathonExperience" placeholder="Previous hackathons..." /></div>
          <div className="input-group"><label>Rapid Execution</label><input type="text" id="rapidExecution" placeholder="How fast can you ship?" /></div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <label className="checkbox-item"><input type="checkbox" id="commitAvailability" required /> I confirm my team is available for the full 24 hours.</label>
          <label className="checkbox-item"><input type="checkbox" id="commitParticipation" required /> I commit to active participation throughout the event.</label>
          <label className="checkbox-item"><input type="checkbox" id="commitRules" required /> I agree to follow all event rules and guidelines.</label>
        </div>
      </div>
      <div className="form-block">
        <h3>SECTION 4 · FINAL ACKNOWLEDGEMENT</h3>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-group"><label>Project Vision</label><textarea id="projectVision" rows="3" placeholder="What do you plan to build?"></textarea></div>
          <div className="input-group"><label>Team Declaration</label><textarea id="teamDeclaration" rows="2" placeholder="Declare your team's commitment..."></textarea></div>
          <label className="checkbox-item"><input type="checkbox" id="agreeRules" required /> I agree to follow all event rules and guidelines.</label>
          <label className="checkbox-item"><input type="checkbox" id="aiAcknowledgement" required /> I acknowledge the AI usage policy.</label>
          <label className="checkbox-item"><input type="checkbox" id="understandSelection" required /> I understand that shortlisting is based on submission review.</label>
        </div>
        <div className="section-divider"></div>
        <button type="submit" className="submit-btn" disabled={submitting}>{submitting ? "Submitting..." : "Claim Your Spot"}</button>
      </div>
    </div>
  );

  const renderWebfixForm = () => (
    <div id="webfixSection">
      <div className="form-block">
        <h3>BROKEN WEB FIX!<br />SECTION 1 · PARTICIPANT IDENTITY</h3>
        <p className="section-desc">Register as a solo participant or team for the Broken Web Fix Challenge.</p>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-grid">
            <div className="input-group full-width"><label>Participation Type <span>*</span></label><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="participationType" value="Solo Participant" required /> Solo Participant</label><label className="checkbox-item"><input type="radio" name="participationType" value="Team Participation" /> Team Participation</label></div></div>
            <div className="input-group full-width"><label>Team Size <span>*</span></label><small>Minimum 1 · Maximum 3 members</small><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="teamSize" value="1 Member" required /> 1 Member</label><label className="checkbox-item"><input type="radio" name="teamSize" value="2 Members" /> 2 Members</label><label className="checkbox-item"><input type="radio" name="teamSize" value="3 Members" /> 3 Members</label></div></div>
            <div className="input-group full-width"><label>Team / Participant Name <span>*</span></label><input type="text" id="participantName" placeholder="Debug Squad" required /></div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <h4>Team Leader / Participant Details</h4>
          <div className="input-grid">
            <div className="input-group full-width"><label>Full Name <span>*</span></label><input type="text" id="leaderNameBroken" placeholder="John Doe" required /></div>
            <div className="input-group full-width"><label>Email Address <span>*</span></label><input type="email" id="leaderEmailBroken" placeholder="example@gmail.com" required /></div>
            <div className="input-group full-width"><label>Phone Number <span>*</span></label><input type="tel" id="leaderPhoneBroken" placeholder="+91 9876543210" required /></div>
            <div className="input-group full-width"><label>College / Organization <span>*</span></label><input type="text" id="leaderCollegeBroken" placeholder="Institution" required /></div>
            <div className="input-group full-width"><label>City / State <span>*</span></label><input type="text" id="leaderCityBroken" placeholder="City / State" required /></div>
            <div className="input-group full-width"><label>GitHub Profile</label><input type="url" id="leaderGithubBroken" placeholder="https://github.com/username" /></div>
            <div className="input-group full-width"><label>LinkedIn / Portfolio</label><input type="url" id="leaderLinkedinBroken" placeholder="https://linkedin.com/in/username" /></div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <h4>Additional Team Member Details</h4>
          <p className="sub-desc">Required only for team participation.</p>
          <div className="input-grid">
            <div className="input-group"><label>Member 2 Name</label><input type="text" id="member2NameBroken" placeholder="John Doe" /></div>
            <div className="input-group"><label>Member 2 Email</label><input type="email" id="member2EmailBroken" placeholder="example@gmail.com" /></div>
            <div className="input-group"><label>Member 3 Name</label><input type="text" id="member3NameBroken" placeholder="John Doe" /></div>
            <div className="input-group"><label>Member 3 Email</label><input type="email" id="member3EmailBroken" placeholder="example@gmail.com" /></div>
          </div>
        </div>
      </div>
      <div className="form-block">
        <h3>SECTION 2 · TECHNICAL READINESS</h3>
        <div className="section-divider"></div>
        <div className="sub-section"><div className="checkbox-grid">{["Frontend", "Backend", "UI / UX", "Debugging", "API Integration"].map(skill => (<label key={skill} className="checkbox-item"><input type="checkbox" name="primarySkillSet" value={skill} /> {skill}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Preferred Development Environment <span>*</span></h4><div className="checkbox-grid">{["VS Code", "GitHub", "Chrome DevTools", "Postman", "Firebase Studio"].map(env => (<label key={env} className="checkbox-item"><input type="checkbox" name="preferredEnvironment" value={env} /> {env}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Previous Experience <span>*</span></h4><div className="checkbox-grid">{["First Technical Event", "Hackathons", "Freelance Projects", "Open Source Contributions"].map(exp => (<label key={exp} className="checkbox-item"><input type="checkbox" name="previousExperience" value={exp} /> {exp}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Rapid Debugging Confidence <span>*</span></h4><div className="checkbox-grid">{["Beginner", "Intermediate", "Advanced"].map(level => (<label key={level} className="checkbox-item"><input type="radio" name="debuggingConfidence" value={level} required /> {level}</label>))}</div></div>
      </div>
      <div className="form-block">
        <h3>SECTION 3 · FINAL CONFIRMATION</h3>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Participation Mode <span>*</span></h4><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="participationMode" value="Offline Participation" required /> Offline Participation</label></div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Availability Confirmation <span>*</span></h4><label className="checkbox-item"><input type="checkbox" id="availability" required /> Yes, I can participate throughout the challenge duration.</label></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Final Agreement <span>*</span></h4><div className="checkbox-grid"><label className="checkbox-item"><input type="checkbox" id="agreeRules" required /> I agree to follow all event rules and guidelines.</label><label className="checkbox-item"><input type="checkbox" id="understandSelection" required /> I understand that shortlisting is based on submission review.</label></div></div>
        <div className="section-divider"></div>
        <button type="submit" className="submit-btn" disabled={submitting}>{submitting ? "Submitting..." : "Claim Your Spot"}</button>
      </div>
    </div>
  );

  const renderMindrushForm = () => (
    <div id="mindrushSection">
      <div className="form-block">
        <h3>MINDRUSH QUIZ!<br />SECTION 1 · PARTICIPANT IDENTITY</h3>
        <p className="section-desc">Register as a solo participant or a 2-member team for the quiz challenge.</p>
        <div className="section-divider"></div>
        <div className="sub-section">
          <div className="input-grid">
            <div className="input-group full-width"><label>Participation Type <span>*</span></label><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="mindrushParticipationType" value="Solo Participant" required /> Solo Participant</label><label className="checkbox-item"><input type="radio" name="mindrushParticipationType" value="Team Participation" /> Team Participation</label></div></div>
            <div className="input-group full-width"><label>Team Size <span>*</span></label><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="mindrushTeamSize" value="1 Member" required /> 1 Member</label><label className="checkbox-item"><input type="radio" name="mindrushTeamSize" value="2 Members" /> 2 Members</label></div></div>
            <div className="input-group full-width"><label>Team / Participant Name <span>*</span></label><input type="text" id="mindrushTeamName" placeholder="MindStormers" required /></div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section">
          <h4>Team Leader / Participant Details</h4>
          <div className="input-grid">
            <div className="input-group full-width"><label>Full Name <span>*</span></label><input type="text" id="mindrushLeaderName" placeholder="John Doe" required /></div>
            <div className="input-group full-width"><label>Email Address <span>*</span></label><input type="email" id="mindrushLeaderEmail" placeholder="example@gmail.com" required /></div>
            <div className="input-group full-width"><label>Phone Number <span>*</span></label><input type="tel" id="mindrushLeaderPhone" placeholder="+91 9876543210" required /></div>
            <div className="input-group full-width"><label>College / Organization <span>*</span></label><input type="text" id="mindrushLeaderCollege" placeholder="Institution" required /></div>
            <div className="input-group full-width"><label>City / State <span>*</span></label><input type="text" id="mindrushLeaderCity" placeholder="City / State" required /></div>
            <div className="input-group full-width"><label>LinkedIn / Portfolio</label><input type="url" id="mindrushLeaderLinkedin" placeholder="https://linkedin.com/in/username" /></div>
          </div>
        </div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Additional Team Member Details</h4><div className="input-grid"><div className="input-group"><label>Member 2 Name</label><input type="text" id="mindrushMember2Name" placeholder="John Doe" /></div><div className="input-group"><label>Member 2 Email</label><input type="email" id="mindrushMember2Email" placeholder="example@gmail.com" /></div></div></div>
      </div>
      <div className="form-block">
        <h3>SECTION 2 · QUIZ PROFILE</h3>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Preferred Quiz Category <span>*</span></h4><div className="checkbox-grid">{["Technology", "AI & Innovation", "Programming", "Cybersecurity", "Cloud Computing", "General Aptitude", "Mixed Challenge"].map(cat => (<label key={cat} className="checkbox-item"><input type="checkbox" name="quizCategory" value={cat} /> {cat}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Skill Confidence Level <span>*</span></h4><div className="checkbox-grid">{["Beginner", "Intermediate", "Advanced"].map(level => (<label key={level} className="checkbox-item"><input type="radio" name="quizSkillConfidence" value={level} required /> {level}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Previous Quiz / Competition Experience <span>*</span></h4><div className="checkbox-grid">{["First Quiz Competition", "School/College Quiz", "Online Quiz Platforms", "Tech Quiz Events"].map(exp => (<label key={exp} className="checkbox-item"><input type="checkbox" name="quizExperience" value={exp} /> {exp}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Fast Problem Solving Ability <span>*</span></h4><div className="checkbox-grid">{["Beginner", "Intermediate", "Advanced"].map(level => (<label key={level} className="checkbox-item"><input type="radio" name="fastProblemSolving" value={level} required /> {level}</label>))}</div></div>
      </div>
      <div className="form-block">
        <h3>SECTION 3 · CHALLENGE READINESS</h3>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Participation Mode <span>*</span></h4><div className="checkbox-grid"><label className="checkbox-item"><input type="radio" name="quizParticipationMode" value="Offline" required /> Offline</label></div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Device Availability</h4><div className="checkbox-grid">{["Laptop", "Smartphone", "Tablet"].map(d => (<label key={d} className="checkbox-item"><input type="checkbox" name="deviceAvailability" value={d} /> {d}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Team Collaboration Style</h4><div className="checkbox-grid">{["Leader-led", "Equal Collaboration", "Rotating Roles"].map(s => (<label key={s} className="checkbox-item"><input type="checkbox" name="collaborationStyle" value={s} /> {s}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><label className="checkbox-item"><input type="checkbox" id="mindrushAvailability" required /> I confirm my availability for the full quiz duration.</label></div>
      </div>
      <div className="form-block">
        <h3>SECTION 4 · FUN SECTION</h3>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Quiz Survival Fuel</h4><div className="checkbox-grid">{["Coffee", "Energy Drinks", "Water", "Snacks", "Nothing"].map(f => (<label key={f} className="checkbox-item"><input type="checkbox" name="quizSurvivalFuel" value={f} /> {f}</label>))}</div></div>
        <div className="section-divider"></div>
        <div className="sub-section"><h4>Last 5 Seconds Behavior</h4><div className="checkbox-grid">{["Random Guess", "Stay Calm", "Panic", "Skip"].map(b => (<label key={b} className="checkbox-item"><input type="checkbox" name="quizTimerBehavior" value={b} /> {b}</label>))}</div></div>
      </div>
      <div className="form-block">
        <h3>SECTION 5 · FINAL CONFIRMATION</h3>
        <div className="section-divider"></div>
        <div className="sub-section">
          <label className="checkbox-item"><input type="checkbox" id="mindrushFinalAgreement" required /> I agree to follow all event rules and guidelines.</label>
          <label className="checkbox-item"><input type="checkbox" id="mindrushOrganizerFinal" required /> I understand the organizer's decisions are final.</label>
        </div>
        <div className="section-divider"></div>
        <button type="submit" className="submit-btn" disabled={submitting}>{submitting ? "Submitting..." : "Claim Your Spot"}</button>
      </div>
    </div>
  );

  return (
    <>
      <section className="register-hero">
        <div className="register-content">
          <div className="register-breadcrumb">
            <Link to="/">Home</Link><span>/</span><Link to="/mentor">Mentor</Link><span>/</span><strong>Register as Participant</strong>
          </div>
          <h1>Hackathon Participant Registration</h1>
          <h2>Build. Scale. Observe. Repeat.</h2>
          <p className="event-info"><strong>When:</strong> Saturday, June 29 | 9 AM – 2 PM <strong>Focus:</strong> Google Cloud, Gemini & Agentic AI</p>
          <p className="event-dates">Apply by <strong>June 01, 2027</strong> · Final confirmations: <strong>June 16, 2027</strong></p>
          <p className="event-note">Submitting this form does not guarantee entry. Watch your inbox for the final confirmation email.</p>
        </div>
      </section>
      <section className="form-section" id="form">
        <div className="form-container">
          <form id="deployfest-form" className="event-form nova-form active-event" onSubmit={handleSubmit}>
            <input type="hidden" id="csrfToken" name="csrfToken" value={csrfRef.current} />
            <div className="form-header"><div className="header-line"></div><h2>Choose Your Battlefield</h2><p>Pick your track and complete your premium entry.</p></div>
            <div className="form-block">
              <h3>Select Your Arena</h3>
              <p className="select-desc">Choose the challenge you want to participate in.</p>
              <div className="select-wrapper">
                <select id="eventSelect" value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)}>
                  <option value="nova">Nova Nexus 24H Sprint</option>
                  <option value="mindrush">MindRush Quiz Arena</option>
                  <option value="webfix">Broken Web Fix Challenge</option>
                </select>
              </div>
            </div>
            {selectedEvent === 'nova' && renderNovaForm()}
            {selectedEvent === 'webfix' && renderWebfixForm()}
            {selectedEvent === 'mindrush' && renderMindrushForm()}
          </form>
        </div>
      </section>
    </>
  );
}
