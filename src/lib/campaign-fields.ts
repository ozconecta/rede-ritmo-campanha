export const campaignFields = [
  {
    name: "unidade",
    label: "Unidade",
    options: [
      { value: "centro", label: "Centro" },
      { value: "estreito", label: "Estreito" },
      { value: "sao-jose", label: "São José" },
    ],
  },
  {
    name: "modalidade",
    label: "Modalidade",
    options: [
      { value: "musculacao", label: "Musculação" },
      { value: "funcional", label: "Funcional" },
      { value: "pilates", label: "Pilates" },
      { value: "danca", label: "Dança" },
    ],
  },
  {
    name: "inicio",
    label: "Quando quer começar?",
    options: [
      { value: "esta-semana", label: "Esta semana" },
      { value: "este-mes", label: "Este mês" },
      { value: "pesquisando", label: "Pesquisando" },
    ],
  },
] as const;
