import { Link } from 'react-router-dom';

const teamMembers = [
  { name: "Nanda Kumar T", role: "Event President", image: "/assets/Team/101.png", linkedin: "https://www.linkedin.com/in/nanda-kumar-t-b6a043294" },
  { name: "Gnanadeepak KM", role: "Technical Lead", image: "/assets/Team/241.jpeg", linkedin: "https://www.linkedin.com/in/kmgnanadeepak" },
  { name: "Akash P", role: "Operations Head", image: "/assets/Team/2.jpeg", linkedin: "https://www.linkedin.com/in/akash-p-77709a331" },
  { name: "Charan Tej KM", role: "Community Lead", image: "/assets/Team/IMG_9425.JPG", linkedin: "https://www.linkedin.com" },
  { name: "Rajesh S", role: "Development Lead", image: "/assets/Team/190.png", linkedin: "https://www.linkedin.com/in/rajesh1209" },
  { name: "Sree Harsha", role: "Creative Director", image: "/assets/Team/harsha.jpeg", linkedin: "https://www.linkedin.com/in/sreeharsha559" },
  { name: "Somu Sekhar M", role: "Arena Coordinator", image: "/assets/Team/123.jpeg", linkedin: "https://www.linkedin.com/in/m-soma-sekhar-483301375" },
  { name: "Nikhil Kumar S", role: "Event Coordinator", image: "/assets/Team/124.png", linkedin: "https://www.linkedin.com/in/nikhil-kumar-s-" },
  { name: "Koti K", role: "Sponsorship Lead", image: "/assets/Team/156.png", linkedin: "https://www.linkedin.com/in/kattekoti" },
  { name: "Durga Prasad R", role: "Marketing Head", image: "/assets/Team/157.png", linkedin: "https://www.linkedin.com/in/durga-prasad-4a41302aa" },
  { name: "Lokesh P", role: "Outreach Coordinator", image: "/assets/Team/159.png", linkedin: "https://www.linkedin.com/in/p-lokesh-33402b380" },
  { name: "Organizing Team", role: "Core Event Support", image: "/assets/Team/bithirisathi.jpg", linkedin: "#" },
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
            <div className="img-wrap">
              <img src={member.image} alt={member.name} />
            </div>
            <h3>{member.name}</h3>
            <p className="team-role">{member.role}</p>
            <a href={member.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        ))}
      </div>
    </section>
  );
}
