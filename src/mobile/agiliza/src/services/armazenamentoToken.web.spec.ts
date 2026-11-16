import { lerToken, removerToken, salvarToken } from './armazenamentoToken.web'

function criarLocalStorage(): Storage {
  const itens = new Map<string, string>()
  return {
    get length() {
      return itens.size
    },
    clear: () => itens.clear(),
    getItem: (chave) => itens.get(chave) ?? null,
    key: (indice) => [...itens.keys()][indice] ?? null,
    removeItem: (chave) => {
      itens.delete(chave)
    },
    setItem: (chave, valor) => {
      itens.set(chave, valor)
    },
  }
}

function localStorageBloqueado(): Storage {
  const falhar = () => {
    throw new Error('bloqueado')
  }
  return { length: 0, clear: falhar, getItem: falhar, key: falhar, removeItem: falhar, setItem: falhar }
}

describe('armazenamentoToken no navegador', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'localStorage')
  })

  it('salva, lê e remove o token no localStorage', async () => {
    const armazenamento = criarLocalStorage()
    Object.defineProperty(globalThis, 'localStorage', { value: armazenamento, configurable: true })

    await salvarToken('token-jwt')
    expect(armazenamento.getItem('agiliza.token')).toBe('token-jwt')
    await expect(lerToken()).resolves.toBe('token-jwt')

    await removerToken()
    await expect(lerToken()).resolves.toBeNull()
  })

  it('funciona sem erro quando o localStorage está bloqueado', async () => {
    Object.defineProperty(globalThis, 'localStorage', { value: localStorageBloqueado(), configurable: true })

    await expect(salvarToken('token-jwt')).resolves.toBeUndefined()
    await expect(lerToken()).resolves.toBeNull()
    await expect(removerToken()).resolves.toBeUndefined()
  })
})
