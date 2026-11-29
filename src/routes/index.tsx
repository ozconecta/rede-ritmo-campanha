import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { buildRequest, isBot, readLeadConfig, type LeadConfig } from "../lib/lead-form";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Conta Zero de Verão · Sol do Vale Energia" },
      { name: "description", content: "Simule grátis quanto você economiza com energia solar em Campinas." },
      { property: "og:title", content: "Conta Zero de Verão · Sol do Vale Energia" },
      { property: "og:description", content: "Simule grátis quanto você economiza com energia solar em Campinas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const passos = [
  { t: "Conte sobre sua conta", d: "Preencha o formulário em menos de um minuto." },
  { t: "Receba a simulação", d: "Um especialista calcula seu sistema ideal em até 24h." },
  { t: "Instalação completa", d: "Projeto, homologação e instalação sem dor de cabeça." },
];
const cartoes = [
  { n: "até 95%", t: "de economia", d: "na conta de luz desde o primeiro mês." },
  { n: "25 anos", t: "de garantia", d: "nos painéis, com monitoramento pelo celular." },
  { n: "30 dias", t: "para instalar", d: "do contrato ao sistema gerando energia." },
  { n: "+800", t: "casas em Campinas", d: "já geram a própria energia com a gente." },
];

const input =
  "w-full rounded-lg border border-input bg-card px-4 py-3 text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";

function Index() {
  const [cfg, setCfg] = useState<LeadConfig>({ formato: "urlencoded", webhook: null, etapas: false });
  const [etapa, setEtapa] = useState(1);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "erro">("idle");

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
      if (cfg.webhook) {
        const r = buildRequest(data, cfg.formato);
        const res = await fetch(cfg.webhook, { method: "POST", headers: r.headers, body: r.body });
        if (!res.ok) throw new Error(String(res.status));
      }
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
          Sol do Vale<span className="text-brand-hover">.</span>
        </span>
        <a href="#formulario" className="text-sm font-medium underline-offset-4 hover:underline">
          Simular agora
        </a>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pt-8 pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <p className="mb-4 inline-block rounded-full bg-accent px-3 py-1 text-sm font-medium">
            Campanha Conta Zero de Verão · Campinas
          </p>
          <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight md:text-6xl">
            Este verão, o sol paga a sua conta de luz.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Energia solar com projeto, instalação e homologação inclusos. Simule grátis e descubra quanto você
            deixa de pagar.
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

        <div id="formulario" className="rounded-3xl border border-border bg-card p-8 shadow-xl shadow-primary/5">
          {estado === "ok" ? (
            <div className="py-10 text-center" role="status">
              <h2 className="font-display text-3xl font-bold">Recebemos seus dados!</h2>
              <p className="mt-3 text-muted-foreground">Um especialista fala com você pelo WhatsApp em até 24h.</p>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4" noValidate={false}>
              <h2 className="font-display text-2xl font-bold">Simulação gratuita</h2>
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
                  <input name="whatsapp" type="tel" required={passo1} autoComplete="tel" placeholder="(19) 90000-0000" className={input} />
                </label>
              </div>
              <div className={passo2 ? "space-y-4" : "hidden"}>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">E-mail</span>
                  <input name="email" type="email" autoComplete="email" className={input} />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium">Valor médio da conta de luz</span>
                  <select name="conta" required={passo2} defaultValue="" className={input}>
                    <option value="" disabled>Selecione</option>
                    <option value="ate-300">Até R$ 300</option>
                    <option value="300-600">R$ 300 a R$ 600</option>
                    <option value="600-1000">R$ 600 a R$ 1.000</option>
                    <option value="acima-1000">Acima de R$ 1.000</option>
                  </select>
                </label>
              </div>
              {estado === "erro" && (
                <p className="text-sm text-destructive" role="alert">
                  Não foi possível enviar agora. Tente novamente em instantes.
                </p>
              )}
              <div className="flex gap-3 pt-2">
                {cfg.etapas && etapa === 2 && (
                  <button type="button" onClick={() => setEtapa(1)} className="rounded-lg border border-border px-5 py-3 font-medium">
                    Voltar
                  </button>
                )}
                <button
                  type="submit"
                  disabled={estado === "enviando"}
                  className="flex-1 rounded-lg bg-brand px-5 py-3.5 font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
                >
                  {cfg.etapas && etapa === 1 ? "Continuar" : estado === "enviando" ? "Enviando…" : "Quero minha simulação"}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Sem compromisso. Seus dados não são compartilhados.</p>
            </form>
          )}
        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {cartoes.map((c) => (
            <div key={c.t} className="rounded-2xl border border-primary-foreground/15 p-6">
              <p className="font-display text-4xl font-bold text-brand">{c.n}</p>
              <p className="mt-2 font-semibold">{c.t}</p>
              <p className="mt-1 text-sm opacity-75">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
        © 2026 Sol do Vale Energia · Campinas, SP
      </footer>
    </main>
  );
}
