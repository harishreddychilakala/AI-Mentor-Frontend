// api/authApi.js
// All HTTP calls to the backend auth endpoints live here.
// Keeping API calls in one place makes them easy to update later.

import axios from 'axios';

// Base URL for the FastAPI backend
const API_BASE = 'http://127.0.0.1:8000';

/**
 * Builds the Authorization header using the JWT token stored in localStorage.
 *
 * Why is a token needed?
 *   The backend's /generate-roadmap endpoint is protected. It uses the token
 *   to identify which user is making the request so it can save the roadmap
 *   under the correct user_id in the database.
 *
 * Why the Authorization header?
 *   This is the standard HTTP way to send credentials with a request.
 *   The "Bearer" prefix tells the server the credential is a JWT token.
 *   Format: Authorization: Bearer eyJhbGci...
 *
 * Returns null if no token is found (user is not logged in).
 */
function getAuthHeader() {
  const token = localStorage.getItem('access_token');
  if (!token) return null;
  return { Authorization: `Bearer ${token}` };
}

/**
 * Register a new user.
 * POST /auth/signup
 */
export function signup(data) {
  return axios.post(`${API_BASE}/auth/signup`, data);
}

/**
 * Log in an existing user.
 * POST /auth/login
 * Response contains: access_token, token_type, user
 */
export function login(data) {
  return axios.post(`${API_BASE}/auth/login`, data);
}

/**
 * Generate and save a roadmap for the logged-in user.
 * POST /generate-roadmap
 *
 * Why Authorization header?
 *   The backend's /generate-roadmap endpoint is protected by JWT.
 *   It reads the token to identify which user is making the request,
 *   then saves the roadmap under that user's account in the database.
 *
 * Named export — imported in RoadmapGenerator.jsx as:
 *   import { generateRoadmap } from '../api/authApi';
 *
 * @param {{ skills, target_role, experience_level, interests }} data
 * @returns {Promise} Axios response — contains the saved RoadmapResponse object
 */
export function generateRoadmap(data) {
  // Read the JWT token saved to localStorage after login
  const token = localStorage.getItem('access_token');

  // Reject immediately if no token — avoids a confusing 403 from the server
  if (!token) {
    return Promise.reject(new Error('NOT_AUTHENTICATED'));
  }

  // Attach the token in the Authorization header using the Bearer scheme:
  // Authorization: Bearer eyJhbGci...
  // The backend's HTTPBearer extractor reads exactly this format.
  return axios.post(`${API_BASE}/generate-roadmap`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/**
 * Fetch all saved roadmaps for the logged-in user.
 * GET /my-roadmaps
 *
 * Requires authentication — the backend filters roadmaps by the user_id
 * decoded from the JWT token, so users only ever see their own data.
 *
 * @returns {Promise} Axios response — contains { total, roadmaps[] }
 */
export function getMyRoadmaps() {
  const headers = getAuthHeader();

  if (!headers) {
    return Promise.reject(new Error('NOT_AUTHENTICATED'));
  }

  return axios.get(`${API_BASE}/my-roadmaps`, { headers });
}

/**
 * Fetch dashboard metrics for the logged-in user.
 * GET /dashboard-data
 *
 * The backend reads the JWT token and returns only the authenticated user's data.
 */
export function getDashboardData() {
  const headers = getAuthHeader();

  if (!headers) {
    return Promise.reject(new Error('NOT_AUTHENTICATED'));
  }

  return axios.get(`${API_BASE}/dashboard-data`, { headers });
}

/**
 * Delete one saved roadmap for the logged-in user.
 * DELETE /roadmaps/{roadmapId}
 */
export function deleteRoadmap(roadmapId) {
  const headers = getAuthHeader();

  if (!headers) {
    return Promise.reject(new Error('NOT_AUTHENTICATED'));
  }

  return axios.delete(`${API_BASE}/roadmaps/${roadmapId}`, { headers });
}

/**
 * Update a roadmap's target role for the logged-in user.
 * PATCH /roadmaps/{roadmapId}
 */
export function updateRoadmap(roadmapId, data) {
  const headers = getAuthHeader();

  if (!headers) {
    return Promise.reject(new Error('NOT_AUTHENTICATED'));
  }

  return axios.patch(`${API_BASE}/roadmaps/${roadmapId}`, data, { headers });
}

/**
 * Send a mentor chat message to the existing backend.
 * POST /chat
 *
 * The endpoint is currently public, but this helper still lives here so the
 * frontend keeps one reusable API module for app-related backend calls.
 */
export function sendMentorMessage(message, history = []) {
  return axios.post(`${API_BASE}/chat`, {
    message,
    history,
  });
}
