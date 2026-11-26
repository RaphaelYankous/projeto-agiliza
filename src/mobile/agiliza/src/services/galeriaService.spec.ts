import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  GaleriaError,
  LIMITE_GALERIA,
  enviarFotosGaleria,
  listarFotosGaleria,
  mensagemLimiteGaleria,
  removerFotoGaleria,
  urlFotoGaleria,
} from './galeriaService'

const adapterOriginal = api.defaults.adapter
const SEM_CONEXAO = (config: InternalAxiosRequestConfig) =>
  Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config))

describe('galeriaService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('monta a URL da foto da galeria com a base da API', () => {
    expect(urlFotoGaleria('est-1', 'f1')).toBe(`${api.defaults.baseURL}/estabelecimentos/est-1/fotos/f1`)
  })

  describe('mensagemLimiteGaleria', () => {
    it('informa quantas fotos ainda podem ser adicionadas', () => {
      expect(mensagemLimiteGaleria(8)).toBe(
        `A galeria aceita no máximo ${LIMITE_GALERIA} fotos. Você pode adicionar mais 2.`,
      )
    })

    it('avisa quando a galeria já atingiu o limite', () => {
      expect(mensagemLimiteGaleria(10)).toBe(
        `A galeria já tem ${LIMITE_GALERIA} fotos. Remova uma para adicionar outra.`,
      )
    })
  })

  describe('listarFotosGaleria', () => {
    it('lista as fotos da galeria na rota do estabelecimento', async () => {
      const fotos = [
        { id: 'f1', criadaEm: '2026-11-01T10:00:00.000Z' },
        { id: 'f2', criadaEm: '2026-11-02T10:00:00.000Z' },
      ]
      const adapter = respondendo(200, fotos)
      api.defaults.adapter = adapter

      await expect(listarFotosGaleria('est-1')).resolves.toEqual(fotos)
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/fotos')
    })

    it('repassa erros de rede ou servidor', async () => {
      api.defaults.adapter = respondendo(500)

      await expect(listarFotosGaleria('est-1')).rejects.toThrow()
    })
  })

  describe('enviarFotosGaleria', () => {
    it('envia as fotos no campo "fotos" em multipart/form-data e devolve a lista atualizada', async () => {
      const acrescentar = jest.spyOn(FormData.prototype, 'append')
      const resposta = [
        { id: 'f1', criadaEm: '2026-11-01T10:00:00.000Z' },
        { id: 'f2', criadaEm: '2026-11-02T10:00:00.000Z' },
      ]
      const adapter = respondendo(201, resposta)
      api.defaults.adapter = adapter

      await expect(
        enviarFotosGaleria('est-1', [{ uri: 'file:///a.jpg' }, { uri: 'file:///b.jpg' }]),
      ).resolves.toEqual(resposta)

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('post')
      expect(config.url).toBe('/estabelecimentos/est-1/fotos')
      expect(config.headers['Content-Type']).toBe('multipart/form-data')
      expect(acrescentar).toHaveBeenNthCalledWith(1, 'fotos', {
        uri: 'file:///a.jpg',
        name: 'foto-1.jpg',
        type: 'image/jpeg',
      })
      expect(acrescentar).toHaveBeenNthCalledWith(2, 'fotos', {
        uri: 'file:///b.jpg',
        name: 'foto-2.jpg',
        type: 'image/jpeg',
      })
      acrescentar.mockRestore()
    })

    it.each([
      [413, {}, 'A foto deve ter no máximo 2 MB.'],
      [400, { message: 'A galeria aceita no máximo 10 fotos.' }, 'A galeria aceita no máximo 10 fotos.'],
      [403, {}, 'Você só pode alterar as fotos do seu estabelecimento.'],
      [404, {}, 'A foto não foi encontrada. Atualize a tela.'],
      [500, {}, 'Não foi possível enviar as fotos agora. Tente novamente em instantes.'],
    ])('traduz o status %i para a mensagem esperada', async (status, corpo, mensagem) => {
      api.defaults.adapter = respondendo(status, corpo)

      await expect(enviarFotosGaleria('est-1', [{ uri: 'file:///a.jpg' }])).rejects.toThrow(
        new GaleriaError(mensagem),
      )
    })

    it('informa erro de conexão quando o servidor não responde', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      await expect(enviarFotosGaleria('est-1', [{ uri: 'file:///a.jpg' }])).rejects.toThrow(
        new GaleriaError('Não foi possível enviar as fotos. Verifique sua conexão e tente novamente.'),
      )
    })
  })

  describe('removerFotoGaleria', () => {
    it('remove a foto pela rota do estabelecimento com o id codificado', async () => {
      const adapter = respondendo(204)
      api.defaults.adapter = adapter

      await expect(removerFotoGaleria('est-1', 'foto/1')).resolves.toBeUndefined()
      expect(adapter.mock.calls[0][0].method).toBe('delete')
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/fotos/foto%2F1')
    })

    it.each([
      [404, {}, 'A foto não foi encontrada. Atualize a tela.'],
      [403, {}, 'Você só pode alterar as fotos do seu estabelecimento.'],
      [500, {}, 'Não foi possível remover a foto agora. Tente novamente em instantes.'],
    ])('traduz o status %i ao remover', async (status, corpo, mensagem) => {
      api.defaults.adapter = respondendo(status, corpo)

      await expect(removerFotoGaleria('est-1', 'f1')).rejects.toThrow(new GaleriaError(mensagem))
    })

    it('informa erro de conexão ao remover sem resposta', async () => {
      api.defaults.adapter = jest.fn(SEM_CONEXAO)

      await expect(removerFotoGaleria('est-1', 'f1')).rejects.toThrow(
        new GaleriaError('Não foi possível remover a foto. Verifique sua conexão e tente novamente.'),
      )
    })
  })
})
