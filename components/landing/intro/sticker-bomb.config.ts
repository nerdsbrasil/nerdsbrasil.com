// Sem imports: o layout de servidor usa o script de boot daqui.

/**
 * Etapa 4: abertura "Xerox Sticker Bomb".
 * Desligar tudo: INTRO_ENABLED = false (o script de boot não marca a página e o
 * componente não renderiza nada).
 */
export const INTRO_ENABLED = true;

/** Marca de sessão: a abertura roda uma vez por aba/sessão. */
export const INTRO_SESSION_KEY = "nb:intro";

/** Query para forçar a abertura em testes: /v5?intro=1 */
export const INTRO_FORCE_PARAM = "intro";

/** Pasta dos stickers da abertura (WebP recortados, ver docs/experimentos.md). */
const DIR = "/intro/";

export type Sticker = {
  id: string;
  /** Dimensões do arquivo, para reservar a proporção antes de decodificar. */
  w: number;
  h: number;
  /** Largura em vmin. */
  size: number;
  /** Centro em % da viewport: paisagem e retrato. */
  at: [number, number];
  pt: [number, number];
  /** Rotação em graus. */
  r: number;
  /** Entrada, ms desde o início. */
  t: number;
};

/**
 * Stickers que ficam. Dois filtros, a cada abertura:
 * 1. Aptos: só os que caíram em espaço livre da hero. A caixa do sticker não pode encostar na
 *    nav, no título, no subtítulo, no botão nem nas imagens de baixo (estádio, montanha,
 *    planeta), todos marcados na hero com `data-intro-avoid`, e
 *    pelo menos STAY_MIN_VISIBLE dela precisa estar dentro da tela. Medido no DOM, então vale
 *    para desktop e celular sem tabela à parte.
 * 2. Sorteio: STAY_COUNT entre os aptos, todos com a mesma chance.
 * Quem fica não muda de tamanho nem de lugar. Depois o visitante pode arrastar.
 */
export const STAY_COUNT = 4;
export const STAY_MIN_VISIBLE = 0.6;
/** Folga (px) em volta das áreas proibidas. */
export const STAY_MARGIN = 10;

/**
 * Embaralha a cada abertura qual arte cai em qual lugar da composição. Os lugares (posição,
 * rotação, tempo, tamanho) continuam curados; a arte muda, e com ela quem pode ficar.
 * O tamanho é recalculado pela área, para uma arte estreita não virar uma torre.
 */
export const SHUFFLE_SLOTS = true;
/** Maior lado de um sticker, em vmin, depois da troca de lugar. */
export const SLOT_MAX_SIDE = 78;

/**
 * Curadoria (19 de 21): traço de gravura/retícula sobre papel creme. Ficam de fora só as duas
 * peças com sangue escorrendo (pilha de caveiras e caveiras derretendo).
 * Ato 1: seis peças grandes, sangrando pelas bordas, uma por quadro.
 * Ato 2: treze menores e rápidas, por cima e entre as grandes, adensando até o pico.
 */
export const STICKERS: Sticker[] = [
  // Ato 1
  { id: "einstein", w: 800, h: 793, size: 62, at: [19, 48], pt: [30, 28], r: -7, t: 200 },
  { id: "astronaut", w: 800, h: 628, size: 60, at: [82, 28], pt: [70, 64], r: 5, t: 300 },
  { id: "old-skeleton", w: 450, h: 760, size: 34, at: [53, 60], pt: [76, 27], r: 4, t: 400 },
  { id: "dog", w: 643, h: 720, size: 44, at: [36, 14], pt: [27, 70], r: -5, t: 500 },
  { id: "snake-phone", w: 577, h: 640, size: 38, at: [70, 86], pt: [80, 92], r: -9, t: 600 },
  { id: "dragon", w: 540, h: 640, size: 38, at: [93, 72], pt: [20, 95], r: 8, t: 700 },
  // Ato 2
  { id: "brain-toaster", w: 625, h: 680, size: 30, at: [13, 40], pt: [16, 66], r: 10, t: 820 },
  { id: "skeleton", w: 446, h: 680, size: 22, at: [64, 22], pt: [52, 46], r: -8, t: 850 },
  { id: "cassette-head", w: 561, h: 600, size: 27, at: [43, 91], pt: [50, 7], r: 7, t: 880 },
  { id: "eyeball", w: 320, h: 640, size: 13, at: [31, 64], pt: [90, 64], r: -14, t: 910 },
  { id: "toy-machine", w: 640, h: 505, size: 25, at: [10, 22], pt: [18, 7], r: -6, t: 940 },
  { id: "challenger", w: 491, h: 640, size: 23, at: [91, 47], pt: [86, 11], r: 6, t: 970 },
  { id: "moka-octopus", w: 528, h: 600, size: 22, at: [61, 41], pt: [50, 85], r: -6, t: 1000 },
  { id: "brain-plug", w: 509, h: 560, size: 21, at: [24, 89], pt: [10, 27], r: 11, t: 1030 },
  { id: "sardine", w: 479, h: 600, size: 21, at: [45, 35], pt: [68, 69], r: -10, t: 1060 },
  { id: "egg-turntable", w: 492, h: 560, size: 21, at: [86, 50], pt: [42, 72], r: -13, t: 1090 },
  { id: "mad", w: 521, h: 600, size: 23, at: [3, 50], pt: [6, 74], r: 9, t: 1120 },
  { id: "tooth-can", w: 476, h: 520, size: 17, at: [92, 22], pt: [93, 74], r: 14, t: 1150 },
  { id: "warning", w: 520, h: 460, size: 17, at: [95, 8], pt: [36, 38], r: -5, t: 1180 },
];

/** Wordmark oficial em sticker (estrela lima com recorte creme). */
export const WORDMARK = { id: "wordmark", w: 1600, h: 526 } as const;

export const stickerSrc = (id: string) => `${DIR}${id}.webp`;

/** Linha do tempo (ms). Ajustada no navegador; ver docs/experimentos.md. */
export const T = {
  /** Lâmpada da copiadora varre a tela. */
  scan: 200,
  /** Impactos: as peças já coladas dão um tranco de um quadro. */
  impacts: [820, 1230],
  /** Wordmark assume a cena. */
  wordmark: 1230,
  /** Papel some num corte seco; a hero aparece por trás dos stickers. */
  reveal: 1800,
  /** Stickers saem do último para o primeiro, um a cada `exitStep` (meio quadro). */
  exit: 1840,
  exitStep: 42,
  wordmarkOut: 2680,
  end: 2760,
  /** Um quadro de stop-motion (12 fps). */
  frame: 84,
  /** Tempo máximo esperando os stickers; passou disso, a página aparece sem abertura. */
  loadBudget: 1300,
} as const;

/**
 * Script inline do layout: decide antes do primeiro paint se a abertura roda, marca o
 * wrapper com data-intro="on" (o CSS cobre a hero com papel) e já começa a baixar os stickers.
 */
export const INTRO_BOOT_SCRIPT = INTRO_ENABLED
  ? `(function(){try{var el=document.currentScript.parentElement;var force=new URLSearchParams(location.search).has(${JSON.stringify(
      INTRO_FORCE_PARAM,
    )});if(!force){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem(${JSON.stringify(
      INTRO_SESSION_KEY,
    )}))return}el.setAttribute("data-intro","on");var s=${JSON.stringify(
      [...STICKERS, WORDMARK].map((s) => stickerSrc(s.id)),
    )};window.__nbIntro=s.map(function(u){var i=new Image();i.decoding="async";i.src=u;return i})}catch(e){}})()`
  : "";
