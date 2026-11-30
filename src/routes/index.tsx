import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { buildRequest, isBot, readLeadConfig, type LeadConfig } from "../lib/lead-form";
import { campaignFields } from "../lib/campaign-fields";
import { MENSAGEM_ERRO, mensagemConfirmacao } from "../lib/lead-response";
import { Button } from "../components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aula experimental grátis · Rede Ritmo" },
      {
        name: "description",
        content:
          "Sua primeira aula na Rede Ritmo é grátis. Escolha sua unidade e modalidade em uma das três academias na Grande Florianópolis.",
      },
      { property: "og:title", content: "Aula experimental grátis · Rede Ritmo" },
      {
        property: "og:description",
        content:
          "Sua primeira aula na Rede Ritmo é grátis. Escolha sua unidade e modalidade em uma das três academias na Grande Florianópolis.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const passos = [
  {
    t: "Escolha a unidade",
    d: "Centro, Estreito ou São José: encontre a Rede Ritmo perto de você.",
  },
  { t: "Escolha a modalidade", d: "Musculação, Funcional, Pilates ou Dança: qual é o seu ritmo?" },
  {
    t: "A recepção retorna para você",
    d: "Nossa equipe entra em contato para combinar sua aula experimental.",
  },
];
const cartoes = [
  { t: "Musculação", d: "Força e movimento no seu ritmo." },
  { t: "Funcional", d: "Energia para se movimentar melhor." },
  { t: "Pilates", d: "Equilíbrio, controle e consciência corporal." },
  { t: "Dança", d: "Música e movimento para o seu dia." },
];

const input =
  "w-full rounded-lg border border-input bg-card px-4 py-3 text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";

function Index() {
  const [cfg, setCfg] = useState<LeadConfig>({
    formato: "urlencoded",
    webhook: null,
    etapas: false,
  });
  const [etapa, setEtapa] = useState(1);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "erro">("idle");
  const [mensagem, setMensagem] = useState(mensagemConfirmacao(""));

  useEffect(() => setCfg(readLeadConfig(window.location.search)), []);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (cfg.etapas && etapa === 1) {
      setEtapa(2);
      return;
    }
    const data: Record<string, string> = {};
    new FormData(form).forEach((v, k) => (data[k] = String(v)));
    if (isBot(data)) {
      setEstado("ok");
      return;
    }
    setEstado("enviando");
    try {
      let texto = "";
      if (cfg.webhook) {
        const r = buildRequest(data, cfg.formato);
        const res = await fetch(cfg.webhook, { method: "POST", headers: r.headers, body: r.body });
        if (!res.ok) throw new Error(String(res.status));
        texto = await res.text();
      }
      setMensagem(mensagemConfirmacao(texto));
      setEstado("ok");
    } catch {
      setEstado("erro");
    }
  }

  const passo1 = !cfg.etapas || etapa === 1;
  const passo2 = !cfg.etapas || etapa === 2;

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-xl font-bold">
          Rede Ritmo<span className="text-brand-hover">.</span>
        </span>
        <a href="#formulario" className="text-sm font-medium underline-offset-4 hover:underline">
          Quero minha aula grátis
        </a>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pt-8 pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <p className="mb-4 inline-block rounded-full bg-accent px-3 py-1 text-sm font-medium">
            Aula experimental grátis · Florianópolis
          </p>
          <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight md:text-6xl">
            Sua primeira aula na Rede Ritmo é por nossa conta
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Três unidades na Grande Florianópolis para você encontrar seu ritmo. Escolha a unidade e
            a modalidade e venha experimentar uma aula grátis.
          </p>
          <ol className="mt-10 space-y-5">
            {passos.map((p, i) => (
              <li key={p.t} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{p.t}</p>
                  <p className="text-muted-foreground">{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div
          id="formulario"
          className="rounded-3xl border border-border bg-card p-8 shadow-xl shadow-primary/5"
        >
          {estado === "ok" ? (
            <div className="py-10 text-center" role="status">
              <h2 className="font-display text-3xl font-bold">Recebemos seus dados!</h2>
              <p className="mt-3 whitespace-pre-line text-muted-foreground">{mensagem}</p>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4" noValidate={false}>
              <h2 className="font-display text-2xl font-bold">Sua aula experimental grátis</h2>
              {cfg.etapas && <p className="text-sm text-muted-foreground">Etapa {etapa} de 2</p>}
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>
                  Site <input type="text" name="site" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div className={passo1 ? "space-y-4" : "hidden"}>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">Nome</span>
                  <input name="nome" required={passo1} autoComplete="name" className={input} />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">WhatsApp</span>
                  <input
                    name="whatsapp"
                    type="text"
                    required={passo1}
                    autoComplete="tel"
                    placeholder="(48) 90000-0000"
                    className={input}
                  />
                </label>
              </div>
              <div className={passo2 ? "space-y-4" : "hidden"}>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">E-mail</span>
                  <input name="email" type="email" autoComplete="email" className={input} />
                </label>
                {campaignFields.map((field) => (
                  <label key={field.name} className="block space-y-1.5">
                    <span className="text-sm font-medium">{field.label}</span>
                    <select name={field.name} required={passo2} defaultValue="" className={input}>
                      <option value="" disabled>
                        Selecione
                      </option>
                      {field.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              {estado === "erro" && (
                <p className="text-sm text-destructive" role="alert">
                  {MENSAGEM_ERRO}
                </p>
              )}
              <div className="flex gap-3 pt-2">
                {cfg.etapas && etapa === 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEtapa(1)}
                    className="h-auto rounded-lg px-5 py-3 font-medium"
                  >
                    Voltar
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="brand"
                  disabled={estado === "enviando"}
                  className="h-auto flex-1 rounded-lg px-5 py-3.5 whitespace-normal font-semibold disabled:opacity-60"
                >
                  {cfg.etapas && etapa === 1
                    ? "Continuar"
                    : estado === "enviando"
                      ? "Enviando…"
                      : "Quero minha aula grátis"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Sem compromisso. Seus dados não são compartilhados.
              </p>
            </form>
          )}
        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {cartoes.map((c) => (
            <div key={c.t} className="rounded-2xl border border-primary-foreground/15 p-6">
              <p className="font-display text-2xl font-bold">{c.t}</p>
              <p className="mt-1 text-sm opacity-75">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
        © 2026 Rede Ritmo · Florianópolis, SC
      </footer>
    </main>
  );
}
