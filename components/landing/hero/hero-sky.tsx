"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { TerraDither } from "@/components/originkit/ui/terra-dusk";

// Os dois são WebGL puro do OriginKit: só carregam no cliente, depois do primeiro paint.
const TerraDusk = dynamic(() => import("@/components/originkit/ui/terra-dusk"), {
  ssr: false,
});
const GrinIris = dynamic(() => import("@/components/originkit/ui/grin-iris"), {
  ssr: false,
});

/** Share of the wrapper the globe fills. In dither mode there is no halo to leave room for. */
const GLOBE_FILL = 0.96;
/** Dither dot, CSS px. */
const DITHER_CELL = 2;
/** Share of the globe's real colour kept under the dither. */
const DITHER_COLOR = 0.35;

/** Lê as cores do planeta nos tokens do tema atual. */
function readDither(el: HTMLElement): TerraDither {
  const css = getComputedStyle(el);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    cell: DITHER_CELL,
    color: DITHER_COLOR,
    lo: get("--nb-planet-lo"),
    hi: get("--nb-planet-hi"),
    ring: get("--nb-planet-ring"),
  };
}

/**
 * Terra Dusk nascendo atrás da montanha, impresso em dither 1-bit com as
 * cores do tema. O componente pede o diâmetro em px, então o wrapper mede
 * a própria largura e repassa; as cores são relidas quando o tema troca.
 */
export function HeroPlanet() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [dither, setDither] = useState<TerraDither | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize(Math.round(el.clientWidth * GLOBE_FILL));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const scope = el.closest<HTMLElement>("[data-nb]");
    const sync = () => setDither(readDither(el));
    sync();
    const mo = new MutationObserver(sync);
    if (scope) mo.observe(scope, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={ref} style={{ width: "100%", aspectRatio: "1" }}>
      {size > 0 && dither ? (
        <TerraDusk
          background="transparent"
          stars={0}
          size={size}
          drag={false}
          hover={0}
          sun="fixed"
          sunAngle={135}
          daylight={80}
          speed={3}
          dither={dither}
        />
      ) : null}
    </div>
  );
}

/**
 * Grin Iris seguindo o cursor pela página inteira. Fora da hero por ora:
 * guardado para uma seção própria (Comunidade ou 404).
 */
export function HeroEye() {
  return (
    <div style={{ width: "100%", aspectRatio: "1" }}>
      <GrinIris background="transparent" follow="page" />
    </div>
  );
}
