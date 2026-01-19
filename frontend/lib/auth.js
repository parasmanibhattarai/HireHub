const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";

function hasWindow() {
  return typeof window !== "undefined";
}

export function storeAuthPayload(payload = {}) {
  if (!hasWindow()) return;
  const { accessToken, refreshToken, user } = payload;

  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getAccessToken() {
  if (!hasWindow()) return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredUser() {
  if (!hasWindow()) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

export function clearAuthStorage() {
  if (!hasWindow()) return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getPortalRouteForRole(role) {
  if (!role) return "/dashboard/customer";
  if (role === "CUSTOMER") return "/dashboard/customer";
  if (role === "ADMIN" || role.startsWith("SUPPLIER")) {
    return "/dashboard/supplier";
  }
  return "/dashboard/customer";
}
