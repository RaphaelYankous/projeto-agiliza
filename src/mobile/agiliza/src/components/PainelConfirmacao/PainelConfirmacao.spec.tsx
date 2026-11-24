import { fireEvent, render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { PainelConfirmacao } from './PainelConfirmacao'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

const DETALHES = [
  { rotulo: 'Serviço', valor: 'Barba completa' },
  { rotulo: 'Desconto', valor: '50%' },
  { rotulo: 'Pontos para resgate', valor: '200 pts' },
]

function painel({
  carregando = false,
  aviso,
  erro,
  aoConfirmar = jest.fn(),
  aoFechar = jest.fn(),
}: { carregando?: boolean; aviso?: string; erro?: string; aoConfirmar?: () => void; aoFechar?: () => void } = {}) {
  return (
    <PainelConfirmacao
      visivel
      titulo="Excluir prêmio?"
      descricao="O prêmio deixa de aparecer para os clientes."
      detalhes={DETALHES}
      aviso={aviso}
      erro={erro}
      rotuloConfirmar="Excluir prêmio"
      varianteConfirmar="perigo"
      textoCarregando="Excluindo…"
      carregando={carregando}
      aoConfirmar={aoConfirmar}
      aoFechar={aoFechar}
    />
  )
}

describe('PainelConfirmacao', () => {
  it('mostra erros dentro do painel sem impedir uma nova tentativa', async () => {
    await render(painel({ erro: 'Não foi possível remover a foto. Tente novamente.' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível remover a foto. Tente novamente.')
    expect(screen.getByRole('button', { name: 'Excluir prêmio' })).toBeEnabled()
  })

  it('mostra o título, a descrição e cada detalhe com o rótulo e o valor', async () => {
    await render(painel())

    expect(screen.getByRole('header', { name: 'Excluir prêmio?' })).toBeOnTheScreen()
    expect(screen.getByText('O prêmio deixa de aparecer para os clientes.')).toBeOnTheScreen()
    for (const { rotulo, valor } of DETALHES) {
      expect(screen.getByText(rotulo)).toBeOnTheScreen()
      expect(screen.getByText(valor)).toBeOnTheScreen()
    }
  })

  it('mostra o botão de confirmar na variante pedida e Cancelar logo abaixo', async () => {
    await render(painel())

    const botoes = screen.getAllByRole('button')
    const confirmar = screen.getByRole('button', { name: 'Excluir prêmio' })
    const cancelar = screen.getByRole('button', { name: 'Cancelar' })
    expect(confirmar).toHaveStyle({ backgroundColor: cores.perigo })
    expect(botoes.indexOf(confirmar)).toBeLessThan(botoes.indexOf(cancelar))
  })

  it('chama aoConfirmar ao tocar o botão de confirmar', async () => {
    const aoConfirmar = jest.fn()
    await render(painel({ aoConfirmar }))

    await fireEvent.press(screen.getByRole('button', { name: 'Excluir prêmio' }))

    expect(aoConfirmar).toHaveBeenCalledTimes(1)
  })

  it('chama aoFechar ao tocar Cancelar', async () => {
    const aoFechar = jest.fn()
    await render(painel({ aoFechar }))

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))

    expect(aoFechar).toHaveBeenCalledTimes(1)
  })

  it('mostra o aviso em destaque quando ele é pedido', async () => {
    await render(painel({ aviso: 'Este serviço tem 2 prêmios de fidelidade, que serão excluídos junto.' }))

    expect(screen.getByRole('summary')).toHaveTextContent(
      'Este serviço tem 2 prêmios de fidelidade, que serão excluídos junto.',
    )
  })

  it('não desenha aviso quando ele não é pedido', async () => {
    await render(painel())

    expect(screen.queryByRole('summary')).not.toBeOnTheScreen()
  })

  it('coloca Cancelar à esquerda e confirmar à direita quando pede botoesEmLinha', async () => {
    await render(
      <PainelConfirmacao
        visivel
        titulo="Excluir serviço"
        descricao="Deseja excluir Corte e barba?"
        detalhes={[]}
        rotuloConfirmar="Excluir"
        varianteConfirmar="perigo"
        botoesEmLinha
        aoConfirmar={jest.fn()}
        aoFechar={jest.fn()}
      />,
    )

    const botoes = screen.getAllByRole('button')
    const cancelar = screen.getByRole('button', { name: 'Cancelar' })
    const excluir = screen.getByRole('button', { name: 'Excluir' })
    expect(botoes.indexOf(cancelar)).toBeLessThan(botoes.indexOf(excluir))
    expect(excluir).toHaveStyle({ backgroundColor: cores.perigo })
  })

  it('não desenha a caixa de detalhes quando a lista vem vazia', async () => {
    await render(
      <PainelConfirmacao
        visivel
        titulo="Excluir serviço"
        descricao="Deseja excluir Corte e barba?"
        detalhes={[]}
        rotuloConfirmar="Excluir"
        varianteConfirmar="perigo"
        aoConfirmar={jest.fn()}
        aoFechar={jest.fn()}
      />,
    )

    expect(screen.queryByText('Nome')).not.toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Excluir serviço' })).toBeOnTheScreen()
  })

  it('permite personalizar o rótulo do botão secundário', async () => {
    const aoFechar = jest.fn()
    await render(
      <PainelConfirmacao
        visivel
        titulo="Cancelar agendamento?"
        descricao="O horário volta a ficar livre."
        detalhes={[]}
        rotuloConfirmar="Cancelar agendamento"
        rotuloCancelar="Manter agendamento"
        varianteConfirmar="perigo"
        aoConfirmar={jest.fn()}
        aoFechar={aoFechar}
      />,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Manter agendamento' }))

    expect(aoFechar).toHaveBeenCalledTimes(1)
  })

  it('desabilita os botões e bloqueia o painel enquanto carrega', async () => {
    const aoConfirmar = jest.fn()
    const aoFechar = jest.fn()
    await render(painel({ carregando: true, aoConfirmar, aoFechar }))

    const confirmar = screen.getByRole('button', { name: 'Excluindo…' })
    expect(confirmar).toBeDisabled()
    expect(confirmar).toBeBusy()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Fechar painel' })).toBeDisabled()

    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))
    expect(aoFechar).not.toHaveBeenCalled()
    expect(aoConfirmar).not.toHaveBeenCalled()
  })
})
