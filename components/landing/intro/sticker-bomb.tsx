"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  INTRO_ENABLED,
  INTRO_FORCE_PARAM,
  INTRO_SESSION_KEY,
  SHUFFLE_SLOTS,
  SLOT_MAX_SIDE,
  STAY_COUNT,
  STAY_MARGIN,
  STAY_MIN_VISIBLE,
  STICKERS,
  T,
  WORDMARK,
  stickerSrc,
  type Sticker,
} from "./sticker-bomb.config";
import { KeptSticker, type KeptPlace } from "./kept-sticker";
import styles from "./sticker-bomb.module.css";

type Phase = "idle" | "play" | "done";

/** Um quadro de transform/opacidade num instante (ms). */
type Key = { t: number; dx: number; dy: number; r: number; s: number; o: number };

/** Corte seco: cada quadro segura o valor até o próximo. */
const CUT = "steps(1, end)";
/** Meio quadro de 12 fps: duração do "tapa" de um sticker ou de um flash. */
const HALF = 42;

/** PRNG determinístico: o tremor de stop-motion é igual a cada visita. */
function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280 - 0.5;
  };
}

const tf = (k: Key) =>
  `translate(-50%, -50%) translate(${k.dx.toFixed(1)}px, ${k.dy.toFixed(1)}px) rotate(${k.r.toFixed(2)}deg) scale(${k.s})`;

/** Converte instantes em keyframes de WAAPI, todos com corte seco. */
function toFrames(keys: Key[]): Keyframe[] {
  const sorted = keys
    .filter((k) => k.t >= 0 && k.t <= T.end)
    .sort((a, b) => a.t - b.t)
    .filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
  const out: Keyframe[] = sorted.map((k) => ({
    offset: k.t / T.end,
    transform: tf(k),
    opacity: k.o,
    easing: CUT,
  }));
  if (sorted[0]?.t !== 0) out.unshift({ ...out[0], offset: 0, opacity: 0 });
  const last = sorted[sorted.length - 1];
  if (last && last.t !== T.end) out.push({ ...out[out.length - 1], offset: 1 });
  return out;
}

/**
 * Trilha de uma peça: entra num tapa (um quadro maior e torto, depois assenta), treme a
 * 12 fps enquanto está colada, leva um tranco a cada impacto e sai num quadro erguida.
 */
function track(
  tIn: number,
  tOut: number,
  r: number,
  seed: number,
  slap = 1.16,
  rest?: Omit<Key, "t" | "o">,
): Key[] {
  const n = rng(seed);
  const hidden = { dx: 0, dy: 0, r, s: 1, o: 0 };
  const keys: Key[] = [
    { t: 0, ...hidden },
    { t: tIn, dx: n() * 14, dy: n() * 14, r: r + n() * 5, s: slap, o: 1 },
  ];
  for (let t = tIn + HALF; t < tOut; t += T.frame) {
    keys.push({ t, dx: n() * 3, dy: n() * 3, r: r + n() * 1.1, s: 1, o: 1 });
  }
  for (const hit of T.impacts) {
    if (hit <= tIn + HALF || hit >= tOut) continue;
    keys.push({ t: hit, dx: n() * 18, dy: n() * 18, r: r + n() * 2.4, s: 1.015, o: 1 });
    keys.push({ t: hit + HALF, dx: n() * 3, dy: n() * 3, r: r + n() * 1.1, s: 1, o: 1 });
  }
  if (rest) {
    // Fica: para de tremer e permanece ali, do mesmo tamanho.
    keys.push({ t: tOut, ...rest, o: 1 });
    return keys;
  }
  keys.push({ t: tOut, dx: n() * 6, dy: -12, r: r + n() * 3, s: 1.05, o: 1 });
  keys.push({ t: tOut + HALF, ...hidden });
  return keys;
}

/** Flash da lâmpada: opacidade por instante, com corte seco. */
function flashFrames(): Keyframe[] {
  const pulses: [number, number, number][] = [
    [0, 70, 1],
    [T.wordmark, HALF, 0.55],
    [T.reveal, HALF, 0.35],
  ];
  const out: Keyframe[] = [];
  for (const [t, d, o] of pulses) {
    out.push({ offset: t / T.end, opacity: o, easing: CUT });
    out.push({ offset: (t + d) / T.end, opacity: 0, easing: CUT });
  }
  out.push({ offset: 1, opacity: 0 });
  return out;
}

/** Retrato ganha 20% de tamanho: a tela é estreita e o vmin é a largura. */
const fit = (size: number, portrait: boolean) => (portrait ? size * 1.2 : size);

/** Uma arte num lugar da composição: centro em %, largura em vmin, rotação e entrada. */
type Placed = { s: Sticker; x: number; y: number; width: number; r: number; t: number };

/** Fisher-Yates: todas as ordens com a mesma chance. */
function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Distribui as artes pelos lugares. Cada lugar guarda a "área" da arte original dele; a arte
 * nova ocupa a mesma área com a própria proporção, sem passar de SLOT_MAX_SIDE.
 */
function deal(portrait: boolean): Placed[] {
  const art = SHUFFLE_SLOTS ? shuffle(STICKERS) : STICKERS;
  return STICKERS.map((home, i) => {
    const a = art[i];
    const side = fit(home.size, portrait) * Math.sqrt(home.h / home.w);
    let width = side * Math.sqrt(a.w / a.h);
    const tallest = Math.max(width, (width * a.h) / a.w);
    if (tallest > SLOT_MAX_SIDE) width *= SLOT_MAX_SIDE / tallest;
    const [x, y] = portrait ? home.pt : home.at;
    return { s: a, x, y, width, r: home.r, t: home.t };
  });
}

const place = (p: Placed) =>
  ({ "--x": `${p.x}%`, "--y": `${p.y}%`, "--s": p.width }) as React.CSSProperties;

/** Áreas proibidas da hero, medidas agora: nav, título, subtítulo, botão e imagens de baixo. */
function avoidRects(): DOMRect[] {
  return [...document.querySelectorAll<HTMLElement>("[data-intro-avoid]")]
    .flatMap((el) => (el.dataset.introAvoid === "children" ? [...el.children] : [el]))
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0);
}

/** O sticker caiu em espaço livre? Caixa girada (um pouco recolhida: cantos transparentes). */
function landsFree(p: Placed, avoid: DOMRect[]): boolean {
  const vw = innerWidth;
  const vh = innerHeight;
  const w = (p.width * Math.min(vw, vh)) / 100;
  const h = (w * p.s.h) / p.s.w;
  const rad = (p.r * Math.PI) / 180;
  const bw = (Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))) * 0.9;
  const bh = (Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad))) * 0.9;
  const cx = (p.x / 100) * vw;
  const cy = (p.y / 100) * vh;
  const box = { l: cx - bw / 2, r: cx + bw / 2, t: cy - bh / 2, b: cy + bh / 2 };
  const seen =
    (Math.max(0, Math.min(box.r, vw) - Math.max(box.l, 0)) *
      Math.max(0, Math.min(box.b, vh) - Math.max(box.t, 0))) /
    (bw * bh);
  if (seen < STAY_MIN_VISIBLE) return false;
  const m = STAY_MARGIN;
  return !avoid.some(
    (a) => box.l < a.right + m && box.r > a.left - m && box.t < a.bottom + m && box.b > a.top - m,
  );
}

const keptPlace = (p: Placed): KeptPlace => ({
  id: p.s.id,
  src: stickerSrc(p.s.id),
  w: p.s.w,
  h: p.s.h,
  x: p.x,
  y: p.y,
  width: p.width,
  r: p.r,
});

/**
 * Abertura "Xerox Sticker Bomb" (Etapa 4, experimental).
 * Roda por cima da hero, que carrega normalmente por baixo. Só anima transform e opacidade.
 * Clique, toque, roda do mouse ou Esc pulam. Sem stickers a tempo, a página aparece direto.
 */
export function StickerBomb() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stickerRefs = useRef<(HTMLImageElement | null)[]>([]);
  const wordRef = useRef<HTMLImageElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  /** Arte em cada lugar desta abertura. */
  const [deck, setDeck] = useState<Placed[]>([]);
  /** Quem ficou na hero; vazio se a abertura não chegou a tocar. */
  const [kept, setKept] = useState<KeptPlace[]>([]);

  // O script de boot do layout já decidiu antes do paint; aqui só se lê a decisão.
  useEffect(() => {
    const host = rootRef.current?.closest<HTMLElement>("[data-nb]");
    if (!INTRO_ENABLED || host?.getAttribute("data-intro") !== "on") return;
    hostRef.current = host;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decisão vem do DOM marcado antes da hidratação
    setDeck(deal(matchMedia("(orientation: portrait)").matches));
    setPhase("play");
  }, []);

  useEffect(() => {
    if (phase !== "play") return;
    const anims: Animation[] = [];
    let over = false;
    // Inspeção: /v5?intro=1200 congela a abertura em 1200 ms, sem pular nem sair.
    const freezeAt = Number(new URLSearchParams(location.search).get(INTRO_FORCE_PARAM));
    const frozen = Number.isFinite(freezeAt) && freezeAt > 1;
    let played = false;
    let stay: Placed[] = [];
    const finish = () => {
      if (over) return;
      over = true;
      stop();
      setKept(played ? stay.map(keptPlace) : []);
      setPhase("done");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    const listen = () => {
      window.addEventListener("pointerdown", finish, { passive: true });
      window.addEventListener("wheel", finish, { passive: true });
      window.addEventListener("keydown", onKey);
    };
    const stop = () => {
      clearTimeout(budget);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("keydown", onKey);
      for (const a of anims) a.cancel();
    };
    if (!frozen) listen();

    // Sem os stickers decodificados a tempo, a página aparece sem abertura.
    const budget = window.setTimeout(finish, T.loadBudget);
    const imgs = [...stickerRefs.current, wordRef.current].filter(
      (i): i is HTMLImageElement => !!i,
    );
    Promise.all(imgs.map((i) => i.decode()))
      .then(() => {
        if (over) return;
        clearTimeout(budget);
        try {
          sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        } catch {}
        played = true;
        play();
      })
      .catch(finish);

    function play() {
      const opts: KeyframeAnimationOptions = { duration: T.end, fill: "forwards" };
      const add = (el: Element | null, frames: Keyframe[], o: KeyframeAnimationOptions = opts) => {
        if (el) anims.push(el.animate(frames, o));
      };

      // Filtro 1: aptos (espaço livre). Filtro 2: sorteio de STAY_COUNT entre eles.
      const avoid = avoidRects();
      stay = shuffle(deck.filter((p) => landsFree(p, avoid))).slice(0, STAY_COUNT);

      const order = [...deck.keys()].reverse();
      deck.forEach((p, i) => {
        const out = T.exit + order.indexOf(i) * T.exitStep;
        const rest = stay.includes(p) ? { dx: 0, dy: 0, r: p.r, s: 1 } : undefined;
        add(stickerRefs.current[i], toFrames(track(p.t, out, p.r, i + 1, 1.16, rest)));
      });
      add(wordRef.current, toFrames(track(T.wordmark, T.wordmarkOut, -3, 99, 1.2)));
      add(coverRef.current, [
        { offset: 0, opacity: 1, easing: CUT },
        { offset: T.reveal / T.end, opacity: 0, easing: CUT },
        { offset: 1, opacity: 0 },
      ]);
      add(flashRef.current, flashFrames());
      // A varredura é luz, não papel: essa corre contínua.
      add(
        scanRef.current,
        [
          { transform: "translateX(-30vw)", opacity: 1 },
          { transform: "translateX(110vw)", opacity: 1 },
        ],
        { duration: T.scan, easing: "linear", fill: "forwards" },
      );

      if (frozen) {
        for (const a of anims) {
          a.pause();
          a.currentTime = Math.min(freezeAt, T.end);
        }
        return;
      }
      const start = document.timeline.currentTime;
      for (const a of anims) a.startTime = start;
      anims[0]?.finished.then(finish, () => {});
    }

    // StrictMode do dev roda o efeito duas vezes: a primeira rodada não pode tocar.
    return () => {
      over = true;
      stop();
    };
  }, [phase, deck]);

  // Libera a página no mesmo commit que troca a abertura pelos stickers que ficam: sem um
  // quadro vazio entre os dois.
  useLayoutEffect(() => {
    if (phase === "done") hostRef.current?.setAttribute("data-intro", "done");
  }, [phase]);

  if (phase === "done") {
    if (kept.length === 0) return null;
    return (
      <div className={styles.rest} aria-hidden="true">
        {kept.map((k) => (
          <KeptSticker key={k.id} place={k} />
        ))}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div ref={coverRef} className={styles.cover} />
      {phase === "play"
        ? deck.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- quadros de animação, não conteúdo
            <img
              key={p.s.id}
              ref={(el) => {
                stickerRefs.current[i] = el;
              }}
              className={styles.sticker}
              src={stickerSrc(p.s.id)}
              width={p.s.w}
              height={p.s.h}
              alt=""
              draggable={false}
              decoding="async"
              style={place(p)}
            />
          ))
        : null}
      {phase === "play" ? (
        // eslint-disable-next-line @next/next/no-img-element -- quadro de animação, não conteúdo
        <img
          ref={wordRef}
          className={styles.wordmark}
          src={stickerSrc(WORDMARK.id)}
          width={WORDMARK.w}
          height={WORDMARK.h}
          alt=""
          draggable={false}
          decoding="async"
        />
      ) : null}
      <div ref={flashRef} className={styles.flash} />
      <div ref={scanRef} className={styles.scan} />
    </div>
  );
}
