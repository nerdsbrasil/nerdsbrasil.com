import { Hero } from "@/components/landing/hero/hero";
import { StickerBomb } from "@/components/landing/intro/sticker-bomb";
import { SpringCursor } from "@/components/landing/cursor/spring-cursor";

export default function V5Page() {
  return (
    <>
      {/* Etapa 4 (experimental): abertura por cima da hero. Desligar em sticker-bomb.config.ts. */}
      <StickerBomb />
      <Hero />
      {/* Etapa 5 (experimental): cursor com mola só nas zonas com data-cursor. */}
      <SpringCursor />
    </>
  );
}
