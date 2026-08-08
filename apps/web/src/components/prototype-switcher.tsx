import { useEffect } from "react";
import { useSearchParams } from "react-router";

export type PrototypeVariant = Readonly<{
  key: string;
  name: string;
}>;

/** Development-only URL switcher for comparing throwaway interface variants. */
export function PrototypeSwitcher({
  current,
  variants,
}: Readonly<{
  current: string;
  variants: readonly PrototypeVariant[];
}>) {
  const [, setSearchParams] = useSearchParams();

  function move(offset: number) {
    const index = Math.max(
      0,
      variants.findIndex((variant) => variant.key === current),
    );
    const next = variants[(index + offset + variants.length) % variants.length];
    if (next) {
      setSearchParams({ variant: next.key }, { replace: true });
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        move(-1);
      } else if (event.key === "ArrowRight") {
        move(1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (import.meta.env.PROD) {
    return null;
  }

  const selected =
    variants.find((variant) => variant.key === current) ?? variants[0];
  if (!selected) {
    return null;
  }

  return (
    <nav className="prototype-switcher" aria-label="Pilih variasi prototipe">
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="Variasi sebelumnya"
      >
        ←
      </button>
      <span>
        {selected.key} — {selected.name}
      </span>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="Variasi berikutnya"
      >
        →
      </button>
    </nav>
  );
}
