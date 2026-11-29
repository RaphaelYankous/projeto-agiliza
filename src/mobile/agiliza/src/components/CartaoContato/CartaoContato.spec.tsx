import { fireEvent, render, screen } from '@testing-library/react-native'
import { CartaoContato } from './CartaoContato'

describe('CartaoContato', () => {
  it('mostra o ícone, o título, o contato e a descrição', async () => {
    await render(
      <CartaoContato
        icone="email"
        titulo="E-mail"
        valor="suporte@email.com"
        descricao="Resposta em até 1 dia útil."
        rotuloAcao="Enviar e-mail"
        aoAcionar={jest.fn()}
      />,
    )

    expect(screen.getByTestId('icone-email', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'E-mail' })).toBeOnTheScreen()
    expect(screen.getByText('suporte@email.com')).toHaveProp('selectable', true)
    expect(screen.getByText('Resposta em até 1 dia útil.')).toBeOnTheScreen()
  })

  it('chama a ação ao tocar no botão', async () => {
    const aoAcionar = jest.fn()
    await render(
      <CartaoContato icone="whatsapp" titulo="WhatsApp" valor="(31) 90000-0000" rotuloAcao="Conversar" aoAcionar={aoAcionar} />,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Conversar' }))

    expect(aoAcionar).toHaveBeenCalledTimes(1)
  })
})
