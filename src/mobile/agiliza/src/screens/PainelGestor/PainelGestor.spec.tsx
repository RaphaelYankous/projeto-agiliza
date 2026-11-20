import { fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Text } from 'react-native'
import { PainelGestor } from './PainelGestor'

async function abrir() {
  return renderRouter(
    {
      'gestor/painel': PainelGestor,
      'gestor/profissionais/index': () => <Text>Lista de profissionais</Text>,
    },
    { initialUrl: '/gestor/painel' },
  )
}

describe('PainelGestor', () => {
  it('mostra a seção Gestão com o atalho Profissionais', async () => {
    await abrir()

    expect(screen.getByRole('header', { name: 'Gestão' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Profissionais' })).toBeOnTheScreen()
  })

  it('abre a lista de profissionais pelo atalho', async () => {
    const rotas = await abrir()

    await fireEvent.press(screen.getByRole('button', { name: 'Profissionais' }))

    expect(await screen.findByText('Lista de profissionais')).toBeOnTheScreen()
    expect(rotas.getPathname()).toBe('/gestor/profissionais')
  })
})
