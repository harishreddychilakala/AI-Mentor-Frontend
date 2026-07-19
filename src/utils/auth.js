// utils/auth.js
// Small helper functions for reading/writing auth data in localStorage.
// Using a single key name in one place avoids typos across the app.

const TOKEN_KEY = 'access_token';
const USER_KEY  = 'user';

/** Save the JWT token to localStorage after a successful login. */
export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

/** Retrieve the stored JWT token (or null if not logged in). */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/** Save the user object (id, name, email) to localStorage. */
export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Retrieve the stored user object, or null if not found. */
export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

/** Remove token and user data — called on logout. */
export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Returns true if a token exists (user is considered logged in). */
export function isLoggedIn() {
  return Boolean(getToken());
}
