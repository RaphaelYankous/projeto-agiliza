import { render, screen } from '@testing-library/react-native'
import { Alerta } from './Alerta'

describe('Alerta', () => {
  it('mostra a mensagem de erro com o papel de alerta', async () => {
    await render(<Alerta variante="erro">E-mail ou senha inválidos.</Alerta>)

    expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
  })

  it('mostra a mensagem de sucesso sem o papel de alerta', async () => {
    await render(<Alerta variante="sucesso">Conta criada com sucesso!</Alerta>)

    expect(screen.getByText('Conta criada com sucesso!')).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })
})
