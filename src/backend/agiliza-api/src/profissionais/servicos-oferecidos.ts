/**
 * Diz se o profissional faz o serviço. Profissionais cadastrados antes do
 * vínculo com serviços (tabela profissional_servicos) não têm nenhum vínculo e
 * continuam atendendo qualquer serviço do estabelecimento, como antes.
 */
export function profissionalOferece(
  servicos: readonly { id: string }[] | undefined,
  servicoId: string,
): boolean {
  return !servicos?.length || servicos.some(({ id }) => id === servicoId);
}
