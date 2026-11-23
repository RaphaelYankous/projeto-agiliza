import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import { PERFIL_PROFISSIONAL, AVALIACOES_PROFISSIONAL } from '@/testes/perfilProfissional'
import {
  atualizarFoto, atualizarNome, buscarMeuFuncionamento, consultarAvaliacoes, consultarPerfil,
  mensagemDeErroDoPerfil, removerFoto,
} from './perfilProfissionalService'

const adapterOriginal = api.defaults.adapter
const PERFIL = {
  nome: 'Carla',
  sobrenome: 'Mendes',
  estabelecimento: 'Barbearia Silva',
  horarioAbertura: '08:00:00',
  horarioFechamento: '19:00:00',
}

describe('perfilProfissionalService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('devolve o funcionamento do estabelecimento pelo perfil do profissional', async () => {
    const adapter = respondendo(200, PERFIL)
    api.defaults.adapter = adapter

    await expect(buscarMeuFuncionamento()).resolves.toEqual({
      horarioAbertura: '08:00:00',
      horarioFechamento: '19:00:00',
    })
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/meu-perfil-profissional')
  })

  it.each([
    ['sem abertura', { ...PERFIL, horarioAbertura: null }],
    ['sem fechamento', { ...PERFIL, horarioFechamento: null }],
  ])('não devolve funcionamento %s', async (_caso, perfil) => {
    api.defaults.adapter = respondendo(200, perfil)

    await expect(buscarMeuFuncionamento()).resolves.toBeUndefined()
  })

  it('propaga a falha da API', async () => {
    api.defaults.adapter = respondendo(500, { message: 'Internal server error' })

    await expect(buscarMeuFuncionamento()).rejects.toThrow()
  })

  it('consulta todos os dados do perfil autenticado', async () => {
    const adapter = respondendo(200, PERFIL_PROFISSIONAL)
    api.defaults.adapter = adapter
    await expect(consultarPerfil()).resolves.toEqual(PERFIL_PROFISSIONAL)
    expect(adapter.mock.calls[0][0].url).toBe('/meu-perfil-profissional')
  })

  it('consulta as avaliações recebidas', async () => {
    const adapter = respondendo(200, AVALIACOES_PROFISSIONAL)
    api.defaults.adapter = adapter
    await expect(consultarAvaliacoes()).resolves.toEqual(AVALIACOES_PROFISSIONAL)
    expect(adapter.mock.calls[0][0].url).toBe('/meu-perfil-profissional/avaliacoes')
  })

  it('atualiza apenas nome e sobrenome sem espaços nas pontas', async () => {
    const retorno = { nome: 'Carla', sobrenome: 'Silva' }
    const adapter = respondendo(200, retorno)
    api.defaults.adapter = adapter
    await expect(atualizarNome(' Carla ', ' Silva ')).resolves.toEqual(retorno)
    const config = adapter.mock.calls[0][0]
    expect(config.method).toBe('patch')
    expect(config.url).toBe('/meu-perfil-profissional')
    expect(JSON.parse(config.data)).toEqual(retorno)
  })

  it('envia a foto em multipart pelo mesmo conversor usado nos cadastros', async () => {
    const acrescentar = jest.spyOn(FormData.prototype, 'append')
    try {
      const adapter = respondendo(200, { foto: 'data:image/jpeg;base64,imagem' })
      api.defaults.adapter = adapter
      await expect(atualizarFoto({ uri: 'file:///foto.jpg' })).resolves.toEqual({ foto: 'data:image/jpeg;base64,imagem' })
      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('patch')
      expect(config.url).toBe('/meu-perfil-profissional/foto')
      expect(config.headers['Content-Type']).toBe('multipart/form-data')
      expect(acrescentar).toHaveBeenCalledWith('foto', { uri: 'file:///foto.jpg', name: 'foto.jpg', type: 'image/jpeg' })
    } finally {
      acrescentar.mockRestore()
    }
  })

  it('remove a foto do próprio perfil', async () => {
    const adapter = respondendo(200, { foto: null })
    api.defaults.adapter = adapter
    await expect(removerFoto()).resolves.toEqual({ foto: null })
    expect(adapter.mock.calls[0][0].method).toBe('delete')
    expect(adapter.mock.calls[0][0].url).toBe('/meu-perfil-profissional/foto')
  })

  it('orienta o profissional sem vínculo e não expõe mensagens internas', async () => {
    api.defaults.adapter = respondendo(404)
    const erro = await consultarPerfil().catch((falha: unknown) => falha)
    expect(mensagemDeErroDoPerfil(erro)).toContain('Peça ao gestor para concluir seu cadastro.')
    expect(mensagemDeErroDoPerfil(new Error('interno'))).toBe(
      'Não foi possível carregar seu perfil profissional. Tente novamente em instantes.',
    )
  })

  it('distingue erro de conexão quando não há resposta do servidor', () => {
    expect(mensagemDeErroDoPerfil(new AxiosError('Network Error'))).toBe(
      'Não foi possível conectar ao servidor. Tente novamente em instantes.',
    )
  })

  it.each([
    [403, 'Sua conta não tem permissão para acessar o perfil profissional.'],
    [500, 'Não foi possível carregar seu perfil profissional. Tente novamente em instantes.'],
    [400, 'Não foi possível carregar seu perfil profissional. Tente novamente em instantes.'],
  ])('traduz o status %i sem expor mensagens internas', async (status, mensagem) => {
    api.defaults.adapter = respondendo(status, { message: 'Detalhes internos do servidor' })
    const erro = await consultarPerfil().catch((falha: unknown) => falha)
    expect(mensagemDeErroDoPerfil(erro)).toBe(mensagem)
  })

  it.each([
    ['avaliações', () => consultarAvaliacoes()],
    ['nome', () => atualizarNome('Carla', 'Mendes')],
    ['foto', () => atualizarFoto({ uri: 'file:///foto.jpg' })],
    ['remoção da foto', () => removerFoto()],
  ])('propaga a falha de %s para a tela', async (_acao, executar) => {
    api.defaults.adapter = respondendo(500)
    await expect(executar()).rejects.toThrow()
  })
})
