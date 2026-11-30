// Lead form submission rules: urlencoded by default, ?formato=json switches to JSON,
// ?webhook= sets the destination (otherwise WEBHOOK_PADRAO), ?etapa=1 splits the form in two
// steps, "site" is a honeypot.
export const WEBHOOK_PADRAO = "https://ozconecta.app.n8n.cloud/webhook/rede-ritmo";

export type LeadConfig = { formato: "urlencoded" | "json"; webhook: string; etapas: boolean };

export function readLeadConfig(search: string): LeadConfig {
  const p = new URLSearchParams(search);
  const webhook = p.get("webhook");
  let valid: string | null = null;
  if (webhook) {
    try {
      const u = new URL(webhook);
      if (u.protocol === "https:" || u.protocol === "http:") valid = u.toString();
    } catch {
      valid = null;
    }
  }
  return {
    formato: p.get("formato") === "json" ? "json" : "urlencoded",
    webhook: valid ?? WEBHOOK_PADRAO,
    etapas: p.get("etapa") === "1",
  };
}

export function isBot(data: Record<string, string>): boolean {
  return (data["site"] ?? "").trim() !== "";
}

export function buildRequest(data: Record<string, string>, formato: LeadConfig["formato"]) {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(data)) if (k !== "site") clean[k] = v;
  if (formato === "json") {
    return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(clean) };
  }
  return {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(clean).toString(),
  };
}
