// pages/MyRoadmaps.jsx
// Displays all roadmaps saved by the currently logged-in user.
// Data is fetched from the protected GET /my-roadmaps backend endpoint.

import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import DashboardNavbar from '../components/DashboardNavbar';
import { getMyRoadmaps, deleteRoadmap, updateRoadmap } from '../api/authApi';
import { clearAuth } from '../utils/auth';
import '../styles/MyRoadmaps.css';

// ── Helpers ───────────────────────────────────────────────────────────────────

// Formats a UTC date string into a readable local date, e.g. "15 Jan 2025"
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Maps experience level strings to a colour and emoji badge
const LEVEL_STYLES = {
  beginner:     { color: '#16a34a', bg: '#f0fdf4', emoji: '🌱' },
  intermediate: { color: '#d97706', bg: '#fffbeb', emoji: '🔥' },
  advanced:     { color: '#7c3aed', bg: '#f5f3ff', emoji: '⚡' },
};

function LevelBadge({ level }) {
  const style = LEVEL_STYLES[level?.toLowerCase()] || { color: '#6366f1', bg: '#eef2ff', emoji: '📘' };
  return (
    <span
      className="rm-level-badge"
      style={{ color: style.color, background: style.bg }}
    >
      {style.emoji} {level}
    </span>
  );
}

// ── RoadmapCard ───────────────────────────────────────────────────────────────
// Renders a single saved roadmap. The roadmap text is collapsed by default
// and expands when the user clicks "View Roadmap".

function RoadmapCard({ roadmap, index, onDelete, onEdit, isDeleting }) {
  const [expanded, setExpanded] = useState(false);

  // Accent colours cycle through four options so cards look visually distinct
  const accents = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b'];
  const accent  = accents[index % accents.length];

  return (
    <div className="rm-card" style={{ '--rm-accent': accent }}>

      {/* Coloured top bar — gives each card a unique identity */}
      <div className="rm-card-bar" />

      <div className="rm-card-body">

        {/* Header row: role + date */}
        <div className="rm-card-header">
          <h3 className="rm-card-role">🎯 {roadmap.target_role}</h3>
          <span className="rm-card-date">📅 {formatDate(roadmap.created_at)}</span>
        </div>

        {/* Meta row: level badge + skills */}
        <div className="rm-card-meta">
          <LevelBadge level={roadmap.experience_level} />
          <p className="rm-card-skills">
            <span className="rm-skills-label">Skills: </span>
            {roadmap.skills}
          </p>
        </div>

        {/* Expandable roadmap text */}
        <div className={`rm-card-text-wrapper ${expanded ? 'rm-card-text-wrapper--open' : ''}`}>
          <pre className="rm-card-text">{roadmap.roadmap_text}</pre>
        </div>

        <div className="rm-card-actions">
          {/* Toggle button */}
          <button
            className="rm-toggle-btn"
            onClick={() => setExpanded(prev => !prev)}
            style={{ color: accent, borderColor: accent }}
            disabled={isDeleting}
          >
            {expanded ? '▲ Hide Roadmap' : '▼ View Roadmap'}
          </button>

          {/* Delete action for this roadmap card */}
          <button
            className="rm-delete-btn"
            onClick={() => onDelete(roadmap.id)}
            disabled={isDeleting}
            aria-label={`Delete roadmap ${roadmap.target_role}`}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>

          {/* Edit action opens the modal and pre-fills the current title */}
          <button
            className="rm-edit-btn"
            onClick={() => onEdit(roadmap)}
            disabled={isDeleting}
            aria-label={`Edit roadmap ${roadmap.target_role}`}
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}

// ── MyRoadmaps (main page) ────────────────────────────────────────────────────

function MyRoadmaps() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deletingRoadmapId, setDeletingRoadmapId] = useState(null);
  const [editingRoadmap, setEditingRoadmap] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [savingRoadmapId, setSavingRoadmapId] = useState(null);
  const navigate = useNavigate();

  // ── Synchronous token check ────────────────────────────────────────────────
  // This runs before useEffect and before anything is painted.
  // Returning <Navigate> here is safe and instant — it avoids the white screen
  // caused by calling navigate() inside useEffect on an unmounted component.
  const token = localStorage.getItem('access_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // ── useEffect: fetch roadmaps once on mount ────────────────────────────────
  // The empty [] dependency array means this runs exactly once —
  // right after the component first appears on screen.
  useEffect(() => {
    // Mounted flag — if the user navigates away before the fetch finishes,
    // this prevents setState being called on an unmounted component,
    // which would cause a silent crash and a white screen.
    let mounted = true;

    async function fetchRoadmaps() {
      try {
        // Sends GET /my-roadmaps with Authorization: Bearer <token> header.
        // The backend decodes the token, finds the user's id, and returns
        // only that user's roadmaps — never anyone else's.
        const response = await getMyRoadmaps();

        // Guard: only update state if the component is still on screen
        if (!mounted) return;

        setRoadmaps(response.data.roadmaps);
        setTotal(response.data.total);
      } catch (err) {
        if (!mounted) return;

        // 401 means the token has expired — send the user back to login
        if (err.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true });
          return;
        }

        setError('Could not load your roadmaps. Please check your connection and try again.');
      } finally {
        // Only update loading state if still mounted
        if (mounted) setLoading(false);
      }
    }

    fetchRoadmaps();

    // Cleanup: flip the flag when the component unmounts
    return () => { mounted = false; };
  }, []);

  // API call flow for deletion:
  // 1) Ask for confirmation
  // 2) Apply optimistic UI update (remove card immediately)
  // 3) Call backend DELETE endpoint
  // 4) Keep optimistic state on success, rollback on failure
  async function handleDeleteRoadmap(roadmapId) {
    const confirmed = window.confirm('Are you sure you want to delete this roadmap?');
    if (!confirmed) return;

    setError('');
    setSuccessMessage('');
    setDeletingRoadmapId(roadmapId);

    // Keep snapshots so we can restore UI if delete fails.
    const previousRoadmaps = roadmaps;
    const previousTotal = total;

    // Optimistic UI update:
    // We remove the roadmap from state immediately, so the user sees instant feedback.
    // If the API fails, we rollback using previousRoadmaps/previousTotal below.
    setRoadmaps((prev) => prev.filter((roadmap) => roadmap.id !== roadmapId));
    setTotal((prev) => Math.max(prev - 1, 0));

    try {
      await deleteRoadmap(roadmapId);
      setSuccessMessage('Roadmap deleted successfully.');
    } catch (err) {
      // Rollback optimistic state if deletion fails.
      setRoadmaps(previousRoadmaps);
      setTotal(previousTotal);

      if (err.message === 'NOT_AUTHENTICATED' || err.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true });
        return;
      }

      if (err.response?.status === 403) {
        setError('You are not allowed to delete this roadmap.');
      } else if (err.response?.status === 404) {
        setError('This roadmap no longer exists. Please refresh your list.');
      } else {
        setError('Could not delete roadmap. Please try again.');
      }
    } finally {
      setDeletingRoadmapId(null);
    }
  }

  // Modal state: selecting a roadmap opens the popup and pre-fills the input.
  function handleOpenEditModal(roadmap) {
    setSuccessMessage('');
    setError('');
    setEditingRoadmap(roadmap);
    setEditTitle(roadmap.target_role);
  }

  function handleCloseEditModal() {
    setEditingRoadmap(null);
    setEditTitle('');
    setSavingRoadmapId(null);
  }

  // Controlled input: the text field value comes from React state,
  // so the UI and state always stay in sync.
  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingRoadmap) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setError('Target role cannot be blank.');
      return;
    }

    setError('');
    setSuccessMessage('');
    setSavingRoadmapId(editingRoadmap.id);

    const previousRoadmaps = roadmaps;

    try {
      // PATCH request flow:
      // Send only the field being updated, let the backend validate ownership,
      // then use the response to update the UI with the saved roadmap data.
      const response = await updateRoadmap(editingRoadmap.id, {
        target_role: trimmedTitle,
      });

      const updatedRoadmap = response.data.roadmap;

      // Optimistic UI update:
      // Replace only the updated roadmap in state so the card refreshes instantly.
      setRoadmaps((prev) =>
        prev.map((roadmap) => (roadmap.id === updatedRoadmap.id ? updatedRoadmap : roadmap))
      );
      setSuccessMessage(response.data.message || 'Roadmap updated successfully.');
      handleCloseEditModal();
    } catch (err) {
      setRoadmaps(previousRoadmaps);

      if (err.message === 'NOT_AUTHENTICATED' || err.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true });
        return;
      }

      if (err.response?.status === 403) {
        setError('You are not allowed to edit this roadmap.');
      } else if (err.response?.status === 404) {
        setError('This roadmap no longer exists. Please refresh your list.');
      } else if (err.response?.status === 422) {
        const detail = err.response.data?.detail;
        if (Array.isArray(detail) && detail.length > 0) {
          setError(detail[0]?.msg || 'Please enter a valid target role.');
        } else {
          setError('Please enter a valid target role.');
        }
      } else {
        setError('Could not update roadmap. Please try again.');
      }
    } finally {
      setSavingRoadmapId(null);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <DashboardNavbar />

      <div className="rm-page">
        <div className="rm-container">

          {/* Page header */}
          <div className="rm-header">
            <div>
              <h1 className="rm-title">📚 My Roadmaps</h1>
              <p className="rm-subtitle">All your saved AI-generated learning paths</p>
            </div>
            {/* Only show the count once data has loaded */}
            {!loading && !error && (
              <span className="rm-count">{total} roadmap{total !== 1 ? 's' : ''}</span>
            )}
          </div>

          {/* ── Loading state ── */}
          {loading && (
            <div className="rm-loading">
              <div className="rm-spinner" />
              <p>Loading your roadmaps...</p>
            </div>
          )}

          {/* ── Error state ── */}
          {!loading && error && (
            <div className="rm-error">
              <span className="rm-error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && successMessage && (
            <div className="rm-success">
              <span className="rm-success-icon">✅</span>
              <p>{successMessage}</p>
            </div>
          )}

          {/* ── Empty state ── */}
          {!loading && !error && roadmaps.length === 0 && (
            <div className="rm-empty">
              <div className="rm-empty-icon">🗺️</div>
              <h2>No saved roadmaps yet</h2>
              <p>Generate your first personalised learning path to see it here.</p>
              <button
                className="rm-empty-btn"
                onClick={() => navigate('/roadmap')}
              >
                Generate a Roadmap ✨
              </button>
            </div>
          )}

          {/* ── Roadmap cards ── */}
          {!loading && !error && roadmaps.length > 0 && (
            <div className="rm-grid">
              {roadmaps.map((roadmap, index) => (
                <RoadmapCard
                  key={roadmap.id}
                  roadmap={roadmap}
                  index={index}
                  onDelete={handleDeleteRoadmap}
                  onEdit={handleOpenEditModal}
                  isDeleting={deletingRoadmapId === roadmap.id}
                />
              ))}
            </div>
          )}

          {/* Edit modal: shown only when a roadmap has been selected for editing. */}
          {editingRoadmap && (
            <div className="rm-modal-overlay" onClick={handleCloseEditModal}>
              <div className="rm-modal" onClick={(event) => event.stopPropagation()}>
                <div className="rm-modal-header">
                  <h2>Edit Roadmap Title</h2>
                  <button className="rm-modal-close" onClick={handleCloseEditModal}>×</button>
                </div>

                <form onSubmit={handleSaveEdit} className="rm-modal-form">
                  <label htmlFor="editTitle">Target Role</label>
                  <input
                    id="editTitle"
                    type="text"
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    placeholder="e.g., AI Engineer"
                    disabled={savingRoadmapId === editingRoadmap.id}
                    autoFocus
                  />

                  <div className="rm-modal-actions">
                    <button type="button" className="rm-modal-cancel" onClick={handleCloseEditModal} disabled={savingRoadmapId === editingRoadmap.id}>
                      Cancel
                    </button>
                    <button type="submit" className="rm-modal-save" disabled={savingRoadmapId === editingRoadmap.id}>
                      {savingRoadmapId === editingRoadmap.id ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default MyRoadmaps;
