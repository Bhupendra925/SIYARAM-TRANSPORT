import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// withCredentials sends the httpOnly admin auth cookie on every request.
// No sensitive token is stored in localStorage anymore.
export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// On 401, notify listeners so the admin UI can redirect to /admin/login.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      try {
        window.dispatchEvent(new Event("st-admin-unauthorized"));
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("Failed to dispatch admin unauthorized event", e);
      }
    }
    return Promise.reject(err);
  }
);
