import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  AvaliacaoError,
  buscarFotoAvaliacao,
  enviarAvaliacao,
  listarMinhasAvaliacoes,
  type AvaliacaoDoCliente,
} from './avaliacoesService'

const adapterOriginal = api.defaults.adapter

const AVALIACAO: AvaliacaoDoCliente = {
  agendamentoId: 'ag-1',
  nota: 4,
  comentario: 'Muito bom!',
  temFoto: true,
}

describe('avaliacoesService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista as avaliações do cliente autenticado', async () => {
    const adapter = respondendo(200, [AVALIACAO])
    api.defaults.adapter = adapter

    await expect(listarMinhasAvaliacoes()).resolves.toEqual([AVALIACAO])
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/avaliacoes/cliente/minhas')
  })

  it('envia avaliação com nota, comentário sem espaços nas pontas e foto em multipart', async () => {
    const acrescentar = jest.spyOn(FormData.prototype, 'append')
    try {
      const adapter = respondendo(201)
      api.defaults.adapter = adapter

      await expect(
        enviarAvaliacao('ag/1', {
          nota: 4,
          comentario: '  Excelente atendimento!  ',
          foto: { uri: 'file:///foto.jpg' },
        }),
      ).resolves.toBeUndefined()

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('post')
      expect(config.url).toBe('/avaliacoes/agendamento/ag%2F1')
      expect(config.headers['Content-Type']).toBe('multipart/form-data')
      expect(acrescentar).toHaveBeenCalledWith('nota', '4')
      expect(acrescentar).toHaveBeenCalledWith('comentario', 'Excelente atendimento!')
      expect(acrescentar).toHaveBeenCalledWith('foto', {
        uri: 'file:///foto.jpg',
        name: 'foto.jpg',
        type: 'image/jpeg',
      })
    } finally {
      acrescentar.mockRestore()
    }
  })

  it('omite comentário vazio e foto quando não informados', async () => {
    const acrescentar = jest.spyOn(FormData.prototype, 'append')
    try {
      api.defaults.adapter = respondendo(201)

      await enviarAvaliacao('ag-1', { nota: 5, comentario: '   ' })

      expect(acrescentar).toHaveBeenCalledTimes(1)
      expect(acrescentar).toHaveBeenCalledWith('nota', '5')
    } finally {
      acrescentar.mockRestore()
    }
  })

  it('baixa a foto privada da avaliação e converte para data URI', async () => {
    const bytes = new Uint8Array([72, 105]).buffer
    const adapter = jest.fn(async (config) => ({
      data: bytes,
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'image/png; charset=binary' },
      config,
    }))
    api.defaults.adapter = adapter

    await expect(buscarFotoAvaliacao('ag/1')).resolves.toBe('data:image/png;base64,SGk=')
    expect(adapter.mock.calls[0][0].url).toBe('/avaliacoes/agendamento/ag%2F1/foto')
    expect(adapter.mock.calls[0][0].responseType).toBe('arraybuffer')
  })

  it('marca conflito no 409 com a mensagem da API ou padrão', async () => {
    api.defaults.adapter = respondendo(409, { message: 'Este atendimento já foi avaliado.' })
    const erroComMensagem = await enviarAvaliacao('ag-1', { nota: 5, comentario: '' }).catch((e) => e)
    expect(erroComMensagem).toBeInstanceOf(AvaliacaoError)
    expect(erroComMensagem.conflito).toBe(true)
    expect(erroComMensagem.message).toBe('Este atendimento já foi avaliado.')

    api.defaults.adapter = respondendo(409, {})
    const erroPadrao = await enviarAvaliacao('ag-1', { nota: 5, comentario: '' }).catch((e) => e)
    expect(erroPadrao.conflito).toBe(true)
    expect(erroPadrao.message).toBe('Este atendimento já foi avaliado.')
  })

  it('marca erro no campo foto no 413 e em recusa de foto no 400', async () => {
    api.defaults.adapter = respondendo(413)
    const grande = await enviarAvaliacao('ag-1', { nota: 5, comentario: '' }).catch((e) => e)
    expect(grande.campo).toBe('foto')
    expect(grande.message).toBe('A foto deve ter no máximo 2 MB.')

    api.defaults.adapter = respondendo(400, { message: 'A foto deve ser um arquivo JPG, PNG ou WebP válido.' })
    const formato = await enviarAvaliacao('ag-1', { nota: 5, comentario: '' }).catch((e) => e)
    expect(formato.campo).toBe('foto')
    expect(formato.message).toBe('A foto deve ser um arquivo JPG, PNG ou WebP válido.')
  })

  it.each([
    [400, { message: 'Nota inválida.' }, 'Nota inválida.'],
    [400, {}, 'Confira a nota, o comentário e a foto e tente novamente.'],
    [404, {}, 'Atendimento não encontrado.'],
    [403, {}, 'Você não tem permissão para avaliar este atendimento.'],
    [500, {}, 'Não foi possível enviar a avaliação agora. Tente novamente em instantes.'],
  ])('traduz o status %i ao enviar avaliação', async (status, corpo, mensagem) => {
    api.defaults.adapter = respondendo(status, corpo)

    await expect(enviarAvaliacao('ag-1', { nota: 4, comentario: '' })).rejects.toThrow(
      new AvaliacaoError(mensagem),
    )
  })

  it('traduz falha de conexão ao carregar e ao enviar', async () => {
    api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error')))

    await expect(listarMinhasAvaliacoes()).rejects.toThrow(
      new AvaliacaoError('Não foi possível carregar a avaliação. Verifique sua conexão e tente novamente.'),
    )
    await expect(enviarAvaliacao('ag-1', { nota: 4, comentario: '' })).rejects.toThrow(
      new AvaliacaoError('Não foi possível enviar a avaliação. Verifique sua conexão e tente novamente.'),
    )
  })
})
