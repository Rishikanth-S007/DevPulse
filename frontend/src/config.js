// Base URL of the Spring Boot API, including /api. Set REACT_APP_API_BASE_URL at build time.
export const API_BASE = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api').replace(/\/$/, '');

// Public password of the hosted demo accounts. Only set it on a demo deployment.
export const DEMO_PASSWORD = process.env.REACT_APP_DEMO_PASSWORD || '';

// ?preview=1 runs on built-in sample data with no server and no sign-in (used by portfolio hover cards).
export function isPreview(search) {
  const s = search === undefined ? window.location.search : search;
  return new URLSearchParams(s).get('preview') === '1';
}

export const ROLES = {
  admin: 'ROLE_ADMIN',
  manager: 'ROLE_MANAGER',
  developer: 'ROLE_DEVELOPER',
};

export const canDecide = (role) => role === ROLES.manager || role === ROLES.admin;
export const canCreateRepo = (role) => role === ROLES.developer || role === ROLES.admin;
export const roleLabel = (role) => ({ ROLE_ADMIN: 'Admin', ROLE_MANAGER: 'Manager', ROLE_DEVELOPER: 'Developer' }[role] || role);
