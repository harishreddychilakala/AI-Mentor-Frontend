import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';
import { saveToken, saveUser } from '../utils/auth';
import '../styles/Auth.css';

// Same defensive helper as Signup — FastAPI detail can be a string or an array of objects.
// Always returns a plain string so JSX never receives an object and crashes.
function extractErrorMessage(err) {
  const detail = err.response?.data?.detail;
  if (!detail) return 'Login failed. Please try again.';
  if (Array.isArray(detail)) return detail.map((item) => item?.msg || 'Validation error').join(' · ');
  if (typeof detail === 'string') return detail;
  return 'Login failed. Please try again.';
}

function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');    // error message shown below the form
  const [loading, setLoading]   = useState(false); // disables button while request is in flight
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');       // clear any previous error
    setLoading(true);

    try {
      const response = await login({ email, password });
      const { access_token, user } = response.data;

      // Persist token and user so the app remembers the session
      saveToken(access_token);
      saveUser(user);

      // Send the user to their dashboard
      navigate('/dashboard');
    } catch (err) {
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
            <h1>Welcome Back!</h1>
            <p>Continue your learning journey</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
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
                placeholder="Enter your password"
                required
              />
            </div>

            {/* Show error message if login fails */}
            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
