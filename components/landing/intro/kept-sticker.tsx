"use client";

import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { useRef } from "react";
import styles from "./sticker-bomb.module.css";

export type KeptPlace = {
  id: string;
  src: string;
  w: number;
  h: number;
  /** Centro em % da camada (= viewport no fim da abertura). */
  x: number;
  y: number;
  /** Largura final em vmin. */
  width: number;
  /** Rotação de colagem, em graus. */
  r: number;
};

/** Mola do arrasto: baixa rigidez dá o atraso; pouco amortecimento dá o balanço no fim. */
const FOLLOW = { stiffness: 170, damping: 15, mass: 0.9 };
const GRAB = { stiffness: 420, damping: 18 };
/** Velocidade (px/s) em que a deformação chega ao máximo. */
const VMAX = 2200;

let lift = 1;

/**
 * Sticker que ficou na hero depois da abertura. Arrasta com atraso de mola: o papel segue o
 * dedo, balança na direção do movimento, estica com a velocidade e assenta molinho.
 */
export function KeptSticker({ place }: { place: KeptPlace }) {
  const slotRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const vx = useVelocity(sx);
  const vy = useVelocity(sy);
  const grab = useSpring(1, GRAB);

  // Balanço: inclina para o lado em que está indo, como papel pendurado no dedo.
  const swing = useTransform(vx, [-VMAX, 0, VMAX], [-16, 0, 16], { clamp: true });
  const skew = useTransform(vx, [-VMAX, 0, VMAX], [9, 0, -9], { clamp: true });
  // Estica na direção do movimento e afina no eixo contrário.
  const speed = useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / VMAX, 1));
  const scaleX = useTransform(() => grab.get() * (1 + speed.get() * 0.1));
  const scaleY = useTransform(() => grab.get() * (1 - speed.get() * 0.07));

  const drag = useRef<{ id: number; px: number; py: number; x0: number; y0: number; box: DOMRect; c: DOMRect } | null>(null);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const slot = slotRef.current;
    const layer = slot?.parentElement;
    if (!slot || !layer) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    slot.style.zIndex = String(++lift);
    e.currentTarget.dataset.cursor = "solta";
    drag.current = {
      id: e.pointerId,
      px: e.clientX,
      py: e.clientY,
      x0: x.get(),
      y0: y.get(),
      box: layer.getBoundingClientRect(),
      c: slot.getBoundingClientRect(),
    };
    grab.set(1.08);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // O centro do slot não sai da camada: ninguém perde o sticker fora da tela.
    const cx = d.c.left + d.c.width / 2;
    const cy = d.c.top + d.c.height / 2;
    const nx = d.x0 + e.clientX - d.px;
    const ny = d.y0 + e.clientY - d.py;
    x.set(Math.min(Math.max(nx, d.box.left - cx), d.box.right - cx));
    y.set(Math.min(Math.max(ny, d.box.top - cy), d.box.bottom - cy));
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.dataset.cursor = "arrasta";
    grab.set(1);
  };

  return (
    <div
      ref={slotRef}
      className={styles.keptSlot}
      style={
        {
          "--x": `${place.x}%`,
          "--y": `${place.y}%`,
          "--s": place.width,
        } as React.CSSProperties
      }
    >
      <motion.div
        className={styles.keptBody}
        data-cursor="arrasta"
        style={{ x: sx, y: sy, rotate: swing, skewX: skew, scaleX, scaleY }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- decoração arrastável, não conteúdo */}
        <img
          className={styles.keptImg}
          src={place.src}
          width={place.w}
          height={place.h}
          alt=""
          draggable={false}
          style={{ transform: `rotate(${place.r}deg)` }}
        />
      </motion.div>
    </div>
  );
}
