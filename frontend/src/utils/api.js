// Every request to the backend goes through this file.
// Change the address with VITE_API_URL in frontend/.env (see .env.example).
const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

// The server's address without "/api" - used to turn "/uploads/x.jpg" into a full URL.
export const API_ORIGIN = BASE_URL.replace(/\/api$/, "");

const TOKEN_KEY = "td_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

async function request(endpoint, options = {}) {
  const headers = { ...options.headers };
  const token = getToken();

  // For FormData (file uploads) the browser sets Content-Type itself, with the boundary.
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }

  // The body might not be JSON (e.g. a proxy error page), so parse defensively.
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}

const toBody = (body) => (body instanceof FormData ? body : JSON.stringify(body));

export const api = {
  get: (endpoint) => request(endpoint),
  post: (endpoint, body) => request(endpoint, { method: "POST", body: body === undefined ? undefined : toBody(body) }),
  put: (endpoint, body) => request(endpoint, { method: "PUT", body: toBody(body) }),
  delete: (endpoint) => request(endpoint, { method: "DELETE" }),
};
