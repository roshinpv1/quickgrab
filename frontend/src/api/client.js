export const API_BASE = "http://127.0.0.1:8000";

/**
 * Standard fetch wrapper that automatically parses JSON or throws on error statuses.
 */
export async function fetchApi(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  
  if (!response.ok) {
    const errorText = await response.text();
    let errorJson;
    try {
      errorJson = JSON.parse(errorText);
    } catch (e) {
      /* ignore */
    }
    throw new Error(errorJson?.detail || errorText || `HTTP Error ${response.status}`);
  }
  
  return response.json();
}
