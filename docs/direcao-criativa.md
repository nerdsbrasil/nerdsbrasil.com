# Nerds Brasil — Direção criativa web

Documento vivo. Registra decisões de linguagem visual, motion e engenharia da landing.
Backlog de experimentos: [experimentos.md](./experimentos.md).

## 1. Tese

O site é um lugar da internet para explorar, não uma página institucional.
Base minimalista e editorial; momentos pontuais de estranheza recompensam quem fica.

Regra de ouro: **um gesto estranho por tela**. Se duas coisas pedem atenção ao mesmo tempo, uma sai.

## 2. Linguagem visual

- Papel creme com textura sutil como superfície única.
- Fotografia preto e branco, halftone e xerox como matéria-prima.
- Cor só como intervenção: lima marca, cobalto aponta, vermelho e amarelo são raros.
- Recorte de papel e traço à mão como gestos gráficos; nunca colagem maximalista na interface.
- O moodboard é repertório, não layout.

### Paleta (tokens)

| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#F8F0E3` | fundo |
| `--ink` | `#121212` | texto, traço |
| `--ink-soft` | `#2A2724` | texto secundário |
| `--lime` | `#C7FF3A` | destaque, CTA |
| `--lime-deep` | `#8FBF17` | profundidade do CTA |
| `--cobalt` | `#0B4ED5` | setas, anotações, planeta |
| `--red` | `#E94425` | intervenção rara |
| `--yellow` | `#F4C52C` | intervenção rara |

## 3. Tipografia

### Título editorial: Newsreader Italic

Comparação lado a lado contra a referência aprovada (Fraunces, Newsreader, Source Serif 4,
DM Serif Display, Libre Caslon, Gelasio, Playfair, Literata, Lora).

- **Newsreader Italic, peso ~720, opsz 72** é a mais próxima: largura das letras, contraste,
  `C` com terminal em gota, `a` e `h` com a mesma construção. Google Fonts, OFL, variável.
- Fraunces (usada na primeira versão da hero) é estreita e "wonky" demais; a hero perde peso.
- A referência lembra famílias comerciais de jornal (linha Tiempos/Lyon). Se houver orçamento,
  avaliar licença comercial; Newsreader cobre bem sem custo.

### Interface: Intern

- Repositório `bvvst/intern`, variante arredondada da Inter, OFL-1.1.
- Variável com eixos `wght` 100–900 e `opsz` 14–32; arquivo `Intern[opsz,wght].woff2`.
- Sem itálico e sem cirílico/grego. Itálico de interface não é necessário.
- Carregar com `next/font/local` a partir de `public/fonts/` ou `app/fonts/`.
- Usar em navbar, botões, subtítulos, textos corridos e componentes.

### Escala (referência 1920 × 1080)

| Papel | Tamanho | Observação |
|---|---|---|
| Título hero | `clamp(48px, min(7vw, 12.4vh), 150px)` | line-height 0.98, tracking −0.03em |
| Subtítulo | `clamp(17px, 1.4vw, 28px)` | line-height 1.45 |
| Nav / botões | `clamp(15px, 1vw, 19px)` | peso 500–700 |

## 4. Motion

Princípios extraídos de aberturas de identidade (Rebrand Gallery) e de sites premiados:

- **Corte seco > fade.** Montagens usam cortes rápidos (120–200 ms por quadro) e uma única
  desaceleração no final, quando a marca aparece.
- **Enquadramento cheio.** Cada quadro tem uma ideia; tipografia grande ou uma imagem, nunca as duas brigando.
- **Física leve.** Mola amortecida (ζ ≈ 0.7) para tudo que segue o ponteiro; nada que oscile demais.
- **Movimento contínuo só no fundo e lento.** Rotação de planeta, deriva de anotações: abaixo do limiar de atenção.
- **Uma animação concorrente por viewport.** Entrada de uma peça não acontece junto com o loop de outra.

Curvas e durações viram tokens: `--ease-out: cubic-bezier(.2,.7,.2,1)`, `--ease-press: cubic-bezier(.3,.7,.4,1)`,
`--dur-fast: 120ms`, `--dur-base: 240ms`, `--dur-slow: 600ms`.

## 5. Engenharia

- **Stack mantida:** Next 16, React 19, Tailwind v4, `motion` (já instalado), `three` (já instalado).
- **Motion e Three.js quando a peça pedir.** `motion` para molas, timelines e layout; `three`
  para shaders e cenas. Sem GSAP enquanto `motion` resolver.
- **WebGL:** no máximo um contexto ativo na hero. Carregar com `next/dynamic` (`ssr: false`) depois
  do primeiro paint; pausar fora da viewport (IntersectionObserver) e com aba oculta; DPR limitado a 1.5;
  imagem estática de fallback; `prefers-reduced-motion` mostra só o quadro estático.
- **Camadas independentes:** cada asset é um `data-layer` com variáveis `--x`, `--y`, `--s`.
  Animações mexem só em `transform` e `opacity`.
- **Preferências:** som e tema guardados em `localStorage`, lidos com `useSyncExternalStore`.
  Som desligado por padrão — inclusive os taps que já existem em `lib/snd.ts`.
- **Tokens centralizados:** um arquivo de tokens do universo landing, importado pelo layout da rota,
  com tema por `data-theme` no wrapper (o root layout força `dark` para outras rotas).

## 6. Componentes OriginKit — avaliação

O código-fonte só é liberado com login ("Get this Component"), com limite de cópias por dia no plano
gratuito (3/dia) e planos pagos (Pro US$ 79/ano). Não foi encontrada página pública de licença;
**ler os termos na conta antes de copiar qualquer componente**. A avaliação abaixo se baseia na
descrição técnica e na API pública de cada página.

| Componente | Técnica | Encaixe na marca | Recomendação |
|---|---|---|---|
| Terra Dusk | shader de tela cheia, 5 mapas NASA, nuvens, luzes, ACES | Fotorrealista e "sci-fi"; contradiz o halftone | Escrever versão própria com a mesma técnica (esfera resolvida no fragment shader) + retícula halftone cobalto. Mapa NASA Blue Marble é domínio público. |
| Grin Iris | olho ray-traced, íris procedural, veias, tecido vermelho | Ideia ótima, acabamento errado: realista e um pouco gore | Olho próprio em SVG/Canvas 2D com traço de gravura e retícula, como ilustração MAD. Segue o cursor com mola. Leve, sem WebGL. |
| Mood Spire | three.js, bloom, transmissão | Estética certa, custo errado para 2 botões | Keycaps em CSS puro: camadas, sombra sólida, `translateY` no press, legenda em pixel SVG. |
| Chalkflow Geometry | tile infinito de fórmulas em traço único, redesenho por traço | Bom para seções de projetos/pesquisa, não para a hero | Versão própria em SVG com `stroke-dashoffset`, tinta preta, opacidade 6–10%. |
| User Cursor | seta com mola + etiqueta que balança | Bom em zonas específicas | Implementação própria com `motion` (~60 linhas), só em áreas marcadas. Sem simular multiplayer. |

Motivo geral para implementar versões próprias: controle total do acabamento (halftone, papel,
paleta) e menos código pesado de cena. Copiar e adaptar um componente original continua válido
quando acelerar o experimento.

## 7. Repertório cultural

Projeto privado em fase de experimentação. Personagens de anime, mangá, cinema, videogames e
cultura pop entram diretamente em protótipos, colagens e animações, como nos moodboards.
Não substituir referências por versões genéricas.

## 8. Decisões registradas

| Data | Decisão | Motivo |
|---|---|---|
| 2026-12-13 | Hero em `/v5`, assets em camadas independentes | Plano aprovado |
| 2026-12-13 | Título passa de Fraunces para Newsreader Italic | Mais próxima da referência na comparação |
| 2026-12-13 | Interface passa de Figtree para Intern | Pedido de direção; OFL, variável |
| 2026-12-13 | Botão "Entrar" volta para a nav | Passou a fazer parte do escopo |
| 2026-12-13 | Versões próprias inspiradas no OriginKit | Acabamento da marca e peso |
| 2026-12-13 | Cultura pop liberada em protótipos e colagens | Projeto privado em experimentação |
| 2026-12-13 | Tokens com tema claro e escuro desde a base | Preparar keycap de tema |
| 2026-12-13 | Keycaps sem placa: grafite no claro, marfim no escuro | Placa preta pesava; inversão acompanha tinta/papel |
| 2026-12-13 | Recortes em duotone grafite/creme no tema escuro | Fotos integradas ao fundo noturno |
| 2026-12-13 | Clique de tecla sintetizado com Web Audio | Sem assets, variação natural por tecla |
| 2026-12-13 | Troca de tema por círculo a partir da tecla | View Transitions, sem dependência |
| 2026-12-13 | Olho-sol nasce atrás da montanha; lua sonolenta no escuro | Integra o elemento à colagem em vez de flutuar no céu |
| 2026-12-13 | Hero usa Terra Dusk e Grin Iris do OriginKit, juntos | Pedido direto: componentes prontos em vez de versões próprias |
| 2026-12-13 | Teclas da nav passam a ser o Mood Spire (som + rosto do tema) | Pedido direto; o humor do rosto acompanha o tema |
| 2026-12-13 | Hero fica só com o planeta, em dither atrás da montanha; olho sai | Um elemento celeste só; dither casa com o duotone das fotos |
| 2026-12-13 | Etapa 3 aprovada; restos de 3A, 3B e keycaps CSS removidos | Pedido direto; Grin Iris guardado para teste futuro |
| 2026-12-13 | Abertura vira "Xerox Sticker Bomb": 10 stickers curados e wordmark em etiqueta lima | Stickers como protagonistas; wordmark tipográfico no lugar do PNG azul, que destoava do editorial |
| 2026-12-13 | Abertura usa 19 stickers (só os com sangue ficam de fora) e o wordmark oficial em estrela lima | Pedido direto |
| 2026-12-13 | 4 stickers sorteados ficam onde apareceram na abertura e podem ser arrastados com mola | Pedido direto; resto da bomba vira brinquedo, arrasto molinho com atraso |
| 2026-12-13 | Sorteio dos 4 sem filtro e sem encolher: mesma chance para todos, mesmo tamanho e lugar | Pedido direto; o filtro por zona deixava sair quase sempre os mesmos |
| 2026-12-13 | Artes embaralhadas pelos lugares a cada abertura; ficam 4 sorteados entre os que caíram em espaço livre (medido no DOM, vale para celular) | Pedido direto; a hero fica emoldurada sem cobrir texto, e cada visita é diferente |
| 2026-12-13 | Imagens de baixo (estádio, montanha, planeta) também são área proibida para os que ficam; seis lugares pequenos do segundo ato movidos para o espaço livre | Pedido direto; stickers só no papel vazio |
| 2026-12-13 | Etapa 4 aprovada | Aprovação visual do usuário |
| 2026-12-13 | Cursor com mola só nos stickers que ficam ("arrasta"/"solta") e no CTA ("abre o discord") | Zonas onde o rótulo diz algo útil; resto da página mantém o cursor nativo |
| 2026-12-13 | Etapa 5 aprovada | Aprovação visual do usuário |
| 2026-12-13 | Etapa 6 descartada: seção Projetos e anotações científicas apagadas | Usuário não gostou de nenhuma das duas |
| 2026-12-13 | Parallax da colagem da hero só na rolagem (planeta afunda atrás da montanha), sem efeito de mouse | Pedido do usuário: as camadas foram separadas para isso |
| 2026-12-13 | Seta azul vira o cursor padrão da página toda; etiqueta só nas zonas; campos de texto mantêm o nativo | Pedido do usuário; substitui a regra anterior de não trocar o cursor nativo fora das zonas |
| 2026-12-13 | Parallax de rolagem, seta azul como cursor padrão e etiquetas da nav aprovados | Aprovação visual do usuário |
