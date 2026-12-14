// Central place for runtime configuration.
// REACT_APP_API_URL  – base URL of the Flask API (default: local dev server)
// REACT_APP_DEMO     – "true" to run fully in the browser against an in-memory mock API
export const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5001').replace(/\/$/, '');
export const DEMO = process.env.REACT_APP_DEMO === 'true';

export const api = (path) => `${API_BASE}/api${path.startsWith('/') ? path : `/${path}`}`;

// The API wraps lists as { status, data: [...] }; accept both shapes.
export const unwrapList = (json) => {
    if (Array.isArray(json)) return json;
    if (json && Array.isArray(json.data)) return json.data;
    return [];
};
