import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import GoToTopButton from './components/GoToTopButton';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import MentorPage from './pages/MentorPage';
import TeamPage from './pages/TeamPage';
import SuccessPage from './pages/SuccessPage';
import AdminPage from './pages/AdminPage';
import SecurityDeterrent from './utils/security';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function AdminLayout({ children }) {
  return <>{children}</>;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname === '/admin';

  return (
    <>
      <SecurityDeterrent />
      {!isAdmin && <Navbar />}
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/mentor" element={<MentorPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/admin" element={<AdminLayout><AdminPage /></AdminLayout>} />
      </Routes>
      {!isAdmin && <Footer />}
      {!isAdmin && <GoToTopButton />}
    </>
  );
}
