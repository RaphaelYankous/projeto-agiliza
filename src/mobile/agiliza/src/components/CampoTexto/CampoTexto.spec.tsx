import { fireEvent, render, screen } from '@testing-library/react-native'
import { CampoTexto } from './CampoTexto'

describe('CampoTexto', () => {
  it('mostra o rótulo e repassa o texto digitado', async () => {
    const aoDigitar = jest.fn()
    await render(<CampoTexto rotulo="E-mail" value="" onChangeText={aoDigitar} />)

    expect(screen.getByText('E-mail')).toBeOnTheScreen()
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@exemplo.com')

    expect(aoDigitar).toHaveBeenCalledWith('ana@exemplo.com')
  })

  it('mostra a mensagem de erro embaixo do campo', async () => {
    await render(<CampoTexto rotulo="E-mail" erro="Campo obrigatório." />)

    expect(screen.getByText('Campo obrigatório.')).toBeOnTheScreen()
  })

  it('anuncia o campo como desabilitado quando não é editável', async () => {
    await render(<CampoTexto rotulo="CPF" value="529.982.247-25" editable={false} />)

    const campo = screen.getByLabelText('CPF')
    expect(campo).toHaveProp('editable', false)
    expect(campo).toBeDisabled()
  })

  it('deixa o campo comum editável', async () => {
    await render(<CampoTexto rotulo="E-mail" />)

    expect(screen.getByLabelText('E-mail')).toBeEnabled()
  })

  it('não oculta o texto de um campo comum', async () => {
    await render(<CampoTexto rotulo="E-mail" />)

    expect(screen.getByLabelText('E-mail')).not.toHaveProp('secureTextEntry', true)
    expect(screen.queryByRole('button', { name: 'Mostrar senha' })).not.toBeOnTheScreen()
  })

  it('oculta a senha e alterna a visibilidade pelo botão de olho', async () => {
    await render(<CampoTexto rotulo="Senha" senha />)

    const campo = screen.getByLabelText('Senha')
    expect(campo).toHaveProp('secureTextEntry', true)

    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', false)

    await fireEvent.press(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true)
  })

  it('mostra o sufixo dentro do campo', async () => {
    await render(<CampoTexto rotulo="Desconto (%)" sufixo="%" />)

    expect(screen.getByText('%')).toBeOnTheScreen()
  })

  it('configura alinhamento no topo quando é multilinhas', async () => {
    await render(<CampoTexto rotulo="Comentário" multiline />)

    const campo = screen.getByLabelText('Comentário')
    expect(campo).toHaveProp('multiline', true)
    expect(campo).toHaveProp('textAlignVertical', 'top')
  })
})
