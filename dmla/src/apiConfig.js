const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

/** @param {string} path Path starting with / (e.g. /api/login) */
export function apiUrl(path) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${normalized}`;
}
