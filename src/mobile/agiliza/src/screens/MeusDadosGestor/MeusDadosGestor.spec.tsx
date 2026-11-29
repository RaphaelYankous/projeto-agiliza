import { render, screen } from '@testing-library/react-native'
import { consultarPerfilGestor } from '@/services/perfilGestorService'
import { MeusDadosGestor } from './MeusDadosGestor'

jest.mock('@/services/perfilGestorService', () => ({
  consultarPerfilGestor: jest.fn(),
}))

describe('MeusDadosGestor', () => {
  it('mostra os dados do gestor', async () => {
    jest.mocked(consultarPerfilGestor).mockResolvedValue({
      id: 'gestor-1',
      nome: 'Ana',
      sobrenome: 'Silva',
      email: 'ana@exemplo.com',
      cpf: '123.456.789-00',
      telefone: '(31) 99999-9999',
    })

    await render(<MeusDadosGestor />)

    expect(await screen.findByDisplayValue('Ana')).toBeOnTheScreen()
    expect(screen.getByDisplayValue('Silva')).toBeOnTheScreen()
    expect(screen.getByDisplayValue('ana@exemplo.com')).toBeOnTheScreen()
    expect(screen.getByDisplayValue('123.456.789-00')).toHaveProp('editable', false)
    expect(screen.getByDisplayValue('(31) 99999-9999')).toBeOnTheScreen()
  })
})
