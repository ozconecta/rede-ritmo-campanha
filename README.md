# Rede Ritmo · Página de campanha

Landing page de captação de leads para a **Rede Ritmo**, rede de academias com três unidades na
Grande Florianópolis. A página apresenta a campanha **"Aula experimental grátis"** e coleta os dados
da pessoa em um formulário que envia as informações para um webhook.

- **URL publicada:** https://rede-ritmo-campanha.lovable.app
- **Idioma da interface:** português (Brasil) — `<html lang="pt-BR">`
- **Rota:** `/` (página única)
- **Backend:** nenhum — a única saída de dados é o `POST` para o webhook

---

## Índice

1. [O que a página faz](#1-o-que-a-página-faz)
2. [Tecnologias](#2-tecnologias)
3. [Como rodar o projeto](#3-como-rodar-o-projeto)
4. [Estrutura de arquivos](#4-estrutura-de-arquivos)
5. [Comportamento do formulário](#5-comportamento-do-formulário)
6. [Resposta do webhook](#6-resposta-do-webhook)
7. [Campos e valores enviados](#7-campos-e-valores-enviados)
8. [Design system](#8-design-system)
9. [Testes](#9-testes)
10. [Como personalizar](#10-como-personalizar)
11. [Publicando no git](#11-publicando-no-git)
12. [Observações importantes](#12-observações-importantes)

---

## 1. O que a página faz

A página é uma peça de campanha, não um site institucional. Em uma única tela ela entrega:

| Bloco | Conteúdo |
| --- | --- |
| Cabeçalho | Marca "Rede Ritmo" + link âncora "Quero minha aula grátis" |
| Chamada principal | Selo "Aula experimental grátis · Florianópolis", `h1` "Sua primeira aula na Rede Ritmo é por nossa conta" e texto de apoio |
| Passos | Lista numerada com 3 passos: escolher a unidade, escolher a modalidade, aguardar o retorno da recepção |
| Formulário | Card à direita com os campos da campanha e o botão de envio |
| Modalidades | Faixa escura com 4 cartões: Musculação, Funcional, Pilates, Dança |
| Rodapé | Assinatura "© 2026 Rede Ritmo · Florianópolis, SC" |

Depois do envio bem-sucedido, o card do formulário é substituído por uma mensagem de confirmação:
*"Recebemos seus dados!"* seguida do texto que o webhook devolver no corpo da resposta. Se a resposta
vier vazia, aparece a mensagem padrão — *"A recepção da Rede Ritmo retorna pelo WhatsApp para
combinar sua aula experimental."* O texto devolvido pelo webhook é tratado como texto puro: quebras de
linha são preservadas, mas HTML não é renderizado.

---

## 2. Tecnologias

| Camada | Escolha |
| --- | --- |
| Framework | TanStack Start v1 (`@tanstack/react-start` 1.168.61) sobre React 19 |
| Roteamento | TanStack Router 1.170.42, com rotas em arquivos (`src/routes`) e `src/routeTree.gen.ts` gerado |
| Build | Vite 8.1.7 + `@lovable.dev/vite-tanstack-config`; Nitro gera o bundle de servidor (alvo Cloudflare) |
| Estilo | Tailwind CSS v4 via `@tailwindcss/vite`, configurado em `src/styles.css` (sem `tailwind.config.js` nem PostCSS) |
| Componentes | shadcn/ui + Radix UI (`src/components/ui`), `class-variance-authority`, `tailwind-merge` |
| Dados | TanStack Query (`@tanstack/react-query`) |
| Testes | Vitest 4 + Testing Library + jsdom |
| Qualidade | ESLint 9 + Prettier 3 + TypeScript 5.8 |
| Fontes | Fraunces (títulos, `font-display`) e Inter (texto, `font-sans`), carregadas por `<link>` |

---

## 3. Como rodar o projeto

Pré-requisitos: Node.js 20+ e um gerenciador de pacotes (o projeto usa `bun`; `npm` também funciona).

```sh
bun install        # instala as dependências
bun run dev        # servidor de desenvolvimento em http://localhost:8080
bun run build      # build de produção
bun run preview    # serve o build gerado
bun run lint       # ESLint
bun run format     # Prettier (escreve as correções)
bun run test       # roda a suíte de testes uma vez
bun run test:watch # roda os testes em modo watch
```

Com `npm`, troque `bun install` por `npm install` e `bun run <script>` por `npm run <script>`.

Para ver a página já com os parâmetros da campanha ativos:

```
http://localhost:8080/?etapa=1&webhook=https://seu-destino/lead
```

---

## 4. Estrutura de arquivos

```
.
├── AGENTS.md                  # regras do projeto + bloco gerenciado pelo Lovable
├── README.md                  # este arquivo
├── roadmap.md                 # acompanhamento das etapas de personalização
├── vite.config.ts             # configuração Vite (via @lovable.dev/vite-tanstack-config)
├── vitest.config.ts           # configuração dos testes (jsdom, alias @/)
├── tsconfig.json
├── eslint.config.js / .prettierrc / .prettierignore
├── public/
│   ├── favicon.ico
│   └── robots.txt
└── src/
    ├── router.tsx             # cria o roteador e um QueryClient por requisição
    ├── server.ts              # entrada SSR (embrulho de erro do servidor)
    ├── start.ts               # createStart + middleware de erro e CSRF
    ├── styles.css             # Tailwind v4 + tokens de design (cores, fontes, raios)
    ├── routeTree.gen.ts       # GERADO automaticamente — não editar
    ├── routes/
    │   ├── __root.tsx         # shell HTML, <head> global, fontes, 404 e error boundary
    │   └── index.tsx          # a página da campanha
    ├── lib/
    │   ├── lead-form.ts       # regras de envio (formato, webhook, etapas, honeypot)
    │   ├── lead-response.ts   # texto do cartão de confirmação (resposta do webhook ou padrão)
    │   ├── campaign-fields.ts # opções dos selects (rótulo + valor enviado)
    │   ├── utils.ts           # cn() — junta classes Tailwind
    │   ├── error-page.ts      # HTML de erro 500
    │   └── error-capture.ts / lovable-error-reporting.ts
    ├── hooks/use-mobile.tsx
    ├── components/ui/         # botões, cards, diálogos etc. (shadcn/ui)
    └── test/
        ├── setup.ts           # mocks de jsdom (scrollTo, matchMedia)
        ├── lead-form.test.ts
        ├── lead-response.test.ts
        ├── campaign-fields.test.ts
        ├── campaign-contrast.test.ts
        └── app-routing.test.tsx
```

Convenções de rota (TanStack Start, arquivo = rota): `src/routes/index.tsx` → `/`,
`src/routes/sobre.tsx` → `/sobre`. Nunca crie `src/pages/`, `src/routes/_app/index.tsx` ou um
switcher de páginas em `App.tsx`; o único layout raiz é `__root.tsx`, que renderiza `<Outlet />`.

---

## 5. Comportamento do formulário

O envio é controlado por parâmetros da URL, lidos por `readLeadConfig()` em `src/lib/lead-form.ts`.
Isso permite testar e publicar variações da mesma página sem tocar no código.

| Parâmetro | Efeito |
| --- | --- |
| *(nenhum)* | `POST` com `Content-Type: application/x-www-form-urlencoded` |
| `?formato=json` | `POST` com `Content-Type: application/json` e corpo JSON |
| `?webhook=<url>` | Define o destino do `POST`; sem ele, vale `WEBHOOK_PADRAO` |
| `?etapa=1` | Divide o formulário em duas etapas, com botões "Continuar" e "Voltar" |

Regras que permanecem fixas (exigência do projeto):

- **Destino padrão.** Sem `?webhook=`, o `POST` vai para `WEBHOOK_PADRAO` em
  `src/lib/lead-form.ts`: `https://ozconecta.app.n8n.cloud/webhook/rede-ritmo`.
- **`?webhook=` manda quando é válido.** Ele só aceita `http:` e `https:`; um valor como
  `javascript:alert(1)` é descartado e o envio volta para o destino padrão.
- **Campo isca `site`.** Input de texto escondido fora da tela (`aria-hidden`, `tabIndex={-1}`,
  `autoComplete="off"`). Se um robô preencher, a página finge sucesso e **não** envia.
- **Campo `site` nunca é enviado.** `buildRequest()` remove a chave antes de codificar, nos dois
  formatos.
- **Validação nativa do HTML.** Os campos obrigatórios usam `required`, e o `<form>` mantém a
  validação do navegador.
- **Duas etapas.** Etapa 1: nome e WhatsApp. Etapa 2: e-mail, unidade, modalidade e início. Os
  campos da etapa escondida continuam no `<form>`, então o `FormData` final traz tudo de uma vez.
- **Estados da interface:** `idle` → `enviando` (botão desabilitado, texto "Enviando…") → `ok`
  (confirmação) ou `erro` (aviso "Não foi possível enviar. Tente novamente em instantes.").

Exemplo de chamada que a página faz, no formato padrão:

```http
POST https://ozconecta.app.n8n.cloud/webhook/rede-ritmo
Content-Type: application/x-www-form-urlencoded

nome=Ana&whatsapp=48999990000&email=ana%40example.com&unidade=sao-jose&modalidade=danca&inicio=este-mes
```

> **CORS:** o `fetch` sai do navegador da pessoa direto para o destino. O endpoint precisa aceitar
> requisições cross-origin da URL publicada, ou o envio cai no estado `erro`.

---

## 6. Resposta do webhook

O cartão de confirmação mostra o texto que o endpoint devolver, escolhido por
`mensagemConfirmacao()` em `src/lib/lead-response.ts`. O modo de envio não muda por causa disso: a
página continua fazendo o mesmo `POST` do item 5.

| Situação | O que aparece |
| --- | --- |
| Resposta de sucesso com corpo em texto | O próprio texto devolvido, com as quebras de linha dele |
| Resposta de sucesso com corpo vazio (ou só espaços/quebras) | `MENSAGEM_PADRAO` — "A recepção da Rede Ritmo retorna pelo WhatsApp para combinar sua aula experimental." |
| Erro de rede ou status que não é de sucesso | `MENSAGEM_ERRO` — "Não foi possível enviar. Tente novamente em instantes." |

O trecho relevante em `src/routes/index.tsx`:

```ts
const res = await fetch(cfg.webhook, { method: "POST", headers: r.headers, body: r.body });
if (!res.ok) throw new Error(String(res.status));
const texto = await res.text();
setMensagem(mensagemConfirmacao(texto));
setEstado("ok");
```

O texto é exibido com `whitespace-pre-line` dentro de um parágrafo, então é **texto puro**: se o
endpoint devolver HTML, ele aparece como escrito e não é renderizado.

---

## 7. Campos e valores enviados

Os campos estão em `src/lib/campaign-fields.ts`. Os **rótulos** aparecem com acento para a pessoa;
os **valores enviados** são exatamente os listados abaixo, sem acento.

| Campo | Rótulo na tela | Tipo | Valores enviados | Obrigatório |
| --- | --- | --- | --- | --- |
| `nome` | Nome | texto | livre | etapa 1 |
| `whatsapp` | WhatsApp | texto | livre | etapa 1 |
| `email` | E-mail | e-mail | livre | não |
| `unidade` | Unidade | select | `centro`, `estreito`, `sao-jose` | etapa 2 |
| `modalidade` | Modalidade | select | `musculacao`, `funcional`, `pilates`, `danca` | etapa 2 |
| `inicio` | Quando quer começar? | select | `esta-semana`, `este-mes`, `pesquisando` | etapa 2 |

Correspondência dos rótulos: Centro / Estreito / São José · Musculação / Funcional / Pilates /
Dança · Esta semana / Este mês / Pesquisando.

"Obrigatório na etapa" significa `required` quando a etapa está visível: sem `?etapa=1`, todos os
campos aparecem juntos e as obrigatoriedades valem ao mesmo tempo.

---

## 8. Design system

Toda a identidade visual vive em `src/styles.css`, com cores em `oklch` nas variáveis do shadcn
(`--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--border`…) e três tokens
próprios da marca:

| Token | Valor | Uso |
| --- | --- | --- |
| `--brand` | `oklch(0.5534 0.1739 38.402)` = `#C2410C` | Cor de destaque da campanha (laranja queimado) |
| `--brand-hover` | `oklch(0.47 0.157 37.304)` | Estado hover do botão de marca |
| `--brand-foreground` | `oklch(1 0 0)` | Cor do texto sobre a marca — branco |

Eles viram utilitários Tailwind pelo bloco `@theme inline` (`--color-brand` → `bg-brand`,
`text-brand-foreground`) e são consumidos pela variante `brand` do botão
(`src/components/ui/button.tsx`):

```tsx
<Button variant="brand">Quero minha aula grátis</Button>
```

Fontes: **Fraunces** (serifada, títulos e marca, `font-display`) e **Inter** (texto, `font-sans`).
São carregadas por `<link>` no `head()` de `src/routes/__root.tsx` — nunca por `@import` remoto em
`src/styles.css`, porque o build do Tailwind v4 resolve `@import` apenas do filesystem.

Contraste: o texto do botão de marca fica acima de **4,5:1** sobre `--brand` e `--brand-hover`
(WCAG AA) — 5,18:1 no estado normal e 7,37:1 no hover. Essa regra é verificada por teste, não por
inspeção visual — ver `src/test/campaign-contrast.test.ts`.

Raios: `--radius: 1rem` com escala derivada (`--radius-sm` … `--radius-4xl`).

---

## 9. Testes

Cinco arquivos em `src/test/`, rodando em jsdom — 16 testes no total:

| Arquivo | O que garante |
| --- | --- |
| `lead-form.test.ts` | `urlencoded` é o padrão; `?formato=json` troca o corpo; `?webhook=`/`?etapa=1` são lidos; sem `?webhook=` o destino é `WEBHOOK_PADRAO`; webhook com protocolo inválido cai no padrão; honeypot detecta robô |
| `lead-response.test.ts` | O texto devolvido pelo webhook é o texto mostrado; corpo vazio ou nulo cai na mensagem padrão |
| `campaign-fields.test.ts` | Os valores enviados de unidade, modalidade e início são exatamente os combinados; os dois formatos preservam os valores e descartam `site` |
| `campaign-contrast.test.ts` | `--brand` corresponde a `#C2410C`; `--brand` e `--brand-hover` mantêm contraste ≥ 4,5:1 com o texto do botão |
| `app-routing.test.tsx` | A rota `/` casa com uma página real, em vez de cair no 404 |

```sh
bun run test
```

Ao mexer em campos, envio ou texto de confirmação, rode os testes antes de considerar a mudança
pronta.

---

## 10. Como personalizar

Para trocar de campanha mantendo o comportamento do formulário:

1. **Textos e blocos da página** → `src/routes/index.tsx` (constantes `passos` e `cartoes`, o `h1`,
   os parágrafos e o rodapé).
2. **Título e descrição (SEO/compartilhamento)** → `head()` em `src/routes/__root.tsx` (global) e
   `src/routes/index.tsx` (da página).
3. **Opções dos selects** → `src/lib/campaign-fields.ts`. Mude `value` (o que vai para o webhook) e
   `label` (o que a pessoa lê) e ajuste os testes correspondentes.
4. **Cor de destaque** → `--brand`, `--brand-hover` e `--brand-foreground` em `src/styles.css`,
   sempre em `oklch`; o teste de contraste avisa se o texto ficou ilegível.
5. **Destino dos dados** → o padrão é `WEBHOOK_PADRAO` em `src/lib/lead-form.ts`; para apontar para
   outro lugar sem tocar no código, passe `?webhook=` na URL de publicação.
6. **Texto de confirmação** → `src/lib/lead-response.ts` (`MENSAGEM_PADRAO` e `MENSAGEM_ERRO`).

**Não altere** `src/lib/lead-form.ts`: ele é o contrato de envio que precisa continuar idêntico
(formato, webhook, etapas e honeypot).

---

## 11. Publicando no git

O repositório contém o código-fonte, as configurações, os testes e o `bun.lock`. Antes de subir,
rode as três verificações:

```sh
bun run lint
bun run test
bun run build
```

**O que vai para o repositório:** `src/`, `public/`, `package.json`, `bun.lock`, `tsconfig.json`,
`vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`,
`components.json`, `bunfig.toml`, `AGENTS.md`, `README.md`, `roadmap.md` e os metadados em
`.lovable/`.

**O que fica de fora** (listado em `.gitignore`): `node_modules`, `dist`, `dist-ssr`, `.output`,
`.nitro`, `.vinxi`, `.tanstack/**`, `.wrangler/`, `.dev.vars`, `*.local`, arquivos de log e arquivos
de editor (`.vscode/`, `.idea/`, `.DS_Store`).

Para enviar a um repositório novo:

```sh
git add -A
git commit -m "Página de campanha Rede Ritmo"
git remote add origin <url-do-repositório>
git push -u origin main
```

- **Sem segredos no repositório.** A página não usa chaves de API: o único acesso externo é o `POST`
  para o webhook. Se um dia for preciso um segredo, guarde-o nos Secrets do Lovable, nunca no código.
- **`AGENTS.md` tem um bloco `LOVABLE`.** Ele marca o que a plataforma gerencia (migrações de banco,
  arquivos gerados, chamadas de IA, segredos) — não reescreva essas regras.
- **Não reescreva histórico já publicado.** Force push, rebase, amend ou squash de commits que já
  estão no branch remoto apaga o histórico do projeto no Lovable.
- **`roadmap.md` é acompanhamento interno** das etapas de personalização; pode ser removido se você
  não quiser exibi-lo.

---

## 12. Observações importantes

- **`src/routeTree.gen.ts` é gerado.** Nunca edite à mão; ele é reescrito pelo plugin do TanStack
  Router. Um erro de tipo citando `FileRoutesByPath` quer dizer que falta o arquivo da rota.
- **Backend.** O projeto não usa banco de dados nem login: a única saída de dados é o `POST` para o
  webhook. Se um dia precisar de persistência, o caminho é o Lovable Cloud.
- **Servidor.** `src/start.ts` registra middleware de erro (página 500) e proteção CSRF para
  server functions.
- **Publicação.** `bun run build` gera o bundle de produção; no Lovable, a publicação é feita pelo
  próprio editor e mantém o histórico do projeto.
