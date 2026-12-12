
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://8berries-2-0.vercel.app"
).replace(/\/+$/, "");

export async function apiFetch(endpoint, options = {}) {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `API request failed (${response.status}): ${message}`
    );
  }

  return response;
}
