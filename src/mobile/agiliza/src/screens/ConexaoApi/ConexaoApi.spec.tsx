import { fireEvent, render, screen } from '@testing-library/react-native'
import { verificarConexao } from '@/services/conexaoService'
import { ConexaoApi } from './ConexaoApi'

jest.mock('@/services/conexaoService', () => ({
  enderecoApi: 'http://192.168.0.10:3000/api',
  verificarConexao: jest.fn(),
}))

const verificarConexaoMock = jest.mocked(verificarConexao)

describe('ConexaoApi', () => {
  beforeEach(() => {
    verificarConexaoMock.mockReset()
  })

  it('mostra o endereço da API', async () => {
    verificarConexaoMock.mockResolvedValue('conectado')

    await render(<ConexaoApi />)

    expect(screen.getByText('http://192.168.0.10:3000/api')).toBeOnTheScreen()
  })

  it('mostra que está verificando enquanto espera a resposta', async () => {
    verificarConexaoMock.mockReturnValue(new Promise(() => {}))

    await render(<ConexaoApi />)

    expect(screen.getByText('Verificando conexão…')).toBeOnTheScreen()
  })

  it('mostra que o servidor está conectado', async () => {
    verificarConexaoMock.mockResolvedValue('conectado')

    await render(<ConexaoApi />)

    expect(await screen.findByText('Servidor conectado')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeOnTheScreen()
  })

  it('pede para conferir o endereço quando a rota não é encontrada', async () => {
    verificarConexaoMock.mockResolvedValue('endereco-incorreto')

    await render(<ConexaoApi />)

    expect(await screen.findByText(/Confira o endereço no \.env/)).toBeOnTheScreen()
  })

  it('mostra a falha e o botão para tentar de novo quando não há conexão', async () => {
    verificarConexaoMock.mockResolvedValue('sem-conexao')

    await render(<ConexaoApi />)

    expect(await screen.findByText('Não foi possível conectar ao servidor.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeOnTheScreen()
  })

  it('verifica de novo ao tocar em "Tentar novamente"', async () => {
    verificarConexaoMock.mockResolvedValueOnce('sem-conexao').mockResolvedValueOnce('conectado')

    await render(<ConexaoApi />)
    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Servidor conectado')).toBeOnTheScreen()
    expect(verificarConexaoMock).toHaveBeenCalledTimes(2)
  })
})
