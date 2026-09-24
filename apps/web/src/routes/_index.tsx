import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { GoogleSignIn } from "@/components/google-sign-in";
import { authClient } from "@/lib/auth-client";
import { queryClient, trpc } from "@/utils/trpc";

/** Describe the current login surface in browser metadata. */
export function meta() {
  return [
    { title: "Kastuli — Sign in" },
    {
      name: "description",
      content: "Sign in to Kastuli with an approved Google account.",
    },
  ];
}

/** Render the login or the server-authorized starting screen. */
export default function Home() {
  const [signOutError, setSignOutError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const health = useQuery(trpc.healthCheck.queryOptions());
  const viewer = useQuery({ ...trpc.viewer.queryOptions(), retry: false });
  const apiStatus = health.isPending
    ? "Checking API…"
    : health.data?.status === "ok"
      ? "API connected"
      : "API unavailable";

  async function signOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setSignOutError(true);
        return;
      }
      await queryClient.invalidateQueries();
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <h1>
          {viewer.data ? `Welcome, ${viewer.data.name}` : "Sign in to Kastuli"}
        </h1>
        {viewer.isPending ? (
          <p className="lede">Checking your session…</p>
        ) : null}
        {viewer.data ? (
          <>
            <p className="lede">Signed in as {viewer.data.email}.</p>
            <button
              type="button"
              disabled={signingOut}
              onClick={() => void signOut()}
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
            {signOutError ? (
              <p role="alert">Could not sign out. Try again.</p>
            ) : null}
          </>
        ) : viewer.isPending ? null : (
          <>
            <p className="lede">Use an approved Google account to enter.</p>
            <GoogleSignIn />
            <p className="access-note">
              Access is limited to accounts approved by the store owner.
            </p>
          </>
        )}
      </header>

      <section aria-labelledby="foundation-heading" className="foundation">
        <h2 id="foundation-heading">Connection</h2>
        <p className="api-status" aria-live="polite">
          {apiStatus}
        </p>
      </section>
    </main>
  );
}
