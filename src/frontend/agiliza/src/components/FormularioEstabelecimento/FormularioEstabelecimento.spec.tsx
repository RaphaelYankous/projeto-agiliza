import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EstabelecimentoError } from '../../services/estabelecimentoService'
import { estabelecimentoGestor } from '../../test/dados'
import { DADOS_PREENCHIDOS, preencherEstabelecimento } from '../../test/formularioEstabelecimento'
import { FormularioEstabelecimento, type ValoresIniciaisEstabelecimento } from '.'

function renderizar(
  aoEnviar = vi.fn(async () => {}),
  valoresIniciais?: ValoresIniciaisEstabelecimento,
  aoCancelar = vi.fn(),
) {
  render(
    <FormularioEstabelecimento
      valoresIniciais={valoresIniciais}
      textoEnviar="Salvar"
      textoEnviando="Salvando…"
      aoEnviar={aoEnviar}
      aoCancelar={aoCancelar}
    />,
  )
  return aoEnviar
}

const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

async function trocar(rotulo: string, valor: string) {
  await userEvent.clear(screen.getByLabelText(rotulo))
  await userEvent.type(screen.getByLabelText(rotulo), valor)
}

describe('FormularioEstabelecimento', () => {
  it('mascara o CNPJ alfanumérico em maiúsculas, com teclado de texto e até 14 caracteres', async () => {
    renderizar()
    const cnpj = screen.getByLabelText('CNPJ')

    await userEvent.type(cnpj, '12abc34501de3599')

    expect(cnpj).toHaveValue('12.ABC.345/01DE-35')
    expect(cnpj).not.toHaveAttribute('inputmode')
  })

  it.each([
    ['', 'CNPJ é obrigatório'],
    ['11222333000182', 'CNPJ inválido'],
    ['1122233300018', 'CNPJ inválido'],
    ['00000000000000', 'CNPJ inválido'],
  ])('com CNPJ "%s" mostra "%s" sem enviar', async (valor, mensagem) => {
    const aoEnviar = renderizar()
    await preencherEstabelecimento()
    await userEvent.clear(screen.getByLabelText('CNPJ'))
    if (valor) await userEvent.type(screen.getByLabelText('CNPJ'), valor)

    await enviar()

    expect(screen.getByLabelText('CNPJ')).toHaveAccessibleDescription(mensagem)
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it.each([
    ['31988881001', '(31) 98888-1001'],
    ['3133331001', '(31) 3333-1001'],
  ])('mascara o telefone %s', async (digitado, esperado) => {
    renderizar()

    await userEvent.type(screen.getByLabelText('Telefone'), digitado)

    expect(screen.getByLabelText('Telefone')).toHaveValue(esperado)
  })

  it('usa o seletor de hora do navegador na abertura e no fechamento', () => {
    renderizar()

    expect(screen.getByLabelText('Horário de abertura')).toHaveAttribute('type', 'time')
    expect(screen.getByLabelText('Horário de fechamento')).toHaveAttribute('type', 'time')
  })

  it.each(['18:00', '17:00'])('recusa fechamento %s com abertura 18:00', async (fechamento) => {
    const aoEnviar = renderizar()
    await preencherEstabelecimento()
    await trocar('Horário de abertura', '18:00')
    await trocar('Horário de fechamento', fechamento)

    await enviar()

    expect(screen.getByLabelText('Horário de fechamento')).toHaveAccessibleDescription(
      'O fechamento deve ser depois da abertura',
    )
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it('mostra o programa de fidelidade com explicação e "Não" marcado, e a descrição vazia', () => {
    renderizar()

    const fidelidade = screen.getByRole('group', { name: 'Programa de fidelidade' })
    expect(fidelidade).toHaveTextContent('Seus clientes acumulam pontos a cada atendimento concluído')
    expect(screen.getByRole('radiogroup', { name: 'Deseja participar?' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Não' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Sim' })).not.toBeChecked()
    expect(screen.getByLabelText('Descrição (opcional)')).toHaveValue('')
  })

  it('preenche com os valores atuais, com horários sem segundos', () => {
    renderizar(undefined, estabelecimentoGestor({ cnpj: '12ABC34501DE35', telefone: '(31) 3333-1001' }))

    expect(screen.getByLabelText('CNPJ')).toHaveValue('12.ABC.345/01DE-35')
    expect(screen.getByLabelText('Telefone')).toHaveValue('(31) 3333-1001')
    expect(screen.getByLabelText('Horário de abertura')).toHaveValue('09:00')
    expect(screen.getByLabelText('Horário de fechamento')).toHaveValue('19:00')
    expect(screen.getByRole('radio', { name: 'Sim' })).toBeChecked()
    expect(screen.getByLabelText('Descrição (opcional)')).toHaveValue('Cortes clássicos.')
  })

  it('envia todos os campos, com CNPJ e telefone sem máscara', async () => {
    const aoEnviar = renderizar()
    await preencherEstabelecimento()
    await trocar('CNPJ', '12abc34501de35')
    await userEvent.click(screen.getByRole('radio', { name: 'Sim' }))
    await userEvent.type(screen.getByLabelText('Descrição (opcional)'), '  Cortes e barba.  ')

    await enviar()

    expect(aoEnviar).toHaveBeenCalledWith(
      { ...DADOS_PREENCHIDOS, cnpj: '12ABC34501DE35', fidelidade: true, descricao: 'Cortes e barba.' },
      undefined,
    )
  })

  it.each([
    ['cnpj', 'Este CNPJ já está cadastrado.', 'CNPJ'],
    ['email', 'Este e-mail já está cadastrado.', 'E-mail'],
  ] as const)('mostra o erro de %s embaixo do campo', async (campo, mensagem, rotulo) => {
    renderizar(vi.fn(async () => Promise.reject(new EstabelecimentoError(mensagem, campo))))
    await preencherEstabelecimento()

    await enviar()

    expect(await screen.findByLabelText(rotulo)).toHaveAccessibleDescription(mensagem)
    expect(screen.getByLabelText(rotulo)).toHaveFocus()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('leva o foco ao primeiro campo com erro, sem alerta no topo', async () => {
    renderizar()
    await userEvent.type(screen.getByLabelText('Nome fantasia'), 'Barbearia')

    await enviar()

    expect(screen.getByLabelText('Razão social')).toHaveFocus()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('mostra no alerta o erro do servidor sem campo', async () => {
    renderizar(
      vi.fn(async () => Promise.reject(new EstabelecimentoError('Você já possui um estabelecimento cadastrado.'))),
    )
    await preencherEstabelecimento()

    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Você já possui um estabelecimento cadastrado.')
  })

  it('mostra a mensagem genérica em outros erros', async () => {
    renderizar(vi.fn(async () => Promise.reject(new Error('rede'))))
    await preencherEstabelecimento()

    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível salvar o estabelecimento. Tente novamente.',
    )
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
  })

  it('cancela sem enviar', async () => {
    const aoEnviar = vi.fn(async () => {})
    const aoCancelar = vi.fn()
    renderizar(aoEnviar, undefined, aoCancelar)

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(aoCancelar).toHaveBeenCalledTimes(1)
    expect(aoEnviar).not.toHaveBeenCalled()
  })
})
