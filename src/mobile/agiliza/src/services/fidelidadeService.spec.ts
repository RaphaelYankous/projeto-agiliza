import { respondendo } from '@/testes/api'
import { api } from './api'
import { AxiosError } from 'axios'
import {
  ResgateError,
  listarMeusPontos,
  listarPremiosDoEstabelecimento,
  resgatarPremio,
  type ComprovanteResgate,
  type PontosNoEstabelecimento,
} from './fidelidadeService'
import type { Premio } from './premiosService'

const PREMIOS: Premio[] = [
  { id: 'p-1', desconto: 30, pontosNecessarios: 150, servico: { id: 'srv-1', nome: 'Corte Clássico' } },
]

const COMPROVANTE: ComprovanteResgate = {
  estabelecimento: { id: 'est-1', nome: 'Barbearia Agiliza' },
  servico: { id: 'srv-1', nome: 'Corte Clássico' },
  desconto: 30,
  pontosGastos: 150,
  dataHora: '2026-11-15T17:32:00.000Z',
  saldoRestante: 170,
}

const adapterOriginal = api.defaults.adapter

const PONTOS: PontosNoEstabelecimento[] = [
  { id: 'est-1', nome: 'Barbearia Agiliza', foto: null, fidelidade: true, pontos: 320 },
  { id: 'est-2', nome: 'Salão Aurora', foto: 'data:image/png;base64,AAA', fidelidade: false, pontos: 0 },
]

describe('fidelidadeService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it('lista os pontos do cliente em cada estabelecimento', async () => {
    const adapter = respondendo(200, PONTOS)
    api.defaults.adapter = adapter

    await expect(listarMeusPontos()).resolves.toEqual(PONTOS)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/fidelidade/meus-pontos')
  })

  it('repassa o erro da consulta', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(listarMeusPontos()).rejects.toThrow()
  })

  it('lista os prêmios do estabelecimento', async () => {
    const adapter = respondendo(200, PREMIOS)
    api.defaults.adapter = adapter

    await expect(listarPremiosDoEstabelecimento('est 1')).resolves.toEqual(PREMIOS)
    expect(adapter.mock.calls[0][0].method).toBe('get')
    expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est%201/premios')
  })

  it('devolve null quando o estabelecimento está com a fidelidade desligada', async () => {
    api.defaults.adapter = respondendo(404, { message: 'Este estabelecimento não participa do programa de fidelidade.' })

    await expect(listarPremiosDoEstabelecimento('est-1')).resolves.toBeNull()
  })

  it('repassa os outros erros da consulta de prêmios', async () => {
    api.defaults.adapter = respondendo(500)

    await expect(listarPremiosDoEstabelecimento('est-1')).rejects.toThrow()
  })

  it('resgata o prêmio e devolve o comprovante', async () => {
    const adapter = respondendo(201, COMPROVANTE)
    api.defaults.adapter = adapter

    await expect(resgatarPremio('p 1')).resolves.toEqual(COMPROVANTE)
    expect(adapter.mock.calls[0][0].method).toBe('post')
    expect(adapter.mock.calls[0][0].url).toBe('/fidelidade/premios/p%201/resgatar')
  })

  async function erroDoResgate(): Promise<ResgateError> {
    const erro = await resgatarPremio('p-1').catch((falha: unknown) => falha)
    expect(erro).toBeInstanceOf(ResgateError)
    return erro as ResgateError
  }

  it('repassa a mensagem do 409 e pede para recarregar', async () => {
    api.defaults.adapter = respondendo(409, { message: 'Saldo de pontos insuficiente para resgatar este prêmio.' })

    const erro = await erroDoResgate()

    expect(erro.message).toBe('Saldo de pontos insuficiente para resgatar este prêmio.')
    expect(erro.recarregar).toBe(true)
  })

  it('avisa que o prêmio não existe mais no 404 e pede para recarregar', async () => {
    api.defaults.adapter = respondendo(404, { message: 'Prêmio não encontrado.' })

    const erro = await erroDoResgate()

    expect(erro.message).toBe('Prêmio não encontrado.')
    expect(erro.recarregar).toBe(true)
  })

  it('pede para conferir a conexão quando não há resposta, sem recarregar', async () => {
    api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK)))

    const erro = await erroDoResgate()

    expect(erro.message).toBe('Não foi possível resgatar o prêmio. Verifique sua conexão e tente novamente.')
    expect(erro.recarregar).toBe(false)
  })

  it('pede para tentar de novo nos outros erros, sem recarregar', async () => {
    api.defaults.adapter = respondendo(500)

    const erro = await erroDoResgate()

    expect(erro.message).toBe('Não foi possível resgatar o prêmio agora. Tente novamente em instantes.')
    expect(erro.recarregar).toBe(false)
  })
})
