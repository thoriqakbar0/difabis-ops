import { useState } from "react";

import { authClient } from "@/lib/auth-client";

/** Start an allowlisted Google sign-in flow against the API Worker. */
export function GoogleSignIn() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setIsPending(true);
    setError(null);

    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: window.location.origin,
    });

    if (result.error) {
      setError(
        "Unable to sign in. Check that this Google account is allowed, then try again.",
      );
      setIsPending(false);
    }
  }

  return (
    <div className="sign-in-actions">
      <button type="button" onClick={signIn} disabled={isPending}>
        {isPending ? "Opening Google…" : "Sign in with Google"}
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}
