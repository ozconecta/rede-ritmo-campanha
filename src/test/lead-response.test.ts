import { describe, expect, it } from "vitest";
import { MENSAGEM_PADRAO, mensagemConfirmacao } from "../lib/lead-response";

describe("lead response", () => {
  it("shows webhook text", () => {
    expect(mensagemConfirmacao("Até amanhã, Ana!")).toBe("Até amanhã, Ana!");
  });
  it("falls back to default when empty", () => {
    expect(mensagemConfirmacao("  \n")).toBe(MENSAGEM_PADRAO);
    expect(mensagemConfirmacao(null)).toBe(MENSAGEM_PADRAO);
  });
});
