import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const scrollToHash = useCallback((hash) => {
    if (location.pathname === '/') {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [location, navigate]);

  const isHome = location.pathname === '/';

  const navItems = [
    { label: 'About', hash: '#about' },
    { label: 'Schedule', hash: '#schedule' },
    { label: 'Prizes', hash: '#prizes' },
    { label: 'Mentors', hash: '#mentors' },
    { label: 'Location', hash: '#location' },
    { label: 'FAQ', hash: '#faq' },
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <img src="/assets/logo.png" alt="logo" />
      </Link>

      <ul className={`nav-links ${menuOpen ? 'active' : ''}`}>
        {navItems.map((item) => (
          <li key={item.hash}>
            <a
              href={item.hash}
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
                scrollToHash(item.hash);
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
        <li>
          <Link to="/team" onClick={() => setMenuOpen(false)}>Team</Link>
        </li>
        <li className="nav-register-item">
          <Link to="/register" className="nav-register-mobile" onClick={() => setMenuOpen(false)}>Register Now</Link>
        </li>
      </ul>

      <Link to="/register" className="register-btn">Register Now</Link>

      <div className={`menu-toggle ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </nav>
  );
}
