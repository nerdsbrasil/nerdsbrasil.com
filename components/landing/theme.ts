import { setPref, type Theme } from "@/lib/prefs";

const SCOPE = "[data-nb]";

export function applyTheme(theme: Theme) {
  document.querySelectorAll<HTMLElement>(SCOPE).forEach((el) => {
    el.dataset.theme = theme;
  });
}

/**
 * Troca o tema com um círculo que nasce no ponto de origem (a tecla).
 * Sem View Transitions ou com movimento reduzido, a troca é instantânea.
 */
export function switchTheme(theme: Theme, origin?: { x: number; y: number }) {
  const commit = () => {
    setPref("theme", theme);
    applyTheme(theme);
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced || !origin) {
    commit();
    return;
  }

  const transition = document.startViewTransition(commit);
  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  void transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${origin.x}px ${origin.y}px)`,
          `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
        ],
      },
      {
        duration: 620,
        easing: "cubic-bezier(0.65, 0, 0.15, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });
}
