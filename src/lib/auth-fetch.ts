import { ROLE_COOKIE, redirectFor } from "@/lib/auth-routes";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let pendingRefresh: Promise<boolean> | null = null;

/**
 * Single-flight refresh of the short-lived `accessToken` cookie using the
 * long-lived `refreshToken` cookie. Concurrent 401s and session checks share
 * one network call so refresh token rotation never races against itself.
 */
export function refreshAccessToken(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (!pendingRefresh) {
    pendingRefresh = (async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!response.ok) {
          return false;
        }

        const data = (await response.json()) as { success?: boolean; retry?: boolean };
        // `retry: true` means another tab/request just rotated the token and fresh cookies are already set.
        return Boolean(data.success || data.retry);
      } catch {
        return false;
      }
    })().finally(() => {
      pendingRefresh = null;
    });
  }

  return pendingRefresh;
}

function clearRoleAndRedirectIfProtected() {
  if (typeof window === "undefined") {
    return;
  }

  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${ROLE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;

  const next = new URLSearchParams(window.location.search).get("next");
  const target = redirectFor(window.location.pathname, null, next);

  if (target) {
    window.location.replace(target);
  }
}

/**
 * Authenticated `fetch` wrapper:
 * - Always sends credentials (`include` by default).
 * - On `401` in the browser, refreshes the access token once (single-flight) and retries the request.
 * - If refresh also fails (truly expired/revoked session), clears the role cookie and redirects
 *   away from protected routes so users are never stuck on a dead "Login required" screen.
 */
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const requestInit: RequestInit = {
    ...init,
    credentials: init.credentials ?? "include",
  };

  const response = await fetch(input, requestInit);

  if (response.status !== 401 || typeof window === "undefined") {
    return response;
  }

  const refreshed = await refreshAccessToken();

  if (refreshed) {
    return fetch(input, requestInit);
  }

  clearRoleAndRedirectIfProtected();
  return response;
}
