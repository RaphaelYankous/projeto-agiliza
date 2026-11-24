import { fireEvent, render, screen } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { SeletorEstrelas } from './SeletorEstrelas'

describe('SeletorEstrelas', () => {
  it('mostra 5 estrelas no grupo e marca apenas a nota escolhida', async () => {
    await render(<SeletorEstrelas rotulo="Como foi seu atendimento?" valor={4} />)

    expect(screen.getByLabelText('Como foi seu atendimento?')).toHaveProp('accessibilityRole', 'radiogroup')
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByRole('radio', { name: '1 estrela' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: '4 estrelas' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '5 estrelas' })).not.toBeChecked()

    const icones = screen.getAllByTestId('icone-estrela', { includeHiddenElements: true })
    expect(icones).toHaveLength(5)
    icones.slice(0, 4).forEach((icone) => expect(icone).toHaveProp('fill', cores.ouro))
    expect(icones[4]).toHaveProp('fill', cores.borda)
  })

  it('chama aoMudar com a estrela tocada', async () => {
    const aoMudar = jest.fn()
    await render(<SeletorEstrelas rotulo="Como foi seu atendimento?" valor={0} aoMudar={aoMudar} />)

    await fireEvent.press(screen.getByRole('radio', { name: '3 estrelas' }))

    expect(aoMudar).toHaveBeenCalledWith(3)
  })

  it('não muda a nota quando está desabilitado', async () => {
    const aoMudar = jest.fn()
    await render(<SeletorEstrelas rotulo="Como foi seu atendimento?" valor={2} desabilitado aoMudar={aoMudar} />)

    const estrela = screen.getByRole('radio', { name: '5 estrelas' })
    expect(estrela).toBeDisabled()
    await fireEvent.press(estrela)

    expect(aoMudar).not.toHaveBeenCalled()
  })

  it('mostra a mensagem de erro como alerta', async () => {
    await render(<SeletorEstrelas rotulo="Como foi seu atendimento?" valor={0} erro="Escolha uma nota de 1 a 5." />)

    expect(screen.getByRole('alert')).toHaveTextContent('Escolha uma nota de 1 a 5.')
  })

  it('mostra a nota como imagem somente leitura sem botões', async () => {
    await render(<SeletorEstrelas rotulo="Sua nota" valor={5} somenteLeitura />)

    expect(screen.getByRole('image', { name: 'Sua nota: 5 de 5 estrelas' })).toBeOnTheScreen()
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
  })
})
