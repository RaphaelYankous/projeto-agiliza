import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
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

  it.each([
    ['atencao', 'icone-atencao'],
    ['informacao', 'icone-informacao'],
  ] as const)('mostra o aviso %s com o ícone e sem o papel de alerta', async (variante, icone) => {
    await render(<Alerta variante={variante}>Cadastre um serviço antes de criar um prêmio.</Alerta>)

    expect(screen.getByRole('summary')).toHaveTextContent('Cadastre um serviço antes de criar um prêmio.')
    expect(screen.getByTestId(icone, { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra o trecho em negrito junto do texto', async () => {
    await render(
      <Alerta variante="atencao">
        <Text>Fidelidade desligada.</Text> Os clientes não veem estes prêmios.
      </Alerta>,
    )

    expect(screen.getByRole('summary')).toHaveTextContent('Fidelidade desligada. Os clientes não veem estes prêmios.')
  })

  it.each(['erro', 'sucesso'] as const)('não desenha ícone no alerta de %s', async (variante) => {
    await render(<Alerta variante={variante}>Mensagem</Alerta>)

    expect(screen.queryByTestId(/^icone-/, { includeHiddenElements: true })).not.toBeOnTheScreen()
  })

  it('troca o ícone padrão da variante pelo ícone escolhido', async () => {
    await render(
      <Alerta variante="atencao" icone="relogio">
        Sem horários cadastrados.
      </Alerta>,
    )

    expect(screen.getByTestId('icone-relogio', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.queryByTestId('icone-atencao', { includeHiddenElements: true })).not.toBeOnTheScreen()
  })
})
