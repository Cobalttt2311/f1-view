const RAW_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://f1-api-neon.vercel.app/api/v2";

// Normalize root so both VITE_API_BASE_URL=.../api/v1 and .../api/v2 seamlessly target /api/v2
const ROOT_HOST = RAW_BASE.replace(/\/+$/, "").replace(/\/api\/v[12]$/i, "");
export const API_V2_BASE = `${ROOT_HOST}/api/v2`;
export const API_V1_BASE = `${ROOT_HOST}/api/v1`;

export function toArray(res) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export function toObject(res) {
  if (!res || typeof res !== "object") return null;
  if ("data" in res) {
    const d = res.data;
    if (d && typeof d === "object" && !Array.isArray(d)) return d;
    return null;
  }
  if (res.detail || res.success === false) return null;
  return !Array.isArray(res) ? res : null;
}

export function buildQueryString(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      qs.set(k, String(v));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export async function fetchV2(endpoint, { params, signal } = {}) {
  const query = params ? buildQueryString(params) : "";
  try {
    const res = await fetch(`${API_V2_BASE}${endpoint}${query}`, { signal });
    if (res.status === 404) {
      return { success: false, status: 404, data: null };
    }
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: `API Error: ${res.status} ${res.statusText}`,
        data: null,
      };
    }
    return await res.json();
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return {
      success: false,
      message: err?.message || "Network error",
      data: null,
    };
  }
}
