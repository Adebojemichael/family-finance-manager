// Read the backend API base URL from frontend/.env (Vite requires the VITE_ prefix)
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Reusable helper for sending JSON requests to our Express backend
export async function apiRequest(endpoint, options = {}) {
  // Check if a logged-in user's JWT is saved in the browser
  const token = localStorage.getItem("auth_token");

  // Build default headers and merge any custom headers passed in
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Send the HTTP request using the browser's built-in fetch API
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Parse the JSON response returned by Express
  const data = await response.json();

  // If Express returned a 4xx or 5xx error, prefer the first Zod field message if present
  if (!response.ok) {
    const fieldError = data.errors?.[0]?.message;
    throw new Error(fieldError || data.message || "Request failed");
  }

  return data;
}