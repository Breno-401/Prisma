/** A reference for the configured margin must never preselect an automatic price reduction. */
export function precoInicialDaSimulacao(atual: number | null | undefined, referencia: number | null | undefined): number | null {
  const atualValido = atual != null && Number.isFinite(atual) && atual > 0 ? atual : null;
  const referenciaValida = referencia != null && Number.isFinite(referencia) && referencia > 0 ? referencia : null;
  return atualValido != null && referenciaValida != null ? Math.max(atualValido, referenciaValida) : atualValido ?? referenciaValida;
}
