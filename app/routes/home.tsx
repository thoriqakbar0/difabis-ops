import { GoogleSignIn } from "~/components/google-sign-in";
import type { Route } from "./+types/home";

/** Describe the Kastuli starter and expose its only current entry point. */
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Kastuli — Open-source POS" },
    {
      name: "description",
      content: "A Cloudflare-native point of sale for small shops.",
    },
  ];
}

/** Render the starter landing page. */
export default function Home() {
  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">Kasir Tuli</p>
        <h1>A focused point of sale for small shops.</h1>
        <p className="lede">
          Kastuli is an open-source, cloud-first POS starter with products,
          stock-on-hand, and atomic checkout on Cloudflare.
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
          <li>React Router and strict TypeScript</li>
          <li>Google OAuth with an email allowlist</li>
          <li>Integer pricing and non-negative stock constraints</li>
        </ul>
      </section>
    </main>
  );
}
