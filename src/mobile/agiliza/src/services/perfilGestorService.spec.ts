import { api } from './api'
import { atualizarPerfilGestor, consultarFotoPerfil, consultarPerfilGestor } from './perfilGestorService'

describe('perfilGestorService', () => {
  it('consulta os dados do gestor', async () => {
    const adapter = jest.spyOn(api, 'get').mockResolvedValueOnce({
      data: { id: 'gestor-1', nome: 'Ana', sobrenome: 'Silva', email: 'ana@exemplo.com', cpf: '123', telefone: '31' },
    } as never)

    await expect(consultarPerfilGestor()).resolves.toEqual({
      id: 'gestor-1',
      nome: 'Ana',
      sobrenome: 'Silva',
      email: 'ana@exemplo.com',
      cpf: '123',
      telefone: '31',
    })
    expect(adapter).toHaveBeenCalledWith('/gestores/perfil')
    adapter.mockRestore()
  })

  it('atualiza os dados do gestor sem máscaras', async () => {
    const adapter = jest.spyOn(api, 'patch').mockResolvedValueOnce({
      data: {
        usuario: {
          nome: 'Ana',
          sobrenome: 'Silva',
          email: 'ana@exemplo.com',
          cpf: '12345678900',
          telefone: '31999999999',
        },
      },
    } as never)

    await expect(atualizarPerfilGestor('gestor-1', {
      nome: ' Ana ',
      sobrenome: ' Silva ',
      email: ' ana@exemplo.com ',
      cpf: '123.456.789-00',
      telefone: '(31) 99999-9999',
    })).resolves.toMatchObject({ id: 'gestor-1', nome: 'Ana' })

    expect(adapter).toHaveBeenCalledWith('/gestores/gestor-1', {
      nome: 'Ana',
      sobrenome: 'Silva',
      email: 'ana@exemplo.com',
      cpf: '12345678900',
      telefone: '31999999999',
    })
    adapter.mockRestore()
  })

  it('consulta a foto do usuário autenticado', async () => {
    const adapter = jest.spyOn(api, 'get').mockResolvedValueOnce({
      data: { foto: 'data:image/png;base64,foto' },
    } as never)

    await expect(consultarFotoPerfil()).resolves.toBe('data:image/png;base64,foto')
    expect(adapter).toHaveBeenCalledWith('/usuarios/me/foto')
    adapter.mockRestore()
  })
})
