"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { applyTheme, switchTheme } from "@/components/landing/theme";
import { setPref, usePrefs } from "@/lib/prefs";
import { playKeyConfirm, playKeyDown, playKeyUp } from "@/lib/snd";
import styles from "./nav-controls.module.css";

// Mood Spire (OriginKit) é Three.js: só no cliente, depois do primeiro paint.
const MoodSpire = dynamic(() => import("@/components/originkit/ui/mood-spire"), {
  ssr: false,
});

const SOUND = 0;
const THEME = 1;

/** Lê as cores do tema atual nos tokens, já resolvidas pelo navegador. */
function readTokens(el: HTMLElement) {
  const css = getComputedStyle(el);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return { cobalt: get("--nb-cobalt"), lime: get("--nb-lime") };
}

/**
 * Teclas da nav: duas teclas 3D do Mood Spire.
 * Som é a tecla de vidro cobalto ("off"/"on"). Tema é a tecla de rosto:
 * sorri no claro e fica triste, azulada e caída no escuro.
 * Botões invisíveis por cima dão acesso por teclado e leitor de tela;
 * o ponteiro passa direto para o canvas, que anima a tecla.
 */
export function NavControls() {
  const { sound, theme } = usePrefs();
  const dark = theme === "dark";
  const rootRef = useRef<HTMLDivElement>(null);
  const [tokens, setTokens] = useState<ReturnType<typeof readTokens> | null>(null);
  // Rótulo do cursor com mola: o ponteiro atravessa os botões até o canvas, então a tecla
  // embaixo dele sai da metade do grupo. Os textos dizem o que o clique vai fazer.
  const hovered = useRef<number | null>(null);
  const labels = useRef<string[]>([]);

  useEffect(() => {
    labels.current = [sound ? "desliga o som" : "liga o som", dark ? "modo claro" : "modo escuro"];
    const root = rootRef.current;
    if (root && hovered.current !== null) root.dataset.cursor = labels.current[hovered.current];
  }, [sound, dark]);

  const aim = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const index = e.clientX < r.left + r.width / 2 ? SOUND : THEME;
    hovered.current = index;
    e.currentTarget.dataset.cursor = labels.current[index];
  };

  // Mantém o atributo em sincronia quando o tema muda em outra aba.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // O canvas não lê variáveis CSS: repassa as cores sempre que o tema troca.
  useEffect(() => {
    const root = rootRef.current;
    const scope = root?.closest<HTMLElement>("[data-nb]");
    if (!root || !scope) return;
    const sync = () => setTokens(readTokens(root));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(scope, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const toggleSound = () => {
    const next = !sound;
    setPref("sound", next);
    if (next) playKeyConfirm();
  };

  const toggleTheme = (index: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    switchTheme(
      dark ? "light" : "dark",
      rect && {
        x: rect.left + (rect.width * (index + 0.5)) / 2,
        y: rect.top + rect.height / 2,
      },
    );
  };

  const press = (index: number) => {
    playKeyDown();
    window.setTimeout(playKeyUp, 90);
    if (index === SOUND) toggleSound();
    if (index === THEME) toggleTheme(index);
  };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="group"
      aria-label="Preferências"
      onPointerMove={aim}
      onPointerDown={aim}
      onPointerLeave={() => (hovered.current = null)}
    >
      {tokens ? (
        <MoodSpire
          transparent
          layout="row"
          spacing={4}
          scale={104}
          glow={1.4}
          press={7}
          parallax={2}
          speed={0}
          keys={[
            { legend: sound ? "on" : "off", finish: "glass", color: tokens.cobalt, ink: "#FFFFFF" },
            { legend: ":)", finish: "glow", color: tokens.lime, ink: "#0A0A0A" },
          ]}
          mood={{ mood: dark ? "sad" : "happy", toggle: false }}
          // Brilho só no escuro: no papel claro o bloom soma luz e vira um halo esbranquiçado.
          advanced={{ bloom: dark ? 60 : 0 }}
          onKeyPress={press}
        />
      ) : null}
      <button
        type="button"
        className={styles.hit}
        data-key="sound"
        aria-label="Som"
        aria-pressed={sound}
        title="Som"
        onClick={() => press(SOUND)}
      />
      <button
        type="button"
        className={styles.hit}
        data-key="theme"
        aria-label="Tema escuro"
        aria-pressed={dark}
        title="Tema escuro"
        onClick={() => press(THEME)}
      />
    </div>
  );
}
