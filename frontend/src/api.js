const API_URL = import.meta.env.VITE_API_URL || '';

export default function apiFetch(path, options = {}) {
  return fetch(`${API_URL}${path}`, options);
}
