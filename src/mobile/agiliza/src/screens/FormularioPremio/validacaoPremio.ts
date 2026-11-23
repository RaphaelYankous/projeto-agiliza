export type CamposPremio = {
  servicoId?: string
  desconto: string
  pontos: string
}

export type ErrosPremio = Partial<Record<keyof CamposPremio, string>>

export function validarPremio({ servicoId, desconto, pontos }: CamposPremio): ErrosPremio {
  const erros: ErrosPremio = {}
  if (!servicoId) erros.servicoId = 'Escolha um serviço.'
  const valorDesconto = Number(desconto)
  if (desconto === '' || valorDesconto < 1 || valorDesconto > 100) {
    erros.desconto = 'Informe um desconto de 1 a 100%.'
  }
  if (pontos === '' || Number(pontos) < 1) erros.pontos = 'Informe pelo menos 1 ponto.'
  return erros
}
