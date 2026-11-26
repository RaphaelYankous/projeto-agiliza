import { fireEvent, render, screen } from '@testing-library/react-native'
import { api } from '@/services/api'
import { GaleriaFotos } from './GaleriaFotos'

const FOTOS = [
  { id: 'f1', criadaEm: '2026-11-01T10:00:00.000Z' },
  { id: 'f2', criadaEm: '2026-11-02T10:00:00.000Z' },
]

describe('GaleriaFotos', () => {
  it('renderiza as fotos na ordem com rótulo acessível e URL correta', async () => {
    await render(<GaleriaFotos estabelecimentoId="est-1" fotos={FOTOS} />)

    const foto1 = screen.getByRole('image', { name: 'Foto 1 de 2' })
    const foto2 = screen.getByRole('image', { name: 'Foto 2 de 2' })
    expect(foto1).toHaveProp('source', [{ uri: `${api.defaults.baseURL}/estabelecimentos/est-1/fotos/f1` }])
    expect(foto2).toHaveProp('source', [{ uri: `${api.defaults.baseURL}/estabelecimentos/est-1/fotos/f2` }])
    expect(screen.queryByRole('button', { name: /Remover foto/ })).not.toBeOnTheScreen()
  })

  it('mostra o botão de remover em cada foto e informa a foto e a posição ao tocar', async () => {
    const aoRemover = jest.fn()
    await render(<GaleriaFotos estabelecimentoId="est-1" fotos={FOTOS} aoRemover={aoRemover} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Remover foto 2' }))

    expect(aoRemover).toHaveBeenCalledWith(FOTOS[1], 2)
  })

  it('desabilita os botões de remover quando desabilitado', async () => {
    const aoRemover = jest.fn()
    await render(<GaleriaFotos estabelecimentoId="est-1" fotos={FOTOS} desabilitado aoRemover={aoRemover} />)

    const botao = screen.getByRole('button', { name: 'Remover foto 1' })
    expect(botao).toBeDisabled()
    await fireEvent.press(botao)
    expect(aoRemover).not.toHaveBeenCalled()
  })
})
