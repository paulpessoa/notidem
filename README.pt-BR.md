# Notidem

[Read in English](README.md)

**O oposto de "idem".**

Extensão de código aberto para o Chrome que ajuda a escrever respostas específicas no LinkedIn e no X (e um rascunho rápido em qualquer site) com IA, na sua voz e com o seu contexto. Ela nunca publica nem envia nada: você lê, edita e envia.

É para quem quer responder melhor do que "ótimo post" sem entregar a conta a um robô.

**No ar:** [site do projeto](https://paulpessoa.github.io/notidem/) · [Chrome Web Store](https://chromewebstore.google.com/detail/eidmbbkdaelapnapieiglooellefjmld) (publica a versão 1.0.0; a 2.1 está neste repositório) · [vídeo de demonstração](https://www.youtube.com/watch?v=DzhSNTzGL8o)

## Capturas

| Configurações | Popup (rascunho rápido) |
|---|---|
| ![Configurações com perfil fictício](docs/screenshots/settings.png) | ![Popup com o rascunho rápido](docs/screenshots/popup.png) |

![Painel de rascunho sobre uma página de teste local](docs/screenshots/panel-fixture.png)

Capturas da extensão 2.0 com dados fictícios. O painel aparece sobre a página de teste de `scripts/fixtures/`, não sobre o site real.

## O que faz

- Comentários e respostas na própria página (LinkedIn; X em beta, com contador de 280 caracteres) e respostas em mensagens do LinkedIn.
- Rascunho rápido no popup, em qualquer site, lendo a seleção só quando você clica.
- Perfil, até 8 arquivos de contexto (PDF, TXT, MD), links, editor de voz e histórico.
- Chave própria: OpenAI, Anthropic, Gemini ou Groq. Não existe servidor do Notidem.

## Privacidade e segurança

A chave é usada só no service worker, fica cifrada (AES-GCM) em `chrome.storage.local` e vai apenas para o provedor escolhido. Limite honesto: o material da cifra fica no mesmo armazenamento, então isso não protege contra um programa malicioso rodando no seu computador. Estatísticas de uso estão desligadas nesta versão. Detalhes em [PRIVACY](docs/PRIVACY.md), [SECURITY](docs/SECURITY.md) e [PERMISSIONS](docs/PERMISSIONS.md).

## Stack

Manifest V3, JavaScript puro, Web Crypto API, pdf.js incluído no repositório. O build só gera o zip. Desenho do sistema (em inglês): [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## Como rodar

1. Clone o repositório (ou baixe o [código em zip](https://github.com/paulpessoa/notidem/archive/refs/heads/main.zip)).
2. Abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta `extension/`.
4. Nas configurações, adicione a chave de um provedor e preencha o perfil.

```bash
npm test                       # unit tests (Node 22.2+, no dependencies)
npm run build                  # confere a sintaxe e gera dist/notidem-v2.1.0.zip
npm run smoke                  # teste em Chromium sem janela (precisa de playwright)
```

## Estado e próximos passos

- A versão 2.1.0 está no repositório, ainda não publicada; a loja entrega a 1.0.0.
- Testes de unidade e teste de fumaça em Chromium sem janela passam, com páginas locais e provedor simulado.
- Os sites reais (LinkedIn e X) e as APIs dos provedores precisam de conferência manual: [docs/RELEASE.md](docs/RELEASE.md).
- pdf.js 3.11.174 com a CVE-2024-4367 mitigada (`isEvalSupported: false`); falta atualizar a versão.
- Próximos: conferência manual, publicar a 2.1, atualizar o pdf.js.

## Contribuir e licença

Issues e pull requests são bem-vindos. Falhas de segurança: veja [SECURITY](docs/SECURITY.md). Licença [MIT](LICENSE). Projeto independente, sem vínculo com LinkedIn, X ou outras redes.
