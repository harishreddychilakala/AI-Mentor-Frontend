import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api/authApi';
import '../styles/Auth.css';

/**
 * Converts a FastAPI error response into a plain string safe to render in JSX.
 *
 * FastAPI returns two different shapes depending on the error type:
 *
 *   1. Validation error (422) — detail is an ARRAY of objects:
 *      [{ loc: ["body", "email"], msg: "value is not a valid email", type: "..." }]
 *
 *   2. Business logic error (409, 401, etc.) — detail is a plain STRING:
 *      "An account with this email already exists."
 *
 * Passing an array or object directly to setError() and then rendering {error}
 * in JSX causes the React crash: "Objects are not valid as a React child".
 * This function always returns a string, so that crash can never happen.
 */
function extractErrorMessage(err) {
  const detail = err.response?.data?.detail;

  // No response at all (network down, backend not running, etc.)
  if (!detail) return 'Signup failed. Please try again.';

  // Shape 1 — Pydantic validation error: detail is an array of error objects
  if (Array.isArray(detail)) {
    // Each item has a "msg" field with a human-readable description.
    // Join multiple errors with a separator so all are visible at once.
    return detail
      .map((item) => item?.msg || 'Validation error')
      .join(' · ');
  }

  // Shape 2 — plain string from an HTTPException raised in the route/service
  if (typeof detail === 'string') return detail;

  // Fallback: something unexpected came back — never render it as an object
  return 'Signup failed. Please try again.';
}

function Signup() {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');    // always a string — safe to render in JSX
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Send exactly the three fields the backend schema expects.
      // No extra fields (confirmPassword, username, etc.) — those cause 422 errors.
      await signup({ name, email, password });

      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      // extractErrorMessage always returns a plain string — never an object or array
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Start Your Journey</h1>
            <p>Create your account and unlock AI-powered learning</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password (min 6 chars)"
                required
              />
            </div>

            {/* Show error or success message */}
            {error   && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
