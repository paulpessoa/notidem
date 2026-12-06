[English](README.md) | **Português**

# Notidem

**O contrário de "idem".** Uma extensão open source para Chrome (Manifest V3) que rascunha respostas genuínas no LinkedIn e no X (e um rascunho rápido em qualquer site) com a sua voz e o seu contexto, sempre revisadas por você antes de qualquer publicação.

![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla%20ES%20modules-F7DF1E?logo=javascript&logoColor=black)
![Web Crypto](https://img.shields.io/badge/Web%20Crypto-AES--GCM%20256-1a5b4b)
![pdf.js](https://img.shields.io/badge/pdf.js-3.11-red?logo=mozilla)
![Playwright](https://img.shields.io/badge/tests-Playwright%20smoke-2EAD33?logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

![Banner do Notidem](extension/store-assets/promo-marquee-1400x560.png)

**No ar:** [site do projeto](https://paulpessoa.github.io/notidem/) · [Chrome Web Store](https://chromewebstore.google.com/detail/eidmbbkdaelapnapieiglooellefjmld) (publica a versão 1.0.0; a 2.1.0 está neste repositório)

## Demo e capturas

[![Assista à demo do Notidem no YouTube](https://i.ytimg.com/vi/DzhSNTzGL8o/maxresdefault.jpg)](https://www.youtube.com/watch?v=DzhSNTzGL8o)

*Passo a passo de 2 minutos, da instalação à primeira resposta (em inglês).*

| Configurações | Popup (rascunho rápido) |
|---|---|
| ![Configurações com perfil fictício](docs/screenshots/settings.png) | ![Popup com o rascunho rápido](docs/screenshots/popup.png) |

![Painel de rascunho sobre uma página de teste local](docs/screenshots/panel-fixture.png)

*Capturas da extensão 2.x com dados fictícios. O painel aparece sobre a página de teste de `scripts/fixtures/`, não sobre o site real. Site do projeto: [desktop](docs/screenshots/site-desktop.png), [mobile](docs/screenshots/site-mobile.png). As artes da loja em `extension/store-assets/` são anteriores ao redesign da v2.*

---

## Sobre / Problema

A maioria das pessoas responde nas redes sociais com "idem", "ótimo post!" ou "concordo totalmente". Essas respostas não custam nada e não significam nada. Escrever uma resposta específica e bem pensada leva tempo, e ferramentas genéricas de IA produzem texto genérico, que não soa como ninguém.

O Notidem ajuda a fazer o contrário: lê o post (ou a conversa) que você está vendo, combina com um perfil que você controla (quem você é, o que busca nas redes, como você escreve) e pede ao provedor de IA da sua escolha um rascunho curto. Você edita e publica por conta própria.

> O Notidem é um assistente de escrita, não uma ferramenta de automação. Ele nunca publica, envia ou age por você. Você lê cada rascunho, edita e envia.

A **versão 2** traz um redesign no estilo do LinkedIn (com modo escuro), suporte ao X / Twitter, contexto mais rico (arquivos e links), um editor de voz e um Quick draft que funciona em qualquer site.

---

## Funcionalidades

- **Comentários e respostas dentro da página.** Em uma rede suportada, clique no botão Notidem ao lado da caixa de comentário, escolha um objetivo (trazer um insight, compartilhar uma experiência, fazer uma pergunta, concordar e complementar, contraponto respeitoso) e um tamanho, e receba um rascunho baseado no post e no seu perfil. O painel fica em um Shadow DOM, acompanha o tema escuro do site e permite copiar ou inserir o rascunho. `Ctrl/Cmd + Enter` gera (ou insere, se já houver rascunho), `Esc` fecha.
- **Respostas a mensagens no LinkedIn.** Em uma conversa, o Notidem lê as últimas mensagens visíveis (até 12) e rascunha a sua próxima mensagem com objetivos próprios (responder, agradecer, propor um próximo passo, responder a pergunta, recusar com educação).
- **Quick draft em qualquer site.** Selecione um texto em qualquer página, abra o popup e gere. A seleção só é lida quando você abre o popup, via `activeTab` + `scripting`. Sem acesso permanente.
- **Seu contexto.** Nome, headline, sobre, tags de especialidade, objetivos, até 8 arquivos de contexto (PDF, TXT, MD; cada um pode ser ligado/desligado, PDF extraído localmente com pdf.js) e até 12 links de portfólio. As configurações mostram **What the AI sees**, o bloco exato de contexto enviado em cada requisição, e um medidor de força do perfil.
- **Sua voz.** Presets de tom, descrição livre de estilo, palavras a evitar, política de emojis (nunca / acompanhar / às vezes) e amostras de escrita que o modelo imita.
- **Prompts por rede.** Regras por plataforma (por exemplo, o limite rígido de 280 caracteres no X) e contador de caracteres ao vivo.
- **Traga sua própria chave.** Groq, OpenAI, Gemini ou Anthropic (IDs de modelo em `extension/src/providers/registry.js`). A chave é criptografada no seu dispositivo (AES-GCM) e enviada só para o provedor escolhido.
- **Histórico e portabilidade.** Rascunhos copiados ou inseridos ficam salvos localmente (últimos 200), com busca, filtro por rede e exportação em JSON. Exporte/importe o perfil (nunca com as chaves). Apague tudo com um clique.
- **Votos de "Em breve".** Instagram, Facebook, Reddit, YouTube, Threads, Bluesky e TikTok têm um botão "I want this". Os votos são contados localmente (o envio anônimo está implementado, mas desativado neste build).

### Redes suportadas

| Rede | Status | Observações |
|---|---|---|
| LinkedIn | Disponível | Comentários e respostas a mensagens |
| X / Twitter | Beta | Respostas, com contador de 280 caracteres. O DOM do site muda com frequência |
| Instagram, Facebook, Reddit, YouTube, Threads, Bluesky, TikTok | Em breve | Vote com "I want this" (popup ou configurações). O Quick draft já funciona nesses sites |

---

## Stack técnica

| Camada | Tecnologia | Por quê |
|---|---|---|
| Plataforma | Extensão Chrome, Manifest V3 | Background como service worker, CSP restrita, poucas permissões (`storage`, `activeTab`, `scripting`) |
| Linguagem | JavaScript puro (ES modules no worker e nas páginas da extensão, IIFEs nos content scripts) | Sem bundler nem framework: o código publicado é o código-fonte, fácil de auditar |
| UI da extensão | HTML + CSS custom properties (`src/ui/tokens.css`) | Um único conjunto de tokens para popup e configurações, claro/escuro via `prefers-color-scheme` |
| UI na página | Shadow DOM + CSS em string (`src/content/ui-styles.js`) | O CSS do site não quebra o painel e o CSS do Notidem não vaza para o LinkedIn ou X |
| Segredos em repouso | Web Crypto API, AES-GCM 256 (`src/lib/crypto.js`) | Nativo, sem dependência; as chaves ficam como texto cifrado no storage |
| Persistência | `chrome.storage.local` (`src/lib/storage.js`) | Só local, nunca `storage.sync`; um wrapper tipado com migração de perfil v1 para v2 |
| Leitura de arquivos | pdf.js 3.11.174, empacotado (`extension/vendor/`) | Extrai texto de currículo/portfólio localmente, sem upload (CVE-2024-4367 mitigada com `isEvalSupported: false`) |
| Provedores de IA | Groq, OpenAI, Gemini e Anthropic via `fetch` (`extension/src/providers/registry.js`) | Traga sua própria chave, nenhum servidor do Notidem no caminho |
| Analytics (desligado) | GA4 Measurement Protocol (`src/lib/analytics.js`) | Implementado com allow-list de parâmetros; desativado enquanto a config estiver vazia |
| Testes | Testes de unidade em Node (`npm test`) + smoke test com Playwright em Chromium headless (`npm run smoke`) | Testes de unidade sem dependências; smoke test carrega a extensão com fixtures e provedor simulado |
| Empacotamento | Script de build em Node (`npm run build`) | Valida a sintaxe de cada script com `node --check` e gera `dist/notidem-v2.1.0.zip` |

---

## Arquitetura

```mermaid
flowchart LR
  User(["Usuário"])
  subgraph Browser["Chrome"]
    Page["Página do LinkedIn / X"]
    CS["Content scripts: adapters + core (painel em Shadow DOM)"]
    Popup["Popup (Quick draft)"]
    Options["Página de opções (perfil, contexto, chaves)"]
    BG["Service worker de background"]
    Store[("chrome.storage.local")]
  end
  AI["Provedor de IA (Groq / OpenAI / Gemini / Anthropic)"]

  User --> Page
  Page --- CS
  User --> Popup
  User --> Options
  CS -- "mensagens runtime" --> BG
  Popup -- "mensagens runtime" --> BG
  Options --> Store
  BG --> Store
  BG -- "HTTPS + chave do usuário" --> AI
```

A chave de API nunca chega à página: os content scripts só enviam o texto do post e recebem o rascunho pronto; a montagem do prompt, a descriptografia da chave e as chamadas ao provedor acontecem no background worker.

Os diagramas completos (componentes, fluxos de usuário, sequências de criptografia de chave e de geração, modelo de dados, estados do painel) estão em [`docs/architecture.pt-BR.md`](docs/architecture.pt-BR.md). O desenho do sistema (em inglês) está em [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md) e a ilustração do fluxo de dados em [`docs/assets/data-flow.svg`](docs/assets/data-flow.svg).

---

## Como começar

### Pré-requisitos

- Google Chrome (ou outro navegador Chromium com suporte a MV3).
- Uma chave de API de: [Groq](https://console.groq.com/keys), [OpenAI](https://platform.openai.com/api-keys), [Google AI Studio](https://aistudio.google.com/app/apikey) ou [Anthropic](https://console.anthropic.com/settings/keys).
- Para build e testes de unidade: Node.js (22.2+ para `npm test`, sem dependências).
- Para o smoke test: o pacote `playwright` e um Chromium.

### Instalação

A [Chrome Web Store](https://chromewebstore.google.com/detail/eidmbbkdaelapnapieiglooellefjmld) atualmente serve a versão 1.0.0. Para rodar a versão 2.1.0 a partir do código:

1. Clone o repositório (ou baixe o [código em zip](https://github.com/paulpessoa/notidem/archive/refs/heads/main.zip) e descompacte).
2. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta `extension/`.
4. Abra as **Configurações** da extensão (abrem sozinhas na primeira instalação), adicione a chave do provedor e preencha perfil e voz.
5. Vá ao LinkedIn ou X e clique no botão Notidem, ou selecione um texto em qualquer site e use o Quick draft do popup.

### Variáveis de ambiente

Nenhuma. A extensão não tem backend nem `.env`. A única configuração de build é o bloco opcional de analytics em `extension/src/lib/analytics-config.js`:

| Nome | Onde | Padrão | Função |
|---|---|---|---|
| `ANALYTICS.measurementId` | `src/lib/analytics-config.js` | vazio | Measurement ID do GA4. O analytics fica desligado enquanto estiver vazio |
| `ANALYTICS.apiSecret` | `src/lib/analytics-config.js` | vazio | API secret do Measurement Protocol do GA4 |

Leia [`docs/ANALYTICS.md`](docs/ANALYTICS.md) antes de ativar. As chaves de API são inseridas por cada usuário nas configurações e nunca fazem parte do build.

### Build e testes

```bash
npm test                       # testes de unidade (Node 22.2+, sem dependências)
npm run build                  # confere a sintaxe e gera dist/notidem-v2.1.0.zip
npm run smoke                  # smoke test em Chromium headless (precisa de playwright)
```

Não há nada para instalar para rodar a extensão em si. O smoke test precisa de `playwright` e de um Chromium; defina `PLAYWRIGHT` (caminho do `index.mjs`), `CHROMIUM` (binário do navegador) e opcionalmente `SHOTS` (pasta para screenshots) para reutilizar uma instalação existente.

Os seletores são testados contra fixtures (`scripts/fixtures/`); sempre faça uma checagem manual nos sites reais, logado, antes de publicar (veja [`docs/RELEASE.md`](docs/RELEASE.md)).

---

## Como funciona

1. Um content script (adapter do LinkedIn ou do X) detecta a caixa de comentário pela estrutura estável (editores Quill/ProseMirror no LinkedIn, atributos `data-testid` no X), e não por um nome de classe frágil, e adiciona o botão Notidem.
2. Ao clicar em Generate, ele lê o texto visível do post ou a conversa. Se nada for encontrado, usa o texto que você selecionou com o mouse. (O Quick draft lê a seleção atual.)
3. Envia isso ao background worker, que monta o prompt com seu perfil, contexto, voz, objetivo e as regras da rede.
4. O background worker descriptografa a chave e chama o provedor escolhido diretamente via HTTPS.
5. O rascunho volta para o painel. Você revisa, edita e copia ou insere. Nada é publicado automaticamente.

A inserção usa um evento de colar sintético para o texto passar pelo modelo do editor do próprio site (depois `beforeinput`, depois `execCommand('insertText')`); nunca escreve direto no DOM do editor. Se todos os caminhos seguros falharem, o rascunho vai para a área de transferência.

---

## Privacidade e segurança

- **A chave de API nunca toca a página.** Todas as chamadas de rede e o manuseio da chave acontecem no background worker da extensão. Nenhum script da página consegue ler a chave.
- **Criptografada em repouso** com AES-GCM (Web Crypto API) antes de ser salva.
- **Só local.** As chaves ficam em `chrome.storage.local` e nunca são sincronizadas na nuvem.
- **Nunca registrada em log.** A chave nunca vai para o console nem para logs.
- **Enviada só ao provedor escolhido.** Nenhum servidor do Notidem fica entre você e a IA.
- **Estatísticas anônimas de uso desligadas por padrão** (e totalmente desativadas neste build). Veja [`docs/PRIVACY.md`](docs/PRIVACY.md).
- **Você pode apagar tudo a qualquer momento** com "Forget my keys" ou "Clear all data" (que também remove o material da chave de criptografia).

**Limitação honesta:** nenhuma extensão de navegador protege totalmente uma chave contra malware já rodando no seu computador. Para *usar* a chave, ela precisa ser descriptografada no navegador, e a chave de cifragem fica guardada ao lado do texto cifrado. A criptografia em repouso é defesa em profundidade. Use uma chave com escopo e limite de gasto baixo, e remova quando terminar.

![Fluxo de dados do Notidem](docs/assets/data-flow.svg)

Detalhes completos (em inglês): [`docs/PRIVACY.md`](docs/PRIVACY.md) · [`docs/SECURITY.md`](docs/SECURITY.md) · [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md)

### Conformidade e uso responsável

- **Humano no controle.** O Notidem lê só o que já está visível na sua tela, rascunha um texto que você precisa revisar e nunca publica, envia, dispara mensagens em massa, faz scraping em volume ou automatiza qualquer ação. Não há fila, nem "responder a todos", nem digitação simulada.
- **LGPD / GDPR.** Os dados são processados localmente e de forma transitória, sob seu controle, com o único objetivo de rascunhar sua resposta. Não existe backend do Notidem. A base legal é o seu consentimento, exercido a cada clique em Generate. Veja [`docs/PRIVACY.md`](docs/PRIVACY.md).
- **Independente e não oficial.** O Notidem não é afiliado, endossado ou ligado ao LinkedIn, ao X ou a qualquer outra rede. "LinkedIn", "X" e outros nomes são marcas de seus respectivos donos. O uso de cada plataforma segue os termos dela; você é responsável pelo seu uso.

---

## Estrutura do projeto

```
notidem/
├── extension/                 # A extensão MV3 descompactada (o que é publicado)
│   ├── manifest.json          # Permissões, CSP, content scripts, worker
│   ├── src/
│   │   ├── background.js      # Service worker: GENERATE, status, histórico, votos, analytics
│   │   ├── lib/               # storage, crypto, prompt, platforms, messages, analytics
│   │   ├── providers/         # Registro de provedores (modelos) e clientes fetch
│   │   ├── content/           # registry, painel core, ui-styles, platforms/linkedin.js, platforms/x.js
│   │   └── ui/                # páginas de popup e opções + tokens.css
│   ├── vendor/                # pdf.js (Mozilla, Apache-2.0)
│   ├── assets/icons/          # Ícones da extensão
│   └── store-assets/          # Artes da Chrome Web Store (fora do zip)
├── scripts/
│   ├── smoke-test.mjs         # Smoke test com Playwright
│   └── fixtures/              # Páginas falsas de LinkedIn e X
├── docs/                      # Site do projeto (GitHub Pages), políticas, guias, capturas
└── package.json               # Scripts de testes de unidade, build e smoke test
```

---

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/architecture.pt-BR.md`](docs/architecture.pt-BR.md) | Componentes, fluxos de usuário, diagramas de sequência, modelo de dados, trade-offs |
| [`docs/design-system.pt-BR.md`](docs/design-system.pt-BR.md) | Tokens de cor, tipografia, componentes, modo escuro, acessibilidade |
| [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md) | Desenho do sistema e decisões técnicas (EN) |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Modelo de segurança e seus limites (EN) |
| [`docs/PRIVACY.md`](docs/PRIVACY.md) | Política de privacidade, tabela de dados, LGPD/GDPR (EN) |
| [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md) | Por que cada permissão existe (EN) |
| [`docs/ANALYTICS.md`](docs/ANALYTICS.md) | Como ativar o analytics opcional do GA4 (EN) |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Entregue e próximos passos (EN) |
| [`docs/RELEASE.md`](docs/RELEASE.md) | Notas de release, checklist de QA manual, limitações conhecidas (EN) |
| [`docs/STORE-LISTING.md`](docs/STORE-LISTING.md) | Textos da página na Chrome Web Store (EN) |
| [`docs/index.html`](docs/index.html) | Código do site do projeto (landing page bilíngue) |

---

## Estado e próximos passos

### Estado

- A versão 2.1.0 está no repositório, ainda não publicada; a loja entrega a 1.0.0.
- Testes de unidade e teste de fumaça em Chromium headless passam, com páginas locais e provedor simulado.
- Os sites reais (LinkedIn e X) e as APIs dos provedores precisam de conferência manual antes de publicar: [`docs/RELEASE.md`](docs/RELEASE.md).
- pdf.js 3.11.174 empacotado com a CVE-2024-4367 mitigada (`isEvalSupported: false`); atualização para 4.x ou superior pendente.
- As imagens em `extension/store-assets/` são anteriores ao redesign 2.0.

### Roadmap

Com base em [`docs/ROADMAP.md`](docs/ROADMAP.md) e [`docs/RELEASE.md`](docs/RELEASE.md):

- **Botão na página para as redes mais votadas.** Os votos decidem a próxima.
- **Perfis por contexto.** Vozes diferentes para quando você é candidato, recrutador, vendedor ou está fazendo networking.
- **IA hospedada opcional.** Um modelo opcional de créditos em que a chave fica num servidor e nunca no navegador. O "traga sua chave" continua gratuito e aberto.
- **Pendências de release:** QA manual no LinkedIn e no X reais, logado; publicar a 2.1.0; atualizar o pdf.js; novos screenshots 1280x800 da v2 para a loja.

---

## Contribuindo

Issues e pull requests são bem-vindos. Se encontrar um problema de segurança, leia antes o [`docs/SECURITY.md`](docs/SECURITY.md).

## Licença

MIT — veja [`LICENSE`](LICENSE). O pdf.js incluído é © Mozilla Foundation, Apache-2.0.

## Autor

**Paul Pessoa** — Frontend Engineer, Brasil

- GitHub: [@paulpessoa](https://github.com/paulpessoa)
- LinkedIn: [linkedin.com/in/paulmspessoa](https://linkedin.com/in/paulmspessoa)
