import { describe, expect, it } from "vitest";
import { buildRequest, isBot, readLeadConfig, WEBHOOK_PADRAO } from "../lib/lead-form";

describe("lead form", () => {
  it("defaults to urlencoded", () => {
    expect(readLeadConfig("").formato).toBe("urlencoded");
    const r = buildRequest({ nome: "Ana", site: "" }, "urlencoded");
    expect(r.headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(r.body).toBe("nome=Ana");
  });
  it("uses json with ?formato=json", () => {
    expect(readLeadConfig("?formato=json").formato).toBe("json");
    expect(buildRequest({ nome: "Ana" }, "json").body).toBe('{"nome":"Ana"}');
  });
  it("reads webhook and etapa", () => {
    const c = readLeadConfig("?webhook=https://x.com/h&etapa=1");
    expect(c.webhook).toBe("https://x.com/h");
    expect(c.etapas).toBe(true);
  });
  it("posts to the default webhook when ?webhook= is absent", () => {
    expect(WEBHOOK_PADRAO).toBe("https://ozconecta.app.n8n.cloud/webhook/rede-ritmo");
    expect(readLeadConfig("").webhook).toBe(WEBHOOK_PADRAO);
    expect(readLeadConfig("?etapa=1").webhook).toBe(WEBHOOK_PADRAO);
  });
  it("ignores a webhook with an invalid protocol and keeps the default", () => {
    const c = readLeadConfig("?webhook=javascript:alert(1)");
    expect(c.webhook).toBe(WEBHOOK_PADRAO);
  });
  it("flags honeypot", () => {
    expect(isBot({ site: "spam.com" })).toBe(true);
    expect(isBot({ site: "" })).toBe(false);
  });
});
