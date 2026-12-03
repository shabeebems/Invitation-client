const STATE_KEY = "stk:google-sign-in";

export const GOOGLE_CALLBACK_PATH = "/auth/google/callback";

type PendingSignIn = { state: string; next: string };

/** Must be listed under "Authorized redirect URIs" for the OAuth client in Google Cloud Console. */
export function googleRedirectUri() {
  return `${window.location.origin}${GOOGLE_CALLBACK_PATH}`;
}

/** Full-page Google sign-in. `state` ties the callback to this tab and blocks forged callbacks. */
export function googleSignInUrl(clientId: string, next: string) {
  const state = crypto.randomUUID();
  sessionStorage.setItem(STATE_KEY, JSON.stringify({ state, next } satisfies PendingSignIn));

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

/** Reads and clears the pending sign-in so a callback URL works only once. */
export function takePendingSignIn(): PendingSignIn | null {
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    sessionStorage.removeItem(STATE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<PendingSignIn>) : null;
    return parsed?.state ? { state: parsed.state, next: parsed.next || "" } : null;
  } catch {
    return null;
  }
}
