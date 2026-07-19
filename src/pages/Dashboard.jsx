import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardNavbar from '../components/DashboardNavbar';
import SparkleButton from '../components/SparkleButton';
import { getDashboardData } from '../api/authApi';
import { clearAuth } from '../utils/auth';
import '../styles/Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    name: 'Student',
    total_roadmaps: 0,
    latest_target_role: null,
    latest_roadmap_date: null,
    recent_roadmaps: [],
  });
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  // Motivational messages
  const motivationalMessages = [
    'Every expert was once a beginner. Keep learning! 🚀',
    'Your progress today is their knowledge tomorrow. Stay consistent! 💪',
    'The best time to learn is now. Let\'s build something great! ✨',
    'Learning is the only permanent competitive advantage. Go for it! 🎯',
    'You\'re closer to your goals than yesterday. Keep going! 🌟',
  ];

  const [motivationalMessage, setMotivationalMessage] = useState('');

  // Format YYYY-MM-DD date strings into a readable local date label
  function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  // Get today's date in readable format
  function getTodayDate() {
    return new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  // Calculate learning progress (mock calculation)
  function calculateProgress() {
    if (dashboardData.total_roadmaps === 0) return 0;
    return Math.min(dashboardData.total_roadmaps * 15, 100);
  }

  // useEffect runs once after the component mounts
  useEffect(() => {
    let mounted = true;

    async function fetchDashboardData() {
      try {
        const response = await getDashboardData();

        if (!mounted) return;

        setDashboardData(response.data);
        
        // Set random motivational message
        const randomMsg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
        setMotivationalMessage(randomMsg);
      } catch (err) {
        if (!mounted) return;

        if (err.message === 'NOT_AUTHENTICATED' || err.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true });
          return;
        }

        setDashboardError('Could not load dashboard data. Please try again.');
      } finally {
        if (mounted) setLoadingDashboard(false);
      }
    }

    fetchDashboardData();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  if (loadingDashboard) {
    return (
      <>
        <DashboardNavbar />
        <div className="dashboard">
          <div className="loading-state">Loading your dashboard...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardNavbar />
      <div className="dashboard">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">Welcome back, {dashboardData.name || 'Student'}! 👋</h1>
            <p className="hero-subtitle">{getTodayDate()}</p>
          </div>
          <p className="motivational-message">{motivationalMessage}</p>
        </div>

        {/* Error Message */}
        {dashboardError && (
          <div className="error-banner">
            <span>⚠️ {dashboardError}</span>
          </div>
        )}

        {/* Statistics Section */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <p className="stat-label">Total Roadmaps</p>
              <h3 className="stat-value">{dashboardData.total_roadmaps}</h3>
              <p className="stat-description">Learning paths created</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💬</div>
            <div className="stat-content">
              <p className="stat-label">Chat Sessions</p>
              <h3 className="stat-value">{Math.max(dashboardData.total_roadmaps * 3, 0)}</h3>
              <p className="stat-description">With AI mentor</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📈</div>
            <div className="stat-content">
              <p className="stat-label">Learning Progress</p>
              <h3 className="stat-value">{calculateProgress()}%</h3>
              <p className="stat-description">Overall completion</p>
            </div>
          </div>
        </div>

        {/* Recent Roadmaps Section */}
        <div className="recent-roadmaps-section">
          <div className="section-header">
            <h2>📌 Recent Roadmaps</h2>
            {dashboardData.recent_roadmaps.length > 0 && (
              <Link to="/my-roadmaps" className="view-all-link">View all →</Link>
            )}
          </div>

          {dashboardData.recent_roadmaps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🗺️</div>
              <h3>No roadmaps yet</h3>
              <p>Start your learning journey by generating your first roadmap</p>
            </div>
          ) : (
            <div className="roadmaps-list">
              {dashboardData.recent_roadmaps.slice(0, 5).map((roadmap, index) => (
                <div key={roadmap.id} className="roadmap-item">
                  <div className="roadmap-item-header">
                    <div className="roadmap-badge">{index + 1}</div>
                    <div className="roadmap-info">
                      <h4 className="roadmap-title">{roadmap.target_role}</h4>
                      <p className="roadmap-date">Created on {formatDate(roadmap.created_at)}</p>
                    </div>
                  </div>
                  <div className="roadmap-actions">
                    <button 
                      className="action-btn view-btn"
                      onClick={() => navigate(`/my-roadmaps`)}
                    >
                      View 👁️
                    </button>
                    <button 
                      className="action-btn edit-btn"
                      onClick={() => navigate(`/my-roadmaps`)}
                    >
                      Edit ✏️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions Section */}
        <div className="quick-actions-section">
          <div className="section-header">
            <h2>⚡ Quick Start</h2>
          </div>
          <div className="quick-actions-grid">
            <SparkleButton to="/roadmap" label="Generate Roadmap" />
            <SparkleButton to="/mentor-chat" label="Chat with Mentor" />
            <Link to="/my-roadmaps" className="action-card">
              <span className="action-icon">📂</span>
              <span className="action-label">My Roadmaps</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
