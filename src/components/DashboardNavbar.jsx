import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth } from '../utils/auth';
import '../styles/DashboardNavbar.css';

function DashboardNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    // Clear the stored token and user data, then go to login
    clearAuth();
    navigate('/login');
  };

  // Helper to add active class to the current page link
  const navLink = (path) =>
    `dashboard-nav-link${location.pathname === path ? ' dashboard-nav-link--active' : ''}`;

  return (
    <nav className="dashboard-navbar">
      <div className="dashboard-nav-container">
        <Link to="/dashboard" className="dashboard-logo">
          <span className="logo-icon">🎓</span>
          AI Mentor
        </Link>
        <div className="dashboard-nav-links">
          <Link to="/dashboard"    className={navLink('/dashboard')}>Dashboard</Link>
          <Link to="/roadmap"      className={navLink('/roadmap')}>Roadmap Generator</Link>
          <Link to="/my-roadmaps"  className={navLink('/my-roadmaps')}>My Roadmaps</Link>
          <Link to="/mentor-chat"  className={navLink('/mentor-chat')}>Mentor Chat 💬</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default DashboardNavbar;
