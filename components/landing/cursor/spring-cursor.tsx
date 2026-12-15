"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useEffect, useState } from "react";
import styles from "./spring-cursor.module.css";

/** A seta quase cola no ponteiro: precisão de clique não pode ter atraso perceptível. */
const TIP = { stiffness: 1400, damping: 70, mass: 0.35 };
/** A etiqueta vem atrás, com mola frouxa, e balança pendurada na seta. */
const TAG = { stiffness: 240, damping: 16, mass: 0.8 };
/** Velocidade (px/s) em que o balanço chega ao máximo. */
const VMAX = 1800;

/** Zona marcada sob o elemento: `data-cursor="rótulo"` no próprio elemento ou num ancestral. */
const zoneOf = (el: Element | null) =>
  el?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor || null;

/** Alvo do evento como elemento (eventos sintéticos podem vir de `window` ou `document`). */
const asElement = (t: EventTarget | null) => (t instanceof Element ? t : null);

/** Campos de texto mantêm o cursor nativo (a barra de digitação). */
const TEXT_FIELD = "input, textarea, select, [contenteditable]";

/**
 * Cursor com mola (Etapa 5). A seta azul é o cursor padrão de toda a página; nas zonas marcadas
 * com `data-cursor` ganha a etiqueta curta que balança com a velocidade. Campos de texto mantêm
 * o cursor nativo. Desligado em toque e em ponteiro grosso. Decorativo: não muda foco nem clique.
 */
export function SpringCursor() {
  const calm = useReducedMotion();
  const [label, setLabel] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  const [text, setText] = useState("");
  const [down, setDown] = useState(false);
  const [flip, setFlip] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const ax = useSpring(x, TIP);
  const ay = useSpring(y, TIP);
  const tx = useSpring(x, TAG);
  const ty = useSpring(y, TAG);
  const vx = useVelocity(tx);
  const swing = useTransform(vx, [-VMAX, 0, VMAX], [16, 0, -16], { clamp: true });

  useEffect(() => {
    const host = document.querySelector<HTMLElement>("[data-nb]");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    if (!host) return;
    let current: string | null = null;
    let present = false;
    let px = -200;
    let py = -200;

    // Seta visível ou não (ponteiro na página, fora de campo de texto).
    const enter = (next: boolean) => {
      if (next === present) return;
      // Ao voltar para a página, as molas nascem no ponteiro em vez de voar do último lugar.
      if (next) for (const [m, v] of [[ax, px], [ay, py], [tx, px], [ty, py]] as const) m.jump(v);
      present = next;
      setInside(next);
    };
    const show = (next: string | null) => {
      if (next === current) return;
      // Ao entrar numa zona, a etiqueta nasce na seta em vez de voar do último lugar.
      if (next && !current) for (const [m, v] of [[tx, px], [ty, py]] as const) m.jump(v);
      current = next;
      setLabel(next);
      if (next) setText(next);
    };
    const hide = () => {
      show(null);
      enter(false);
    };
    const over = (el: Element | null) => {
      enter(!el?.closest(TEXT_FIELD));
      show(zoneOf(el));
    };
    const sync = () => {
      if (fine.matches) host.setAttribute("data-cursor-live", "");
      else {
        host.removeAttribute("data-cursor-live");
        hide();
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !fine.matches) return hide();
      px = e.clientX;
      py = e.clientY;
      x.set(px);
      y.set(py);
      setFlip(px > innerWidth - 200);
      over(asElement(e.target));
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return hide();
      setDown(true);
      over(asElement(e.target));
    };
    const onUp = (e: PointerEvent) => {
      setDown(false);
      if (e.pointerType !== "touch") over(document.elementFromPoint(e.clientX, e.clientY));
    };
    // Página rolando com o ponteiro parado: a zona embaixo dele muda.
    const onScroll = () => {
      if (present) over(document.elementFromPoint(px, py));
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) hide();
    };

    sync();
    fine.addEventListener("change", sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerout", onOut);
    return () => {
      host.removeAttribute("data-cursor-live");
      fine.removeEventListener("change", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerout", onOut);
    };
  }, [x, y, ax, ay, tx, ty]);

  const on = label !== null;
  const fade = { duration: 0.12 };

  return (
    <div className={styles.layer} aria-hidden="true">
      <motion.div
        className={styles.tagAnchor}
        style={calm ? { x, y } : { x: tx, y: ty }}
      >
        <motion.span
          className={styles.tag}
          data-flip={flip ? "" : undefined}
          style={{ rotate: calm ? 0 : swing }}
          initial={false}
          animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.6 }}
          transition={fade}
        >
          {text}
        </motion.span>
      </motion.div>
      <motion.svg
        className={styles.arrow}
        style={calm ? { x, y } : { x: ax, y: ay }}
        initial={false}
        animate={{ opacity: inside ? 1 : 0, scale: inside ? (down ? 0.84 : 1) : 0.5 }}
        transition={fade}
        viewBox="0 0 26 28"
        width="26"
        height="28"
      >
        <path d="M2 2 L2 23 L8 17.5 L12.5 26 L17 23.8 L12.6 15.6 L21 15.2 Z" />
      </motion.svg>
    </div>
  );
}
