import Image from "next/image";
import Link from "next/link";
import { PressButton } from "@/components/landing/ui/press-button";
import { CollageParallax } from "./collage-parallax";
import { HeroPlanet } from "./hero-sky";
import { NavControls } from "./nav-controls";
import { BrushUnderline, HandArrow } from "./strokes";
import styles from "./hero.module.css";

const DISCORD_INVITE = "https://discord.gg/nerdsbrasil";

const NAV_LINKS = [
  { label: "Projetos", href: "#projetos" },
  { label: "Revista", href: "#revista" },
  { label: "Comunidade", href: "#comunidade" },
  { label: "Hackathons", href: "#hackathons" },
] as const;

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <header className={styles.nav} data-intro-avoid="">
        <Link href="/v5" className={styles.wordmark} aria-label="Nerds Brasil, início">
          <span className={styles.wordmarkText}>Nerds Brasil</span>
          <BrushUnderline className={styles.wordmarkStroke} />
        </Link>

        <nav aria-label="Principal">
          <ul className={styles.links}>
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a className={styles.link} href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <NavControls />
          <PressButton
            href={DISCORD_INVITE}
            size="sm"
            external
            className={styles.entry}
            cursor="entra no discord"
          >
            Entrar
          </PressButton>
        </div>
      </header>

      <div className={styles.content} data-intro-avoid="children">
        <h1 id="hero-title" className={styles.title}>
          <span className={styles.titleLine}>Construa</span>
          <span className={styles.titleLine}>
            coisas{" "}
            <span className={styles.highlight}>
              <span className={styles.highlightText}>estranhas</span>
              <BrushUnderline className={styles.underline} />
            </span>
            .
          </span>
          <HandArrow className={styles.arrow} />
        </h1>

        <p className={styles.subtitle}>
          Um clube brasileiro para quem gosta de transformar ideias questionáveis em projetos
          reais.
        </p>

        <PressButton href={DISCORD_INVITE} external className={styles.cta} cursor="abre o discord">
          Vem construir
        </PressButton>
      </div>

      <CollageParallax className={styles.collage}>
        <div className={`${styles.layer} ${styles.planet}`} data-layer="planet">
          <HeroPlanet />
        </div>
        <div
          className={`${styles.layer} ${styles.mountain}`}
          data-layer="mountain"
        >
          <Image
            src="/hero/mountain.webp"
            alt=""
            width={1616}
            height={359}
            sizes="48vw"
            unoptimized
            loading="eager"
          />
        </div>
        <div
          className={`${styles.layer} ${styles.stadium}`}
          data-layer="stadium"
        >
          <Image
            src="/hero/stadium.webp"
            alt=""
            width={1672}
            height={297}
            sizes="100vw"
            unoptimized
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </CollageParallax>

      <DuotoneFilters />

      <div className={styles.grain} aria-hidden="true" />
    </section>
  );
}

/**
 * Duotone noturno: luminância da foto mapeada de grafite (= papel escuro, #15130F)
 * até creme (#DCD1BC). Usado pelos tokens do tema escuro.
 */
function DuotoneFilters() {
  return (
    <svg className={styles.filters} aria-hidden="true" focusable="false">
      <filter id="nb-duotone-night" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.082 0.4 0.863" />
          <feFuncG type="table" tableValues="0.075 0.37 0.82" />
          <feFuncB type="table" tableValues="0.059 0.32 0.737" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
