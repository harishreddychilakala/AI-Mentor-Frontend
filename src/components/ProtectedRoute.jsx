// components/ProtectedRoute.jsx
// Wraps any route that requires the user to be logged in.
// If no token is found in localStorage, the user is sent to /login.

import { Navigate } from 'react-router-dom';
import { isLoggedIn } from '../utils/auth';

function ProtectedRoute({ children }) {
  // If the user is not logged in, redirect them to the login page
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  // Otherwise, render the protected page normally
  return children;
}

export default ProtectedRoute;
