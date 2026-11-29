import { fireEvent, render, screen } from '@testing-library/react-native'
import { api } from '@/services/api'
import { cores } from '@/styles/tema'
import { FotoEstabelecimento } from './FotoEstabelecimento'

const ATUALIZADA_EM = '2026-11-20T10:00:00.000Z'
const URL_FOTO = `${api.defaults.baseURL}/estabelecimentos/est-1/foto?v=${new Date(ATUALIZADA_EM).getTime()}`

describe('FotoEstabelecimento', () => {
  it('mostra a foto do estabelecimento com o rótulo padrão', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} />)

    expect(screen.getByRole('image', { name: 'Foto de Salão Bela' })).toHaveProp('source', [{ uri: URL_FOTO }])
  })

  it('usa o rótulo informado', async () => {
    await render(
      <FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} rotulo="Foto 1 de 3" />,
    )

    expect(screen.getByRole('image', { name: 'Foto 1 de 3' })).toBeOnTheScreen()
  })

  it('mostra o fundo claro por trás da foto enquanto ela carrega', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} tamanho={48} />)

    expect(screen.getByTestId('foto-estabelecimento')).toHaveStyle({
      width: 48,
      height: 48,
      backgroundColor: cores.coralClaro,
    })
    expect(screen.queryByTestId('icone-loja', { includeHiddenElements: true })).not.toBeOnTheScreen()
  })

  it('mostra o ícone de loja quando o estabelecimento não tem foto', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={null} />)

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('mostra o ícone de loja quando a foto falha ao carregar', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} />)

    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByTestId('icone-loja', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('tenta de novo quando a foto é atualizada depois de uma falha', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} />)
    await fireEvent(screen.getByRole('image'), 'error', { nativeEvent: { error: 'falhou' } })

    await screen.rerender(
      <FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm="2026-11-21T10:00:00.000Z" />,
    )

    expect(screen.getByRole('image', { name: 'Foto de Salão Bela' })).toBeOnTheScreen()
  })

  it('esconde a foto do leitor de tela quando é decorativa', async () => {
    await render(<FotoEstabelecimento id="est-1" nome="Salão Bela" fotoAtualizadaEm={ATUALIZADA_EM} decorativa />)

    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
    expect(screen.getByRole('image', { includeHiddenElements: true })).toBeOnTheScreen()
  })
})
