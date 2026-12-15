"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Quanto cada camada da colagem "atrasa" na rolagem, como fração dela: a camada fica para trás
 * enquanto a página sobe. Quanto mais longe, mais atrasa. O estádio, na frente, acompanha a página.
 */
const DEPTH: Record<string, number> = {
  planet: 0.32,
  mountain: 0.14,
};

/**
 * Parallax de rolagem da colagem da hero: as camadas `data-layer` de trás ficam para trás
 * enquanto a hero sai da tela (o planeta afunda atrás da montanha). Mexe só na variável `--y`
 * que o CSS das camadas já usa. Movimento reduzido: parado. Hero fora da tela: sem quadros.
 */
export function CollageParallax({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = root.parentElement ?? root;
    const layers = [...root.querySelectorAll<HTMLElement>("[data-layer]")]
      .map((el) => ({ el, depth: DEPTH[el.dataset.layer ?? ""] }))
      .filter((l) => l.depth);
    let raf = 0;

    const paint = () => {
      raf = 0;
      const top = hero.getBoundingClientRect();
      if (top.bottom < 0) return;
      const scroll = Math.max(0, -top.top);
      // Colagem menor, movimento menor: no celular a mesma rolagem esconderia o planeta inteiro.
      const k = Math.min(1, Math.max(0.45, root.clientWidth / 1440));
      for (const { el, depth } of layers) {
        el.style.setProperty("--y", `${(scroll * depth * k).toFixed(2)}px`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    paint();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      for (const { el } of layers) el.style.removeProperty("--y");
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true" data-intro-avoid="children">
      {children}
    </div>
  );
}
