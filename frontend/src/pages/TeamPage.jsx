const teamMembers = [
  { name: "Member 1", role: "Event President" },
  { name: "Member 2", role: "Technical Lead" },
  { name: "Member 3", role: "Operations Head" },
  { name: "Member 4", role: "Community Lead" },
  { name: "Member 5", role: "Development Lead" },
  { name: "Member 6", role: "Creative Director" },
  { name: "Member 7", role: "Arena Coordinator" },
  { name: "Member 8", role: "Event Coordinator" },
  { name: "Member 9", role: "Sponsorship Lead" },
  { name: "Member 10", role: "Marketing Head" },
  { name: "Member 11", role: "Outreach Coordinator" },
  { name: "Member 12", role: "Core Event Support" },
];

export default function TeamPage() {
  return (
    <section className="team-section">
      <div className="team-top">
        <br />
        <div className="mini-dots">
          <span className="violet"></span>
          <span className="cyan"></span>
          <span className="gold"></span>
          <span className="pink"></span>
        </div>
        <h1>Team &amp; Organizers</h1>
        <div className="team-top-line"></div>
        <p>
          We are a team of passionate engineering students driven by innovation, creativity, and technology.
          Through Nova Nexus, MindRush Arena, and Broken Web Fix, we aim to create a platform where future developers,
          thinkers, and creators can compete, learn, and grow together.
        </p>
      </div>

      <div className="team-grid">
        {teamMembers.map((member, i) => (
          <div key={i} className="team-card">
            <h3>{member.name}</h3>
            <p className="team-role">{member.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
