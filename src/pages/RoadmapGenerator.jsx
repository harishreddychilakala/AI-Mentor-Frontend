import { useState, useEffect, useRef } from 'react';
import DashboardNavbar from '../components/DashboardNavbar';
import { generateRoadmap } from '../api/authApi';
import '../styles/RoadmapGenerator.css';
import '../styles/SparkleButton.css';
import '../styles/LoadingAnimation.css';

// Keywords that signal a motivational line from the AI
const MOTIVATION_KEYWORDS = [
  'consistency', 'start small', 'depth', 'real learning',
  'keep learning', 'keep building', 'beats intensity', 'matter more',
];

function isMotivationLine(text) {
  const lower = text.toLowerCase();
  // Quoted lines or lines containing known motivational phrases
  return /^["\u201c]/.test(text) || MOTIVATION_KEYWORDS.some(k => lower.includes(k));
}

// Converts raw AI text into an array of structured phase objects
function parseRoadmap(text) {
  const phases = [];
  const blocks = text.split(/(?=Phase\s+\d+[:\-]?)/i).filter(b => b.trim());

  blocks.forEach((block) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;

    const title = lines[0].replace(/[*_#]+/g, '').trim();
    const topics = [];
    const projects = [];
    let motivation = null;

    lines.slice(1).forEach((line) => {
      const clean = line.replace(/^[-*•]+\s*/, '').replace(/[*_]+/g, '').trim();
      if (!clean) return;

      if (isMotivationLine(clean)) {
        // Keep only the first motivation line found per phase
        if (!motivation) motivation = clean.replace(/^["|\u201c]|["|\u201d]$/g, '').trim();
      } else if (/project/i.test(clean)) {
        projects.push(clean);
      } else {
        topics.push(clean);
      }
    });

    phases.push({ title, topics, projects, motivation });
  });

  return phases;
}

// ── LoadingScreen sub-component ──────────────────────────────────────────────
// Shows an animated loader with cycling messages while the AI is working.
const LOADING_MESSAGES = [
  { icon: '🔍', text: 'Analyzing your skills...' },
  { icon: '🗺️', text: 'Designing your roadmap...' },
  { icon: '✨', text: 'Generating personalized guidance...' },
  { icon: '🛠️', text: 'Preparing project recommendations...' },
  { icon: '🎯', text: 'Finalizing your learning path...' },
];

function LoadingScreen() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Cycle messages: fade out → swap text → fade in
    intervalRef.current = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
        setVisible(true);
      }, 350); // half the CSS transition duration
    }, 2200);

    return () => clearInterval(intervalRef.current);
  }, []);

  const current = LOADING_MESSAGES[msgIndex];

  return (
    <div className="loading-screen">
      {/* SVG Rotating Animation */}
      <div className="svg-frame">
        <svg
          viewBox="0 0 200 200"
          xmlns="http://www.w3.org/2000/svg"
          style={{ '--i': 0, '--j': 0 }}
        >
          <circle
            id="out2"
            cx="100"
            cy="100"
            r="80"
            stroke="#a47cf3"
            strokeWidth="2"
          />
          <circle
            id="out3"
            cx="100"
            cy="100"
            r="60"
            strokeWidth="2"
          />
          <circle
            id="inner1"
            cx="100"
            cy="100"
            r="40"
            stroke="#a47cf3"
            strokeWidth="2"
          />
          <circle
            id="inner3"
            cx="100"
            cy="100"
            r="20"
            strokeWidth="2"
          />
          <circle
            id="center1"
            cx="100"
            cy="100"
            r="8"
          />
        </svg>
      </div>

      {/* Cycling message */}
      <div className={`loader-message ${visible ? 'loader-message--visible' : ''}`}>
        <span className="loader-msg-icon">{current.icon}</span>
        <span className="loader-msg-text">{current.text}</span>
      </div>

      {/* Progress dots */}
      <div className="loader-dots">
        <span className="loader-dot"></span>
        <span className="loader-dot"></span>
        <span className="loader-dot"></span>
      </div>
    </div>
  );
}

// ── PhaseCard sub-component ───────────────────────────────────────────────────
// Renders a single phase with its topics, projects, and optional motivation line.
function PhaseCard({ phase, index }) {
  const phaseColors = [
    { accent: '#6366f1', light: '#eef2ff', badge: '#4f46e5' },
    { accent: '#8b5cf6', light: '#f5f3ff', badge: '#7c3aed' },
    { accent: '#06b6d4', light: '#ecfeff', badge: '#0891b2' },
    { accent: '#f59e0b', light: '#fffbeb', badge: '#d97706' },
  ];
  const color = phaseColors[index % phaseColors.length];

  return (
    <div
      className="phase-card"
      style={{ '--accent': color.accent, '--accent-light': color.light, '--badge': color.badge }}
    >
      {/* Card top bar */}
      <div className="phase-card-header">
        <div className="phase-badge" style={{ background: color.badge }}>
          <span className="phase-badge-num">{index + 1}</span>
        </div>
        <div className="phase-header-text">
          <h3 className="phase-title">{phase.title}</h3>
          <span className="phase-topic-count">{phase.topics.length} topics</span>
        </div>
      </div>

      {/* Topics */}
      {phase.topics.length > 0 && (
        <div className="phase-section">
          <p className="section-label">📚 Learning Topics</p>
          <ul className="phase-topics">
            {phase.topics.map((topic, i) => (
              <li key={i} className="topic-item">
                <span className="topic-dot"></span>
                {topic}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Projects */}
      {phase.projects.length > 0 && (
        <div className="phase-projects">
          <p className="section-label projects-section-label">🛠️ Projects</p>
          <ul className="projects-list">
            {phase.projects.map((proj, i) => (
              <li key={i}>{proj}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Motivation line */}
      {phase.motivation && (
        <div className="motivation-line">
          <span className="motivation-icon">💡</span>
          <p className="motivation-text">"{phase.motivation}"</p>
        </div>
      )}
    </div>
  );
}

function RoadmapGenerator() {
  const [skills, setSkills] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [interests, setInterests] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // The actual value sent to the API
  const targetRole = selectedRole === 'other' ? customRole : selectedRole;

  // Copies the raw roadmap text to the clipboard
  const copyRoadmap = () => {
    navigator.clipboard.writeText(roadmap).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // Builds a clean readable .txt file and triggers a browser download
  const downloadRoadmap = () => {
    const phases = parseRoadmap(roadmap);

    // Format each phase into readable plain text
    const lines = [];
    lines.push('AI CAREER ROADMAP');
    lines.push('Generated by AI Mentor');
    lines.push('='.repeat(40));
    lines.push('');

    phases.forEach((phase, i) => {
      lines.push(phase.title);
      lines.push('-'.repeat(phase.title.length));

      if (phase.topics.length > 0) {
        lines.push('Learning Topics:');
        phase.topics.forEach(t => lines.push(`  • ${t}`));
      }

      if (phase.projects.length > 0) {
        lines.push('');
        lines.push('Projects:');
        phase.projects.forEach(p => lines.push(`  🛠 ${p}`));
      }

      if (phase.motivation) {
        lines.push('');
        lines.push(`💡 "${phase.motivation}"`);
      }

      // Blank line between phases, not after the last one
      if (i < phases.length - 1) lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href     = url;
    link.download = 'roadmap.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRoadmap(null);

    try {
      const response = await generateRoadmap({
        skills,
        target_role: targetRole,   // resolves to customRole when "Other" is selected
        experience_level: experienceLevel,
        interests,
      });

      // The backend now returns a full RoadmapResponse object (saved to DB).
      // The AI text lives in the roadmap_text field.
      setRoadmap(response.data.roadmap_text);
    } catch (err) {
      // NOT_AUTHENTICATED is thrown locally by generateRoadmap() when no token exists
      if (err.message === 'NOT_AUTHENTICATED') {
        setError('You must be logged in to generate a roadmap. Please log in and try again.');
        return;
      }

      // 401 from the backend means the token is expired or invalid
      if (err.response?.status === 401) {
        setError('Your session has expired. Please log in again.');
        return;
      }

      setError('Something went wrong. Please make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DashboardNavbar />
      <div className="roadmap-generator">
      <div className="roadmap-container">
        <header className="roadmap-header">
          <h1>🗺️ AI Career Roadmap Generator</h1>
          <p>Get a personalized learning path tailored to your goals</p>
        </header>

        <div className="roadmap-content">
          <form onSubmit={handleGenerate} className="roadmap-form">
            <div className="form-section">
              <label htmlFor="skills">Current Skills</label>
              <input
                type="text"
                id="skills"
                name="skills"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g., HTML, CSS, JavaScript"
                required
              />
              <span className="form-hint">Separate skills with commas</span>
            </div>

            <div className="form-section">
              <label htmlFor="targetRole">Target Role</label>
              <select
                id="targetRole"
                name="targetRole"
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setCustomRole(''); // reset custom input on role change
                }}
                required
              >
                <option value="">Select a role</option>

                {/* Web Development */}
                <optgroup label="Web Development">
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                </optgroup>

                {/* Mobile & Systems */}
                <optgroup label="Mobile & Systems">
                  <option value="Mobile Developer">Mobile Developer</option>
                  <option value="Desktop App Developer">Desktop App Developer</option>
                  <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
                </optgroup>

                {/* Data & AI */}
                <optgroup label="Data & AI">
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Data Engineer">Data Engineer</option>
                  <option value="ML Engineer">ML Engineer</option>
                  <option value="AI Engineer">AI Engineer</option>
                  <option value="NLP Engineer">NLP Engineer</option>
                </optgroup>

                {/* Infrastructure & Security */}
                <optgroup label="Infrastructure & Security">
                  <option value="DevOps Engineer">DevOps Engineer</option>
                  <option value="Cloud Engineer">Cloud Engineer</option>
                  <option value="Site Reliability Engineer">Site Reliability Engineer (SRE)</option>
                  <option value="Cybersecurity Engineer">Cybersecurity Engineer</option>
                </optgroup>

                {/* Other */}
                <option value="other">✏️ Other (type your own)</option>
              </select>

              {/* Custom role input — only shown when "Other" is selected */}
              {selectedRole === 'other' && (
                <div className="custom-role-input">
                  <input
                    type="text"
                    id="customRole"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="Enter your target role"
                    required
                    autoFocus
                  />
                </div>
              )}
            </div>

            <div className="form-section">
              <label htmlFor="experienceLevel">Experience Level</label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                required
              >
                <option value="">Select your level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="form-section">
              <label htmlFor="interests">Interests & Goals</label>
              <textarea
                id="interests"
                name="interests"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="Tell us about your interests and career goals..."
                rows="4"
                required
              />
            </div>

            <button type="submit" className="btn-53 generate-btn-53" disabled={loading}>
              <span className="original">
                {loading ? 'Generating...' : 'Generate Roadmap ✨'}
              </span>
              <span className="letters" aria-hidden="true">
                {(loading ? 'Generating...' : 'Generate Roadmap ✨').split('').map((letter, index) => (
                  <span key={`${letter}-${index}`}>{letter === ' ' ? '\u00A0' : letter}</span>
                ))}
              </span>
            </button>
          </form>

          <div className="roadmap-result">
            {error && (
              <div className="error-message">
                <p>⚠️ {error}</p>
              </div>
            )}

            {loading && <LoadingScreen />}

            {!roadmap && !error && !loading && (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <p>Your AI-generated roadmap will appear here.</p>
              </div>
            )}

            {roadmap && !loading && (() => {
              const phases = parseRoadmap(roadmap);
              return (
                <div className="roadmap-display roadmap-display--visible">
                  <div className="roadmap-display-header">
                    <div className="roadmap-display-title">
                      <h2>🎯 Your Personalized Roadmap</h2>
                      <p className="roadmap-subtitle">Follow each phase in order for the best results</p>
                    </div>
                    <div className="roadmap-header-right">
                      <span className="phase-count">{phases.length} Phases</span>
                      <div className="roadmap-actions">
                        {/* Copy button — turns green with checkmark on success */}
                        <button
                          className={`action-btn action-btn--copy${copied ? ' copied' : ''}`}
                          onClick={copyRoadmap}
                          title="Copy roadmap to clipboard"
                        >
                          <span>{copied ? '✅' : '📋'}</span>
                          <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>

                        {/* Download button */}
                        <button
                          className="action-btn action-btn--download"
                          onClick={downloadRoadmap}
                          title="Download roadmap as .txt file"
                        >
                          <span>⬇️</span>
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="phases">
                    {phases.map((phase, index) => (
                      <div key={index} className="phase-wrapper">
                        <PhaseCard phase={phase} index={index} />
                        {/* Connector line between cards, not after the last one */}
                        {index < phases.length - 1 && (
                          <div className="phase-connector">
                            <div className="connector-line"></div>
                            <div className="connector-arrow">↓</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default RoadmapGenerator;
