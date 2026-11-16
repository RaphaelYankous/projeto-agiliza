import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store'
import { lerToken, removerToken, salvarToken } from './armazenamentoToken'

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}))

const getItemMock = jest.mocked(getItemAsync)
const setItemMock = jest.mocked(setItemAsync)
const deleteItemMock = jest.mocked(deleteItemAsync)

describe('armazenamentoToken no celular', () => {
  beforeEach(() => {
    jest.resetAllMocks()
  })

  it('salva, lê e remove o token no armazenamento seguro', async () => {
    getItemMock.mockResolvedValue('token-jwt')

    await salvarToken('token-jwt')
    expect(setItemMock).toHaveBeenCalledWith('agiliza.token', 'token-jwt')

    await expect(lerToken()).resolves.toBe('token-jwt')
    expect(getItemMock).toHaveBeenCalledWith('agiliza.token')

    await removerToken()
    expect(deleteItemMock).toHaveBeenCalledWith('agiliza.token')
  })

  it('devolve null quando a leitura falha', async () => {
    getItemMock.mockRejectedValue(new Error('falhou'))

    await expect(lerToken()).resolves.toBeNull()
  })

  it('ignora a falha ao remover', async () => {
    deleteItemMock.mockRejectedValue(new Error('falhou'))

    await expect(removerToken()).resolves.toBeUndefined()
  })

  it('repassa a falha ao salvar', async () => {
    setItemMock.mockRejectedValue(new Error('falhou'))

    await expect(salvarToken('token-jwt')).rejects.toThrow('falhou')
  })
})
