import { useQuery } from "@tanstack/react-query";

import { GoogleSignIn } from "@/components/google-sign-in";
import { trpc } from "@/utils/trpc";

/** Describe the Kastuli starter in browser metadata. */
export function meta() {
  return [
    { title: "Kastuli — Open-source POS" },
    {
      name: "description",
      content: "A Cloudflare-native point of sale for small shops.",
    },
  ];
}

/** Render Kastuli's landing page and verify the typed API connection. */
export default function Home() {
  const health = useQuery(trpc.healthCheck.queryOptions());
  const apiStatus = health.isPending
    ? "Checking API…"
    : health.data?.status === "ok"
      ? "API connected"
      : "API unavailable";

  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">Kasir Tuli</p>
        <h1>A focused point of sale for small shops.</h1>
        <p className="lede">
          Kastuli is an open-source, cloud-first POS foundation for products,
          stock-on-hand, and completed sales on Cloudflare.
        </p>
        <GoogleSignIn />
        <p className="access-note">
          Access is limited to Google accounts configured by the store owner.
        </p>
      </header>

      <section aria-labelledby="foundation-heading" className="foundation">
        <h2 id="foundation-heading">Starter foundation</h2>
        <ul>
          <li>Cloudflare Workers and D1</li>
          <li>React Router, Hono, and tRPC</li>
          <li>Google OAuth with an email allowlist</li>
          <li>Integer pricing and non-negative stock constraints</li>
        </ul>
        <p className="api-status" aria-live="polite">
          {apiStatus}
        </p>
      </section>
    </main>
  );
}
