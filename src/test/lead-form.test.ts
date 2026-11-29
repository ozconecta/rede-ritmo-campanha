import { describe, expect, it } from "vitest";
import { buildRequest, isBot, readLeadConfig } from "../lib/lead-form";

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
    expect(readLeadConfig("?webhook=javascript:alert(1)").webhook).toBeNull();
  });
  it("flags honeypot", () => {
    expect(isBot({ site: "spam.com" })).toBe(true);
    expect(isBot({ site: "" })).toBe(false);
  });
});
