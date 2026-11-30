// Confirmation text shown after submit: the webhook's plain-text body, or the default when empty.
export const MENSAGEM_PADRAO =
  "A recepção da Rede Ritmo retorna pelo WhatsApp para combinar sua aula experimental.";
export const MENSAGEM_ERRO = "Não foi possível enviar. Tente novamente em instantes.";

export function mensagemConfirmacao(texto: string | null | undefined): string {
  const t = (texto ?? "").trim();
  return t === "" ? MENSAGEM_PADRAO : t;
}
