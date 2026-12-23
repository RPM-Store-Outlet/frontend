// Small client for the RPM backend. Set NEXT_PUBLIC_API_URL in .env.local
// (defaults to http://localhost:4000/api for local development).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");

const TOKEN_KEY = "rpm-sports-outlet-token";

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error?.message || (status === 0 ? "Can't reach the server. Check your internet and try again." : "Something went wrong."));
    this.status = status;
    this.fields = body?.error?.fields || {};
    this.data = body?.error || {};
  }
}

// api("/cart/items", { method: "POST", body: { productId: 3 } })
export async function api(path, { method = "GET", body, auth = true, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError(0, null);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== "undefined") {
      window.dispatchEvent(new Event("rpm:session-expired"));
    }
    throw new ApiError(res.status, data);
  }
  return data;
}
