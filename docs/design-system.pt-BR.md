[English](design-system.md) | **Português**

# Design system do Notidem

O Notidem tem três superfícies de UI, todas em HTML/CSS escritos à mão, sem biblioteca de componentes:

| Superfície | Arquivos | Origem dos estilos |
|---|---|---|
| Configurações (página de opções) | `extension/src/ui/options.html`, `options.css`, `options.js` | `src/ui/tokens.css` + `options.css` |
| Popup da barra de ferramentas | `extension/src/ui/popup.html`, `popup.css`, `popup.js` | `src/ui/tokens.css` + `popup.css` |
| Painel e botão na página (LinkedIn, X) | `extension/src/content/core.js` | CSS em string em `src/content/ui-styles.js`, injetado em cada raiz Shadow DOM |

A linguagem visual é propositalmente parecida com a do LinkedIn (fonte do sistema, fundo cinza quente, cards brancos, ações em `#0a66c2`, botões em pílula), para o painel parecer nativo ao lado da caixa de comentário. A marca continua verde e dourada do Notidem. (Fonte: comentários no topo de `tokens.css` e `ui-styles.js`, e o `HANDOFF.md`.)

O site do projeto (`docs/index.html`) tem estilos próprios (Fraunces e Spline Sans do Google Fonts) e não é coberto aqui.

---

## Tokens de cor

Definidos como CSS custom properties em `:root` no `tokens.css`. Os valores escuros valem em `@media (prefers-color-scheme: dark)`.

### Marca e ações

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--blue` | `#0a66c2` | `#71b7fb` | Botões primários, links, anel de foco, contorno do botão secundário, spinner |
| `--blue-hover` | `#004182` | `#9ccbfc` | Hover do botão primário |
| `--blue-soft` | `#e8f1fb` | `rgba(113,183,251,.14)` | Badge info, aviso de setup, hover da dropzone e do botão secundário |
| `--on-blue` | `#fff` | `#000` | Texto sobre botão primário |
| `--green` | `#1a5b4b` | `#1a5b4b` | Fundo da marca, avatar, `.btn-green`, chips selecionados no painel da página |
| `--green-hover` | `#134537` | `#134537` | Hover do `.btn-green` |
| `--gold` | `#e8c66a` | `#e8c66a` | Letra da marca, ponto de status beta |

### Status

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--ok` | `#057642` | `#7fc15e` | Chips selecionados, switch ligado, medidor de força, provedor padrão, texto de sucesso |
| `--ok-soft` | `#e6f3ec` | `rgba(127,193,94,.14)` | Fundo do badge "Live" |
| `--warn` | `#915907` | `#e8c66a` | Texto do badge "Beta" |
| `--warn-soft` | `#fcf0d9` | `rgba(232,198,106,.14)` | Fundo do badge "Beta" |
| `--red` | `#b24020` | `#f5987e` | Erros, botões de perigo, contador acima do limite, ícone de PDF |
| `--red-soft` | `#fdeeea` | `rgba(245,152,126,.12)` | Caixa de erro, hover de perigo |

### Neutros

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--ink` | `rgba(0,0,0,.9)` | `rgba(255,255,255,.9)` | Texto principal, títulos |
| `--ink-2` | `rgba(0,0,0,.75)` | `rgba(255,255,255,.75)` | Texto secundário, texto de chips |
| `--ink-3` | `rgba(0,0,0,.6)` | `rgba(255,255,255,.6)` | Texto discreto, labels, borda de inputs |
| `--line` | `#e0dfdc` | `#38434f` | Bordas, divisórias |
| `--line-2` | `#ebebeb` | `#2c343d` | Divisórias sutis, trilho do controle segmentado e do medidor |
| `--surface` | `#ffffff` | `#1b1f23` | Cards, inputs, cabeçalho |
| `--surface-2` | `#f9fafb` | `#22272c` | Superfícies secundárias |
| `--canvas` | `#f4f2ee` | `#000000` | Fundo da página |
| `--hover` | `rgba(0,0,0,.06)` | `rgba(255,255,255,.08)` | Preenchimento de hover em botões terciários, chips, ícones |

### Paleta do painel na página (`ui-styles.js`)

Mesmos nomes, com escopo em `.root` dentro do Shadow DOM, com algumas diferenças para ficar bem sobre o LinkedIn e o X:

| Token | Claro | Escuro (`.root.dark`) |
|---|---|---|
| `--ink` / `--ink-2` / `--ink-3` | `#191919` / `#444` / `#666` | `rgba(255,255,255,.92)` / `.75` / `.6` |
| `--canvas` | `#f4f2ee` | `#101317` |
| `--surface` | `#fff` | `#1b1f23` |
| Pílula beta | fundo `#fff4d6`, texto `#8a5a00` | fundo `rgba(232,198,106,.16)`, texto `--gold` |

### Outras cores fixas

| Valor | Onde |
|---|---|
| `#cb112d` | Ponto vermelho de "precisa de atenção" nas abas das configurações |
| `#1d2226` | Fundo do toast (com check `#7fc15e` / erro `#f5987e`) |
| `linear-gradient(120deg, #1a5b4b, #2b7a64 60%, #0a66c2)` + radial dourado | Banner do card de identidade nas configurações |
| `#56687a` | Glyph "Web" para Quick drafts em sites desconhecidos (histórico) |
| Cores de rede em `lib/platforms.js` | LinkedIn `#0a66c2`, X `#0f1419`, Instagram `#d62976`, Facebook `#1877f2`, Reddit `#ff4500`, YouTube `#ff0000`, Threads `#101010`, Bluesky `#1185fe`, TikTok `#010101` (tiles de glyph) |

---

## Tipografia

- **Pilha de fontes** (`--font`): `-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Fira Sans", Ubuntu, Oxygen, "Oxygen Sans", Cantarell, "Droid Sans", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif`. Nenhuma web font é empacotada (a v2 removeu, segundo o `RELEASE-v2.md`).
- **Marca:** o logo "N" usa `Georgia, "Times New Roman", serif`, peso 700, dourado sobre verde.
- **Base:** `400 14px/1.43` nas páginas, `400 14px/1.45` no painel da página. `-webkit-font-smoothing: antialiased`.

| Papel | Tamanho / peso | Seletor de exemplo |
|---|---|---|
| Wordmark | 20px / 700, `letter-spacing: -0.02em` | `.wordmark` |
| Título de card | 20px / 600, line-height 1.25 | `.card h2` |
| Subtítulo | 16px / 600 | `.card h3`, `.id-name` |
| Botão | 16px / 600 (14px no `.sm`) | `.btn` |
| Corpo, inputs, chips | 14px (chips 600) | `body`, `.input`, `.chip` |
| Título do painel | 15px / 600 | `.title` |
| Labels, meta, contadores | 12px (labels 600) | `.pp-label`, `.label`, `.small`, `.counter` |
| Badges | 12px / 600 | `.badge` |
| Dica de teclado | 11px / 600 | `.kbd` |

---

## Espaçamento, raios, sombras, movimento

- **Espaçamento:** sem escala formal; os valores se concentram em 4 / 6 / 8 / 12 / 16 / 24 px. Cards usam padding `20px 24px`; cards do popup `12px`; o layout das configurações usa gap de `24px` (12px em telas pequenas).
- **Raios:** `--radius: 8px` para cards e painéis; `999px` para botões, chips, badges, controles segmentados e switches; `4px` nos inputs das configurações, `8px` nos inputs da página; `6px` (logo), `8px` / `5px` (tiles de glyph), `12px` (painel da página).
- **Sombras:**
  - `--card-shadow: 0 0 0 1px rgba(140,140,140,.2)` (card com linha fina, `#38434f` no escuro)
  - `--pop-shadow: 0 0 0 1px rgba(0,0,0,.08), 0 4px 16px rgba(0,0,0,.12)` (toast)
  - `--shadow` da página: `0 0 0 1px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.15), 0 12px 32px rgba(0,0,0,.12)`
- **Movimento:** `--ease: cubic-bezier(0.22, 0.61, 0.36, 1)`. Keyframes: `rise` (fade + sobe 4 a 6px, para seções e rascunhos), `pop` (abertura do painel, 0,16s), `sk` (brilho do skeleton, 1,1s), `spin` (spinner, 0,65s). Transições de 0,12 a 0,2s em fundo, sombra e cor.

---

## Layout e breakpoints

| Superfície | Layout |
|---|---|
| Configurações | Nav superior fixa (56px) com abas ícone + label; grid de 3 colunas `225px / 1fr / 300px`, largura máxima 1128px. Esquerda: card de identidade + força do perfil. Direita: preview "What the AI sees". |
| Popup | Largura fixa de 380px; cards empilhados com gap de 8px. |
| Painel na página | `position: fixed`, `width: min(400px, 100vw - 16px)`, `max-height: min(640px, 100vh - 16px)`; abre abaixo do botão e sobe se for estourar a tela. |

Breakpoints em `options.css`:

| Largura máxima | Mudança |
|---|---|
| `1100px` | A coluna da direita vai para baixo da principal (2 colunas) |
| `760px` | Uma coluna, labels da nav e wordmark escondidos, `grid-2` / `grid-3` e linhas de link colapsam |

---

## Modo escuro

- **Configurações e popup:** automático via `prefers-color-scheme: dark` no `tokens.css` (também define `color-scheme`, então controles nativos acompanham). Sem botão manual.
- **Painel na página:** segue a **página**, não o sistema. `isDarkPage()` no `core.js` lê o fundo computado de `body` / `html`, calcula a luminância relativa (`0.2126 R + 0.7152 G + 0.0722 B`) e adiciona `.dark` quando fica abaixo de 0,45; se o fundo for transparente, cai para `prefers-color-scheme`. Isso importa porque LinkedIn e X têm configurações de tema próprias.
- No escuro, o texto do botão primário vira preto (`--on-blue: #000`, `.root.dark .btn.primary { color: #000 }`) para manter contraste sobre o azul mais claro.

---

## Iconografia

- **SVG inline**, sem biblioteca de ícones: viewBox de 24px, `fill: none`, `stroke: currentColor`, traço de 1,7 a 2, pontas e junções arredondadas (nav das configurações, cabeçalho do popup, engrenagem e fechar do painel).
- **Marca:** "N" em Georgia sobre quadrado verde com letra dourada (`.logo`, `.logo.sm`, `.logo.lg`).
- **Tiles de rede** (`.glyph`): glyphs curtos em texto (`in`, `X`, `IG`, `f`, `r/`, `▶`, `@`, `bs`, `♪`) na cor de cada rede. Os de "Em breve" ficam acinzentados (`grayscale(.85)`, 55% de opacidade) até o hover, com um ponto de status (verde live, dourado beta, azul votado).
- **Ícones da extensão:** PNG em 16, 32, 48 e 128 px em `extension/assets/icons/`.

---

## Componentes principais

| Componente | Classe | Variantes / estados |
|---|---|---|
| Botão | `.btn` | `.btn-primary`, `.btn-secondary` (contorno azul), `.btn-tertiary` (texto), `.btn-muted`, `.btn-danger`, `.btn-green`; tamanho `.sm`; `:disabled` com 45% de opacidade. Na página: `.btn.primary`, `.btn.ghost`, `.push` (alinha à direita) |
| Chip | `.chip` | Alterna via `aria-pressed="true"` (preenchido com `--ok` nas configurações, `--green` no painel); tag removível com `.x` |
| Controle segmentado | `.seg` | Botões com `aria-pressed` (tamanho, política de emoji) |
| Badge | `.badge` | `.live`, `.beta`, `.soon`, `.info`; na página `.pill`, `.pill.beta` |
| Card | `.card` | `.card-head`, `.mini-card`, `.idcard` (banner + avatar), `.empty` |
| Campos | `.input`, `.textarea`, `.select` | anel no hover, anel de foco em `--ink`; `.field-label`, `.field-hint`, `.counter` |
| Input de tags | `.tagbox` + `.tag-input` | Enter ou vírgula adiciona, Backspace remove a última |
| Switch | `.switch` | Checkbox visualmente oculto + trilho; `:checked` usa `--ok` |
| Medidor | `.meter > i` | Força do perfil (Beginner, Intermediate, Advanced, All-Star) |
| Dropzone | `.dropzone` | Estado `.drag`; `.filehint.ok` / `.err` / `.busy` |
| Linha de arquivo | `.file` | `.off` quando desligado; `.file-icon.pdf`; preview inline |
| Card de provedor | `.provider` | `.is-default`; campo de chave com Show/Hide e link "Get key" |
| Card de rede | `.platform` | Badge de status + botão de voto + "You voted" |
| Item de histórico | `.hentry` | Glyph, autor, data, título, corpo, Copy / Open / Remove |
| Abas da nav | `.navtabs a` | Sublinhado `.is-active`, `aria-current="page"`, `.dot` vermelho quando a seção impede gerar |
| Carregamento | `.spinner`, `.sk` | Linhas de skeleton no painel e no popup durante a geração |
| Toast | `.toast` | `.show`; `.err` troca o check por "!" |
| Botão na página | `.bar` + `.trigger` | `.bar.block` (LinkedIn, abaixo do editor), `.bar.compact` (toolbar do X); texto "Notidem" ou "Notidem reply" |
| Painel na página | `.panel` | `.head`, aviso `.setup`, `.ctx` (trecho detectado, expansível), `.chips`, `.seg`, `.out[data-state]` (idle / loading / ready / error), `.counter.over`, `.foot`, `.status` |

---

## Notas de acessibilidade

O que está no código:

- Controles de alternância são `<button>` de verdade com `aria-pressed` (chips, controles segmentados).
- Regiões live: `.status` no painel (`aria-live="polite"`), o toast (`role="status"`) e a linha de status de arquivos.
- O painel tem `role="dialog"` e `aria-label="Notidem"`; botões só com ícone têm `aria-label` e `title`; SVGs decorativos são `aria-hidden`.
- A nav das configurações marca a aba ativa com `aria-current="page"`.
- Foco visível: `:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px }`, inclusive no trilho do switch.
- Teclado: `Esc` fecha o painel, `Ctrl/Cmd + Enter` gera ou insere (painel) e gera (popup). O botão na página cancela o `mousedown` padrão para o editor do site manter foco e seleção. Eventos de teclado dentro do painel param no host Shadow para os atalhos do X não dispararem.
- Texto discreto usa 60% de preto sobre branco (cerca de `#666`), acima de 4,5:1 sobre `--surface`.

Lacunas a conhecer:

- A UI da extensão é só em inglês (sem `_locales/`), embora os rascunhos possam sair em 8 idiomas ou "Auto".
- Sem checagens automáticas de acessibilidade; `prefers-reduced-motion` não é tratado nas animações curtas.
- O painel usa `position: fixed` e não prende o foco (de propósito, para o usuário voltar ao editor).

---

## Voz e tom

Com base nos textos da UI e nas regras do prompt:

- **Simples, direto, útil.** "Almost there — add a short profile so drafts sound like you." "Could not read the post automatically. Quick fix: select the post text with your mouse, then click Generate again."
- **Honesto sobre limites.** Os textos de segurança dizem o que a criptografia não protege; o texto de analytics diz que "nothing is sent" quando não está configurado.
- **Humano no controle, sempre.** Lembretes repetidos: "You review it before anything is posted", "Edit freely before inserting".
- **Contra o genérico.** O prompt de sistema proíbe aberturas como "Great post", "Love this", "So insightful" e enrolação corporativa; a saída precisa citar algo concreto do post.
