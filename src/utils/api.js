export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/+$/, "");

export async function apiFetch(path, options = {}, token) {
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${API_URL}${path}`, { ...options, headers });
}

export async function getApiErrorMessage(response) {
  let payload;
  try {
    payload = await response.json();
  } catch {
    // Some error responses do not include a JSON body.
  }

  const detail = payload?.detail || payload?.message;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || String(item)).join(", ");
  }

  return `Permintaan gagal (HTTP ${response.status}).`;
}
