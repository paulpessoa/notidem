[English](architecture.md) | **Português**

# Arquitetura do Notidem

O Notidem é uma extensão Chrome Manifest V3 sem backend. Tudo roda no navegador do usuário; as únicas chamadas externas vão para o provedor de IA escolhido pelo usuário (e, se algum build configurar, para o GA4). Este documento descreve como as peças se encaixam, com base no código em `extension/`.

- [Contexto do sistema](#contexto-do-sistema)
- [Principais fluxos de usuário](#principais-fluxos-de-usuário)
- [Sequência: criptografia e uso da chave de API](#sequência-criptografia-e-uso-da-chave-de-api)
- [Sequência: geração de comentário](#sequência-geração-de-comentário)
- [Modelo de dados](#modelo-de-dados-chromestoragelocal)
- [Máquina de estados do painel](#máquina-de-estados-do-painel)
- [Principais decisões técnicas e trade-offs](#principais-decisões-técnicas-e-trade-offs)

---

## Contexto do sistema

```mermaid
flowchart TD
  User(["Usuário"])

  subgraph Host["Página: linkedin.com / x.com (isolated world)"]
    Reg["content/registry.js: registro de adapters + utilitários de DOM"]
    Styles["content/ui-styles.js: CSS do painel"]
    LI["platforms/linkedin.js: editores Quill / ProseMirror, posts, mensagens"]
    XA["platforms/x.js: editores e tweets via data-testid"]
    Core["content/core.js: varredura, botão, painel em Shadow DOM, inserção"]
  end

  subgraph Ext["Páginas da extensão"]
    Popup["ui/popup.js: status do site, Quick draft, votos"]
    Options["ui/options.js: perfil, arquivos, voz, chaves, histórico, ajustes"]
    PDF["vendor/pdf.js: extração local de texto de PDF"]
  end

  subgraph SW["Service worker de background (background.js)"]
    Router["Roteador de mensagens (lib/messages.js)"]
    Prompt["lib/prompt.js: composeProfile + prompts de sistema/usuário"]
    Storage["lib/storage.js: wrapper tipado + migração v1 para v2"]
    Crypto["lib/crypto.js: AES-GCM via Web Crypto"]
    Clients["providers/clients.js + registry.js"]
    Analytics["lib/analytics.js: GA4, desligado por padrão"]
  end

  Local[("chrome.storage.local")]
  Groq["API Groq"]
  OpenAI["API OpenAI"]
  Gemini["API Gemini"]
  Claude["API Anthropic"]
  GA4["GA4 Measurement Protocol (não configurado)"]

  User --> Core
  User --> Popup
  User --> Options
  Reg --> LI
  Reg --> XA
  LI --> Core
  XA --> Core
  Styles --> Core
  Core -->|"chrome.runtime.sendMessage"| Router
  Popup -->|"GENERATE, GET_STATUS, VOTE_PLATFORM, SAVE_HISTORY"| Router
  Popup -->|"GET_PAGE_POST via tabs.sendMessage"| Core
  Popup -->|"scripting.executeScript: getSelection"| Host
  Options --> PDF
  Options --> Storage
  Popup --> Storage
  Router --> Prompt
  Router --> Storage
  Router --> Clients
  Router --> Analytics
  Storage --> Crypto
  Storage --> Local
  Crypto --> Local
  Clients -->|"HTTPS + chave do usuário"| Groq
  Clients -->|"HTTPS + chave do usuário"| OpenAI
  Clients -->|"HTTPS + chave do usuário"| Gemini
  Clients -->|"HTTPS + chave do usuário"| Claude
  Analytics -.->|"só se configurado"| GA4
```

Observações:

- **Autenticação:** não existe conta de usuário. A "autenticação" é a própria chave de API do usuário, guardada criptografada e anexada só à requisição ao provedor.
- **Content scripts não importam ES modules**, então o `registry.js` cria um namespace compartilhado `globalThis.__notidem`, os adapters se registram nele e o `core.js` escolhe o adapter cujo `matches(host)` é verdadeiro. Pelo mesmo motivo, o `core.js` mantém uma cópia das constantes de mensagem.
- **As páginas da extensão (popup, opções) importam `lib/` diretamente** como ES modules, então leem e gravam o storage sozinhas; a geração sempre passa pelo worker.
- O CSP do manifest limita `connect-src` aos quatro hosts de IA e a `www.google-analytics.com`, e não há `web_accessible_resources`.

---

## Principais fluxos de usuário

### 1. Configuração inicial

```mermaid
flowchart TD
  A["Instala a extensão"] --> B["onInstalled: abre a página de opções"]
  B --> C["Perfil: nome, headline, sobre, especialidades, objetivos"]
  C --> D["Contexto: envia arquivos PDF / TXT / MD e adiciona links"]
  D --> E{"É PDF?"}
  E -->|"sim"| F["pdf.js extrai o texto localmente"]
  E -->|"não"| G["file.text()"]
  F --> H["Corta em 40k caracteres, infere o tipo (currículo / portfólio / notas), salva"]
  G --> H
  H --> I["Voz: presets de tom, estilo, palavras a evitar, emojis, amostras"]
  I --> J["IA: cola a chave, Save keys"]
  J --> K["storage.setApiKeys criptografa cada chave com AES-GCM"]
  K --> L{"Provedor padrão tem chave?"}
  L -->|"não"| M["Troca o padrão para o primeiro provedor com chave"]
  L -->|"sim"| N["Pronto"]
  M --> N
  N --> O["Coluna direita: preview What the AI sees + medidor de força"]
```

Cada edição do perfil é salva automaticamente com debounce de 450 ms, e o preview "What the AI sees" é renderizado com o mesmo `composeProfile()` usado pelo worker, então o preview é exatamente o que é enviado.

### 2. Rascunhar uma resposta na página (LinkedIn ou X)

```mermaid
flowchart TD
  A["MutationObserver + intervalo de 1,5 s: scan()"] --> B["adapter.findEditors()"]
  B --> C{"adapter.detectMode(editor)"}
  C -->|"null (ex.: tweet novo, não é resposta)"| B
  C -->|"comment ou message"| D["Injeta o botão Notidem num host Shadow DOM"]
  D --> E["Usuário clica no botão"]
  E --> F["adapter.extract(): texto e autor do post, ou conversa e nome do contato"]
  F --> G["Abre o painel, GET_STATUS: objetivo e tamanho padrão, avisos de setup"]
  G --> H["Usuário escolhe objetivo, tamanho e instrução opcional"]
  H --> I["Generate: extrai de novo (a SPA pode ter carregado conteúdo)"]
  I --> J{"Texto-fonte com 12+ caracteres?"}
  J -->|"não"| K{"Seleção do mouse com 12+ caracteres?"}
  K -->|"não"| L["Mostra erro: selecione o texto do post e tente de novo"]
  K -->|"sim"| M["Usa a seleção como fonte"]
  J -->|"sim"| N["Envia GENERATE ou GENERATE_MESSAGE ao worker"]
  M --> N
  N --> O{"ok?"}
  O -->|"não"| P["Mostra erro + link para as configurações"]
  O -->|"sim"| Q["Rascunho editável + contador de caracteres"]
  Q --> R{"Ação do usuário"}
  R -->|"Regenerate"| N
  R -->|"Copy"| S["Área de transferência + SAVE_HISTORY"]
  R -->|"Insert"| T["Tenta paste sintético"]
  T --> U{"Texto entrou?"}
  U -->|"não"| V["Tenta beforeinput insertFromPaste, depois execCommand insertText"]
  V --> W{"Texto entrou?"}
  W -->|"não"| X["Copia para a área de transferência e pede para colar"]
  W -->|"sim"| Y["SAVE_HISTORY, fecha o painel"]
  U -->|"sim"| Y
  X --> Z["Usuário publica pelo botão do próprio site"]
  Y --> Z
```

### 3. Quick draft pelo popup (qualquer site)

```mermaid
flowchart TD
  A["Usuário seleciona um texto e abre o popup"] --> B["platformFromUrl(tab.url)"]
  B --> C["Card do site: Live / Beta / Coming soon / genérico"]
  C --> D{"LinkedIn ou X?"}
  D -->|"sim"| E["tabs.sendMessage GET_PAGE_POST ao content script"]
  E --> F{"Voltou seleção ou texto do post?"}
  F -->|"sim"| H["Preenche a caixa Replying to"]
  F -->|"não"| G["scripting.executeScript: window.getSelection()"]
  D -->|"não"| G
  G --> H
  H --> I["Usuário escolhe objetivo e tamanho, Generate"]
  I --> J["GENERATE com o id da rede (ou generic)"]
  J --> K["Rascunho + contador (limite vindo de PLATFORM_STYLE)"]
  K --> L["Copy: área de transferência + SAVE_HISTORY"]
```

### 4. Voto em rede "Em breve"

```mermaid
flowchart LR
  A["Usuário clica em I want this (popup ou ajustes)"] --> B["VOTE_PLATFORM ao worker"]
  B --> C["storage.recordInterest: count + lastAt"]
  C --> D{"analyticsConfigured()?"}
  D -->|"não (build atual)"| E["Contado só localmente"]
  D -->|"sim"| F["track platform_interest, explicit = true"]
  F --> G["POST ao GA4 com parâmetros da allow-list"]
```

---

## Sequência: criptografia e uso da chave de API

A chave de cifragem (KEK) é gerada uma vez por instalação e guardada em base64 em `cc_kek_v1`. Cada chave de API é cifrada com um IV novo de 12 bytes e salva como um envelope JSON.

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuário
  participant OP as Página de opções (ui/options.js)
  participant ST as lib/storage.js
  participant CR as lib/crypto.js
  participant WC as Web Crypto (crypto.subtle)
  participant LS as chrome.storage.local
  participant BG as Background worker
  participant AI as Provedor de IA

  U->>OP: Cola a chave, clica em Save keys
  OP->>ST: setApiKeys(groq, openai, gemini, claude)
  loop cada provedor com chave preenchida
    ST->>CR: encryptString(chave)
    CR->>LS: get cc_kek_v1
    alt ainda não existe KEK (primeiro salvamento)
      CR->>WC: getRandomValues(32 bytes)
      CR->>LS: set cc_kek_v1 = base64(bytes)
    end
    CR->>WC: importKey(raw, AES-GCM, não extraível)
    CR->>WC: getRandomValues(IV de 12 bytes)
    CR->>WC: encrypt(AES-GCM, iv, chave em utf8)
    CR-->>ST: envelope JSON v=1, iv, ct (base64)
  end
  ST->>LS: set apiKeys (só texto cifrado)
  OP-->>U: Toast: chaves salvas e criptografadas neste dispositivo

  Note over BG,LS: Depois, ao gerar
  BG->>ST: getApiKeys()
  ST->>LS: get apiKeys
  loop cada valor salvo
    ST->>CR: decryptString(envelope)
    alt valor não é JSON (texto puro legado da v1)
      CR-->>ST: devolve como está (sem travar o usuário)
    else envelope válido
      CR->>LS: get cc_kek_v1
      CR->>WC: importKey + decrypt
      CR-->>ST: chave em texto puro, ou string vazia em qualquer falha
    end
  end
  ST-->>BG: chaves em texto puro, só na memória do worker
  BG->>AI: requisição HTTPS com a chave do provedor escolhido
```

Comportamentos relacionados:

- **Forget my keys** (`clearApiKeys`) esvazia `apiKeys`, mas mantém a KEK.
- **Clear all data** (`clearAll`) chama `chrome.storage.local.clear()`, que também remove `cc_kek_v1`, então textos cifrados antigos não podem ser recuperados.
- **Exportar perfil** grava só o objeto `profile`, nunca `apiKeys` nem a KEK.

---

## Sequência: geração de comentário

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuário
  participant P as Editor da página
  participant CS as content/core.js + adapter
  participant BG as background.js
  participant ST as lib/storage.js
  participant PR as lib/prompt.js
  participant CL as providers/clients.js
  participant AI as Provedor de IA

  U->>CS: Clica no botão Notidem
  CS->>P: adapter.extract(editor): texto, autor e URL do post
  CS->>BG: GET_STATUS
  BG->>ST: getProfile, getApiKeys, getPrefs
  BG-->>CS: hasProfile, hasKey, provider, objetivos, padrões
  U->>CS: Escolhe objetivo e tamanho, clica em Generate
  CS->>P: Extrai de novo, cai para a seleção do mouse
  CS->>BG: GENERATE(platform, postText, postAuthor, goal, length, customInstruction)
  BG->>BG: Recusa se o texto-fonte tiver menos de 12 caracteres
  BG->>ST: getProfile (migra v1), getApiKeys (descriptografa), getPrefs
  BG->>PR: composeProfile(profile), limitado a 6000 caracteres
  alt perfil vazio ou sem chave para o provedor
    BG-->>CS: ok=false, erro legível
  else pronto
    BG->>PR: buildSystemPrompt(regras da rede, voz, objetivo, tamanho, idioma)
    BG->>PR: buildUserPrompt(post limitado a 2000 caracteres, autor)
    BG->>CL: generateComment(provider, apiKey, system, user)
    alt Groq ou OpenAI
      CL->>AI: POST chat/completions, Bearer key, max_tokens 320
    else Gemini
      CL->>AI: POST generateContent, thinkingBudget 0
    else Anthropic
      CL->>AI: POST v1/messages, x-api-key, header de acesso direto do navegador
    end
    AI-->>CL: Texto gerado
    CL-->>BG: texto ou Error com a mensagem do provedor
    BG->>PR: cleanOutput: remove aspas em volta
    BG->>BG: track generate (não faz nada sem analytics configurado e opt-in)
    BG-->>CS: ok, comment, providerLabel, language, maxChars
  end
  CS-->>U: Rascunho editável + contador
  U->>CS: Insert
  CS->>P: evento paste, depois beforeinput, depois execCommand
  CS->>BG: SAVE_HISTORY(entry)
  BG->>ST: addHistoryEntry (mantém os últimos 200)
  U->>P: Revisa e clica no botão Publicar do próprio site
```

---

## Modelo de dados (`chrome.storage.local`)

Não há banco de dados. Todo o estado são algumas chaves em `chrome.storage.local`, definidas em `lib/storage.js` (mais `cc_kek_v1` em `lib/crypto.js`).

```mermaid
erDiagram
  PROFILE ||--o{ CONTEXT_FILE : "files"
  PROFILE ||--o{ PORTFOLIO_LINK : "links"
  KEK ||--|| API_KEYS : "cifra"
  PREFS ||--|| API_KEYS : "provider escolhe a chave"
  HISTORY_ENTRY }o--|| PLATFORM : "id da rede"
  INTEREST }o--|| PLATFORM : "vota em"

  PROFILE {
    int version "sempre 2"
    string name
    string headline
    string bio
    list expertise "max 15 tags"
    list goals "ids de GOAL_PRESETS"
    string goalsNote
    string tone
    list toneTags "ids de TONE_PRESETS"
    string avoid
    string samples
    string emoji "never, match, sometimes"
  }
  CONTEXT_FILE {
    string id PK
    string name
    string kind "resume, portfolio, notes, other"
    string text "max 40000 caracteres"
    bool enabled
    string addedAt
  }
  PORTFOLIO_LINK {
    string id PK
    string label
    string url
    string note
  }
  API_KEYS {
    string groq "envelope AES-GCM"
    string openai "envelope AES-GCM"
    string gemini "envelope AES-GCM"
    string claude "envelope AES-GCM"
  }
  KEK {
    string cc_kek_v1 "base64 de 32 bytes aleatórios"
  }
  PREFS {
    string provider "padrão groq"
    string language "padrão English, auto ou um de 8 idiomas"
    string defaultGoal
    string defaultLength
    bool shareUsage "padrão false"
  }
  HISTORY_ENTRY {
    int id PK "Date.now()"
    string comment
    string kind "comment ou message"
    string platform
    string surface
    string postAuthor
    string postTitle
    string postUrl
    string savedAt
  }
  INTEREST {
    string platformId PK
    int count
    string lastAt
  }
  PLATFORM {
    string id PK "catálogo estático em lib/platforms.js"
    string status "live, beta, soon"
  }
```

Limites (`LIMITS` e constantes): 8 arquivos, 40.000 caracteres por arquivo, 12 links, 200 itens de histórico, 6.000 caracteres de perfil por prompt, 2.000 de texto do post, 3.000 de conversa. `PLATFORM` é um catálogo estático no código, não é salvo. Também é guardado um `clientId` (UUID aleatório), usado só pelo analytics.

---

## Máquina de estados do painel

A área de saída do painel na página (`.out[data-state]` em `content/core.js`) funciona como uma pequena máquina de estados:

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Idle : clique no botão
  Idle --> Loading : Generate ou Ctrl+Enter
  Idle --> Error : sem texto-fonte e sem seleção
  Error --> Loading : Generate de novo
  Loading --> Ready : resposta ok
  Loading --> Error : erro ou worker indisponível
  Ready --> Loading : Regenerate
  Ready --> Ready : Copy (salvo no histórico)
  Ready --> Closed : Insert funcionou
  Ready --> Ready : Insert falhou, copiado para a área de transferência
  Idle --> Closed : Esc, botão fechar, clique fora
  Ready --> Closed : Esc, botão fechar, clique fora
  Error --> Closed : Esc, botão fechar, clique fora
  Closed --> [*]
```

O painel também se fecha sozinho se o botão âncora sair do DOM (comum em SPAs).

---

## Principais decisões técnicas e trade-offs

- **Todo o manuseio da chave e as chamadas de rede no service worker** (`background.js`). Os content scripts só mandam texto e recebem o rascunho, então nenhum script do linkedin.com ou do x.com alcança a chave. Trade-off: cada geração é uma ida e volta de mensagens, e o MV3 pode suspender o worker entre chamadas (o estado é relido do storage a cada vez, o que o mantém sem estado).
- **AES-GCM em repouso com KEK guardada localmente** (`lib/crypto.js`). Impede leitura casual do arquivo de storage ou de backups. Trade-off, documentado no código e no `SECURITY.md`: os bytes da KEK ficam no mesmo `chrome.storage.local`, então isso não impede malware nem uma extensão comprometida. Importar a chave como não extraível ajuda pouco quando os bytes brutos estão salvos. Uma chave derivada de senha (PBKDF2) seria mais forte, mas adicionaria atrito a cada abertura do navegador.
- **Descriptografia compatível com versões antigas.** `decryptString` devolve valores não JSON como estão, para usuários da v1 com chave em texto puro não ficarem travados, e devolve `''` em qualquer falha, para um valor corrompido nunca estourar na UI. Trade-off: uma chave legada continua em texto puro até o usuário salvar as chaves de novo.
- **Padrão adapter para redes** (contrato em `content/registry.js`: `findEditors`, `detectMode`, `inlineHost`, `extract`, `scrapeTop`). Adicionar uma rede é um arquivo mais uma entrada no manifest. Trade-off: content scripts não compartilham ES modules, então as constantes são duplicadas no `core.js`.
- **Seletores estruturais em vez de nomes de classe.** LinkedIn: Quill `.ql-editor` primeiro, ProseMirror como fallback, depois qualquer `contenteditable` com placeholder de comentário/mensagem (em inglês e português). X: só atributos `data-testid`. O texto do post cai para "o maior bloco de texto visível perto do editor" e, por fim, para a seleção do mouse. Trade-off: a heurística pode pegar o bloco errado; o painel mostra o trecho detectado para o usuário conferir.
- **Inserção pelo modelo do próprio editor.** Um evento `paste` sintético (depois `beforeinput`, depois `execCommand('insertText')`) mantém o estado do Quill/Draft.js consistente; escrever em `textContent` o corromperia. Se tudo falhar, o rascunho vai para a área de transferência. Trade-off: depende de o editor do site tratar eventos sintéticos.
- **Shadow DOM para a UI na página**, com eventos de teclado barrados no host, para os atalhos de uma tecla do X não dispararem enquanto o usuário digita. O tema acompanha a página medindo a luminância do fundo, e não `prefers-color-scheme`, porque LinkedIn e X têm seus próprios seletores de tema.
- **Prompt como funções puras** (`lib/prompt.js`, sem I/O). A página de opções reaproveita `composeProfile()` no preview "What the AI sees". Os prompts separam explicitamente "o usuário" de "o autor do post" para evitar respostas com papéis invertidos, e o worker se recusa a gerar com menos de 12 caracteres de texto-fonte em vez de inventar uma resposta.
- **Sem etapa de build, sem framework.** JS puro, uma dependência empacotada (pdf.js). Fácil de auditar e de revisar para a loja. Trade-off: sem TypeScript, sem runner de testes unitários, templates HTML manuais em string (mitigado com o helper `esc()` e `textContent` para saída do modelo e erros).
- **Analytics implementado, mas desligado.** GA4 Measurement Protocol com allow-list de parâmetros enum e filtro por regex; eventos de uso exigem opt-in, e a config publicada está vazia, então nada é enviado. Usa `no-cors`, dispensando permissão de host extra.
- **Os testes são um smoke test no navegador, não testes unitários.** `scripts/smoke-test.mjs` carrega a extensão real em Chromium headless, redireciona LinkedIn/X para fixtures e faz mock da Groq. Pega quebras de integração entre worker, content scripts e páginas, mas os seletores só são verificados contra fixtures; o `docs/RELEASE-v2.md` exige uma passada manual nos sites reais.
