import { describe, expect, it } from "vitest";
import { campaignFields } from "../lib/campaign-fields";
import { buildRequest } from "../lib/lead-form";

describe("campaign submission values", () => {
  it("submits the exact unit values", () => {
    expect(
      campaignFields
        .find((field) => field.name === "unidade")
        ?.options.map((option) => option.value),
    ).toEqual(["centro", "estreito", "sao-jose"]);
  });
  it("submits the exact modality values", () => {
    expect(
      campaignFields
        .find((field) => field.name === "modalidade")
        ?.options.map((option) => option.value),
    ).toEqual(["musculacao", "funcional", "pilates", "danca"]);
  });
  it("submits the exact start values", () => {
    expect(
      campaignFields
        .find((field) => field.name === "inicio")
        ?.options.map((option) => option.value),
    ).toEqual(["esta-semana", "este-mes", "pesquisando"]);
  });
  it("preserves campaign values in both encodings and excludes the honeypot", () => {
    const data = {
      nome: "Ana",
      whatsapp: "48999990000",
      email: "ana@example.com",
      unidade: "sao-jose",
      modalidade: "danca",
      inicio: "este-mes",
      site: "",
    };
    expect(buildRequest(data, "urlencoded").body).toBe(
      "nome=Ana&whatsapp=48999990000&email=ana%40example.com&unidade=sao-jose&modalidade=danca&inicio=este-mes",
    );
    expect(JSON.parse(buildRequest(data, "json").body)).toEqual({
      nome: "Ana",
      whatsapp: "48999990000",
      email: "ana@example.com",
      unidade: "sao-jose",
      modalidade: "danca",
      inicio: "este-mes",
    });
  });
});
