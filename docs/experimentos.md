# Experimentos — backlog

Uma etapa por vez. Cada etapa termina com screenshot em 1920 × 1080, revisão visual e aprovação
antes da próxima. Direção geral em [direcao-criativa.md](./direcao-criativa.md).

Status: `pendente` · `em andamento` · `em revisão` · `aprovado` · `descartado`

## Etapa 1 — Base visual (aprovado)

Fundação antes de qualquer efeito.

- [x] Arquivo de tokens (cores, tipografia, motion, z-index) importado pelo layout `/v5`.
- [x] Título em Newsreader Italic (~720, opsz 72); ajustar tracking e sublinhado.
- [x] Intern via `next/font/local` na nav, subtítulo e botões.
- [x] Botão "Entrar" na nav, mesmo acabamento do CTA em versão menor.
- [x] `lib/prefs.ts` com som desligado por padrão; `playTap` respeita a preferência.
- [x] Revisão de foco, contraste e landmarks.

## Etapa 2 — Keycaps da nav (aprovado)

- [x] Componente `Keycap` em CSS: teclas soltas no papel (sem placa), 44 px, topo côncavo,
      saia em bisel, curso de 5 px por ponteiro e teclado, legenda em pixel 10 × 10 a 2 px.
- [x] Material: grafite no tema claro, marfim no escuro (inverte junto com tinta/papel).
      Cobalto e marfim testados no claro; marfim some no papel, cobalto fica como alternativa.
- [x] Som ON/OFF, persistido, desligado por padrão. LED lima estilo Caps Lock quando ligado.
      Clique sintetizado com Web Audio (estalo filtrado + corpo grave na descida, estalo agudo
      no retorno da mola). Sem arquivos de áudio.
- [x] Tema claro/escuro, persistido, script inline aplica o tema antes do primeiro paint.
      Troca com círculo nascendo na tecla (View Transitions); instantânea sem suporte ou com
      movimento reduzido.
- [x] Nav: links somem abaixo de 1024 px; "Entrar" sai abaixo de 480 px (CTA cobre).
- [x] Recortes no tema escuro em duotone grafite/creme (filtro SVG `#nb-duotone-night`);
      a sombra é a cor do papel escuro, então a foto se funde ao fundo.
- [ ] Navegação client-side de outra rota para `/v5` não roda o script inline; o tema é
      aplicado no efeito do `NavControls` (pode piscar uma vez).

## Etapa 3 — Elemento celeste (aprovado)

- [x] 3C. Terra Dusk (OriginKit) em dither, atrás da montanha.
      Código colado do OriginKit em `components/originkit/ui/`, montado por
      `components/landing/hero/hero-sky.tsx` com `next/dynamic` (só cliente).
      Planeta nasce atrás dos picos da montanha (camada `planet` da colagem, z abaixo da
      montanha), como lua entre os morros. Sol fixo (135°, 80% de dia), velocidade 3, sem
      estrelas, sem arrasto nem hover.
      Dither 1-bit ordenado (Bayer 4×4, ponto de 2 px) com contorno de um ponto, nas cores
      `--nb-planet-lo/hi/ring`: grafite sobre creme no claro, creme sobre grafite no escuro,
      o mesmo duotone das fotos. O halo da atmosfera sai no modo dither.
      35% da cor real do planeta volta por baixo do dither (prop `dither.color`), a pedido:
      oceano azul e terra aparecem, sem perder a textura de impressão.
      Adaptações no `terra-dusk.tsx`: prop `dither` (lida ao vivo, troca de tema sem remontar);
      `loseContext()` removido da limpeza (StrictMode do dev devolvia o contexto perdido).
      Texturas hospedadas em `public/planet/` (antes vinham do unpkg em tempo de execução):
      as mesmas imagens do three-globe@2.31.0 (NASA Blue Marble e Black Marble, máscara de
      oceano, relevo e nuvens), reduzidas a 2048x1024 e convertidas para WebP. Nuvens viram
      cinza sem alfa e o componente lê o canal 0. Total caiu de ~8 MB para ~870 KB.
      `NIGHT_W` passou de 4096 para 2048 no `terra-dusk.tsx`.
      Grin Iris saiu da hero (competia com o título e as teclas). Fica em `grin-iris.tsx` e
      `HeroEye` para uma seção própria (Comunidade ou 404).
- [x] Teclas da nav trocadas pelo Mood Spire: `nav-controls.tsx`. Duas teclas 3D em
      linha, fundo transparente. Som: vidro cobalto, legenda "off"/"on". Tema: tecla de rosto
      lima que sorri no claro e fica triste, azulada e caída no escuro. O clique no canvas chama
      `onKeyPress`; botões invisíveis por cima mantêm teclado e leitor de tela. As keycaps CSS
      antigas da Etapa 2 foram removidas.
      Adaptações no `mood-spire.tsx`: props `onKeyPress` e `transparent`; `autoClear` desligado
      na renderização da cena (o hack de `getClearAlpha` fazia o three limpar a cena com alpha 1,
      e o fundo passava pelo ACES e saía uns 11% mais escuro); halo do bloom some perto da borda
      no modo transparente.
      Bloom só no tema escuro (60); no claro fica 0, porque o brilho somado ao papel creme
      virava um halo esbranquiçado em volta da tecla verde.

- [x] 3A. Olho-sol em SVG: descartado em favor do Grin Iris. Arquivos removidos.
- [x] 3B. Planeta em retícula com Three.js: descartado em favor do Terra Dusk. Arquivos e
      `public/hero/earth-mask.webp` removidos.
- Limpeza: foram para a Lixeira `keycap.tsx`, `keycap.module.css`, `pixel-icon.tsx`,
  `celestial.tsx`, `eye-sun.*`, `halftone-planet.*`, `earth-mask.webp`, além dos tokens
  `--nb-key-*`, `--nb-sun-*`, `--nb-moon-craters` e `--nb-planet-paper/ink/line`.
  O Grin Iris continua no repositório para teste futuro.

## Etapa 4 — Abertura "Xerox Sticker Bomb" (aprovado)

Abertura curta em que os stickers da marca são os protagonistas: fotocopiadora, sticker bombing,
serigrafia e fanzine. Componente isolado em `components/landing/intro/`.

- [x] Duração de 2,8 s, só na primeira visita da sessão (`sessionStorage`, chave `nb:intro`).
- [x] A hero carrega normalmente por baixo. A abertura não segura conteúdo, só cobre a tela.
- [x] Clique, toque, roda do mouse ou Esc pulam. `prefers-reduced-motion`: sem abertura.
- [x] Se um sticker não carregar em 1,3 s, a página aparece direto, sem abertura.
- [x] Anima só `transform` e `opacity`, com a Web Animations API. Sem dependência nova.
- [x] Testada em desktop e celular, temas claro e escuro.

**Curadoria.** Entram 19 dos 21 stickers, recortados no limite do alfa e convertidos em WebP
(cerca de 1,6 MB no total, em `public/intro/`). Eles só são baixados quando a abertura roda.
Ficam de fora só as duas peças com sangue escorrendo: a pilha de caveiras e as caveiras
derretendo. O wordmark é o sticker oficial "Nerds Brasil" (estrela lima com retícula).

**Coreografia.**

| Tempo | O que acontece |
| --- | --- |
| 0–200 ms | Clarão da copiadora e barra de luz varrendo a tela |
| 200–700 ms | Seis stickers grandes entram, um por quadro, alguns cortados pela borda |
| 800 ms | Primeiro impacto: todos dão um tranco de um quadro |
| 820–1180 ms | Mais treze stickers menores, por cima e entre os grandes, a cada 30 ms |
| 1230 ms | Segundo impacto, clarão curto e o wordmark assume o centro |
| 1230–1800 ms | Pico segurado: tudo colado, o wordmark no centro |
| 1800 ms | Corte do papel: a hero aparece por trás dos stickers |
| 1840–2596 ms | Stickers descolam em ordem inversa, um a cada 42 ms (meio quadro); os quatro sorteados ficam parados onde estão |
| 2680–2760 ms | O wordmark sai e a abertura termina |

A primeira versão terminava em 1,9 s e saía rápido demais; o pico e a saída foram alongados
a pedido.

Cada sticker entra num "tapa" (um quadro maior e torto) e depois treme a 12 fps, como
stop-motion. Todos os quadros usam `steps(1, end)`, sem easing elástico. No escuro o clarão é
mais contido. Se os stickers não carregarem em 1,3 s, a página aparece direto.

**Stickers que ficam.** A cada abertura as artes são embaralhadas pelos 19 lugares da
composição (`SHUFFLE_SLOTS`): os lugares (posição, rotação, tempo) continuam curados, mas qual
arte cai em cada um muda. A arte nova ocupa a mesma área que a original do lugar, com a própria
proporção. Depois vêm dois filtros:

1. Aptos: só os stickers que caíram em espaço livre da hero. A caixa do sticker não pode encostar
   na nav, no título, no subtítulo, no botão nem nas imagens de baixo (estádio, montanha,
   planeta), e pelo menos 60% dela precisa estar na tela (`STAY_MIN_VISIBLE`). As áreas
   proibidas são medidas no DOM na hora (marcadas na hero com `data-intro-avoid`), então o mesmo
   código serve para desktop e celular. No desktop o espaço livre são as laterais do título; no
   celular, a faixa entre o botão e o planeta.
2. Sorteio: 4 (`STAY_COUNT`) entre os aptos, todos com a mesma chance.

Quem fica para de tremer e fica exatamente onde apareceu, do mesmo tamanho. Se houver menos de 4
aptos, ficam só os aptos. Para sempre haver lugar livre, seis stickers pequenos do segundo ato
mudaram de lugar (brain-toaster, eyeball, toy-machine, sardine, egg-turntable, tooth-can).
Simulação com 4.000 aberturas: 4 a 6 aptos no desktop (1366, 1628 e 1920 px) e 4 a 8 no
celular (360, 375 e 390 px), então sempre ficam 4. Só aparecem depois
que a abertura tocou; em visitas sem abertura a hero fica como estava.

Dá para arrastar cada um. O arrasto é molinho: o sticker segue o ponteiro com atraso de mola,
balança e inclina na direção do movimento, estica com a velocidade, passa um pouco do ponto ao
soltar e assenta. O que está sendo arrastado vai para a frente. Não sai da área da hero, rola
com a página e não bloqueia clique fora dele. Feito com `motion` (`useSpring`, `useVelocity`),
só com transform.

**Como ajustar ou desligar.**

- Desligar: `INTRO_ENABLED = false` em `sticker-bomb.config.ts`. O script de boot some do HTML.
- Forçar para teste: `/v5?intro=1`.
- Inspecionar um quadro: `/v5?intro=1200` congela a abertura em 1200 ms, sem pular nem sair.
- Posições, tamanhos, rotações e tempos ficam todos em `sticker-bomb.config.ts`, separados para
  paisagem e retrato.
- Cada arte sempre no mesmo lugar: `SHUFFLE_SLOTS = false`.
- Áreas proibidas: atributo `data-intro-avoid` na hero (`"children"` mede cada filho).

## Etapa 5 — Cursor com mola (aprovado)

Componente isolado em `components/landing/cursor/spring-cursor.tsx`, montado uma vez em
`app/v5/page.tsx`. Implementação própria com `motion`, sem dependência nova.

- [x] Só em zonas marcadas: qualquer elemento com `data-cursor="rótulo"`. Fora delas fica o
      cursor nativo. Hoje são duas zonas:
      - stickers que ficaram da abertura: "arrasta", e "solta" enquanto o sticker está seguro;
      - botão "Vem construir": "abre o discord" (prop `cursor` do `PressButton`).
- [x] Seta cobalto com contorno de papel e sombra sólida de tinta. A seta quase cola no
      ponteiro (mola rígida) para não atrasar o clique e encolhe um pouco ao apertar.
- [x] Etiqueta lima, pendurada pela quina de cima da seta, com mola frouxa: chega atrasada e
      balança até 16° conforme a velocidade horizontal.
- [x] Desligado em toque e em ponteiro grosso (`(hover: hover) and (pointer: fine)`). O cursor
      nativo só some dentro das zonas e só depois que o componente confirmou ponteiro fino
      (atributo `data-cursor-live` no wrapper `[data-nb]`). Sem JavaScript, nada muda.
- [x] Movimento reduzido: seta e etiqueta seguem o ponteiro sem mola e sem balanço.
- [x] Página rolando com o ponteiro parado: a zona é recalculada. Ponteiro saindo da janela
      esconde o cursor.
- [x] Decorativo (`aria-hidden`, `pointer-events: none`): não muda foco, teclado nem clique.
- [x] Testado em claro e escuro; toque simulado esconde a etiqueta.
- [ ] Multiplayer real fica para depois; nada de visitantes simulados.

**Como ajustar ou desligar.**

- Desligar: remover `<SpringCursor />` de `app/v5/page.tsx`. As zonas voltam ao cursor nativo.
- Nova zona: `data-cursor="rótulo"` no elemento. Rótulo curto, de uma a três palavras.
- Molas e balanço: `TIP`, `TAG` e `VMAX` no topo de `spring-cursor.tsx`.

## Etapa 6 — Anotações científicas (descartada)

Testada numa seção Projetos nova (os 4 projetos da v3), com fórmulas e diagramas em traço único
Hershey, tinta a 8%, escritos traço por traço por `stroke-dashoffset`. O usuário não gostou nem
da seção nem das anotações; as duas foram apagadas (componentes, dados, gerador e token
`--nb-notes-opacity`). O link "Projetos" da nav voltou a não ter destino na `/v5`.

## Extra — Seta azul como cursor padrão (aprovado)

A seta azul do cursor com mola (Etapa 5) agora é o cursor da `/v5` inteira, não só das zonas
marcadas. As zonas `data-cursor` continuam ganhando a etiqueta ("abre o discord", "arrasta",
"solta").

- [x] Campos de texto (`input`, `textarea`, `select`, `contenteditable`) mantêm o cursor nativo.
- [x] Etiquetas novas na nav: tecla de som ("liga o som" / "desliga o som"), tecla de tema
      ("modo escuro" / "modo claro") e "Entrar" ("entra no discord"). As teclas são canvas com
      botões transparentes por cima, então `nav-controls.tsx` escolhe o rótulo pela metade do
      grupo sob o ponteiro.
- [x] Perto da borda direita (últimos 200 px) a etiqueta pendura para a esquerda, para não ser
      cortada.
- [x] Mouse sai da janela: a seta some. Toque e ponteiro grosso: cursor nativo, sem seta.
- [x] Camada do cursor subiu para `--nb-z-cursor: 110`, acima da abertura (`--nb-z-overlay`),
      senão a página ficaria sem cursor durante o Sticker Bomb.
- [x] Sem JavaScript, o cursor nativo fica (o CSS só esconde o nativo com `data-cursor-live`).

**Como voltar ao comportamento só por zona.** Em `app/v5/tokens.css`, trocar o seletor do
`cursor: none` por `[data-cursor]`; em `spring-cursor.tsx`, a opacidade da seta volta a seguir
`label` em vez de `inside`.

## Extra — Parallax da colagem da hero (aprovado)

As camadas separadas da colagem (`data-layer`) se movem em profundidades diferentes **só na
rolagem** (o usuário pediu sem efeito de mouse). Componente
`components/landing/hero/collage-parallax.tsx`; a hero só troca a `div` da colagem por ele, sem
mudança de layout.

- [x] Enquanto a hero sai da tela, a montanha atrasa 14% da rolagem e o planeta 32%: o planeta
      afunda atrás da montanha. O estádio, na frente, acompanha a página.
- [x] Intensidade proporcional à largura da colagem (mínimo 45%, no celular).
- [x] Movimento reduzido: parado. Hero fora da tela: sem quadros.
- [x] Mexe só em `--y`, a variável que o CSS das camadas já previa.

**Como ajustar.** Tabela `DEPTH` em `collage-parallax.tsx`. Desligar: voltar a colagem para
`<div className={styles.collage} aria-hidden="true" data-intro-avoid="children">`.

## Ideias futuras (sem etapa)

- Stickers arrastáveis com física leve.
- Easter eggs (Konami, terminal escondido).
- Interações de computador antigo.
- Variações sazonais (Copa, Carnaval, São João).
- Recortes separados de torcida e prédios para animação independente.
- Assets da hero em resolução 2× (≥ 3344 px).
