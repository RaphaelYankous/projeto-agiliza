import { api } from './api'
import { consultarFotoPerfil, consultarPerfilGestor } from './perfilGestorService'

describe('perfilGestorService', () => {
  it('consulta os dados do gestor', async () => {
    const adapter = jest.spyOn(api, 'get').mockResolvedValueOnce({
      data: { nome: 'Ana', sobrenome: 'Silva', email: 'ana@exemplo.com' },
    } as never)

    await expect(consultarPerfilGestor()).resolves.toEqual({
      nome: 'Ana',
      sobrenome: 'Silva',
      email: 'ana@exemplo.com',
    })
    expect(adapter).toHaveBeenCalledWith('/gestores/perfil')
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
