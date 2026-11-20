import { act, renderHook } from '@testing-library/react-native'
import type { LayoutChangeEvent } from 'react-native'
import { useRolagemAteErro } from './useRolagemAteErro'

type Campo = 'nome' | 'sobrenome' | 'email' | 'servicos'

const ORDEM: Campo[] = ['nome', 'sobrenome', 'email', 'servicos']

function layout(y: number) {
  return { nativeEvent: { layout: { x: 0, y, width: 300, height: 70 } } } as LayoutChangeEvent
}

async function montar() {
  const rolagemRef = { current: { scrollTo: jest.fn() } }
  const { result } = await renderHook(() => useRolagemAteErro<Campo>(rolagemRef))
  await act(async () => {
    result.current.registrar('nome', 'sobrenome')(layout(120))
    result.current.registrar('email')(layout(210))
    result.current.registrar('servicos')(layout(480))
  })
  return { scrollTo: rolagemRef.current.scrollTo, ...result.current }
}

describe('useRolagemAteErro', () => {
  it('rola até o primeiro campo com erro na ordem dada', async () => {
    const { scrollTo, rolarAte } = await montar()

    rolarAte({ servicos: 'Selecione ao menos um serviço.', email: 'Informe um e-mail válido.' }, ORDEM)

    expect(scrollTo).toHaveBeenCalledWith({ y: 210 })
  })

  it('usa a mesma posição para os campos registrados juntos', async () => {
    const { scrollTo, rolarAte } = await montar()

    rolarAte({ sobrenome: 'Campo obrigatório.' }, ORDEM)

    expect(scrollTo).toHaveBeenCalledWith({ y: 120 })
  })

  it('ignora os campos sem mensagem', async () => {
    const { scrollTo, rolarAte } = await montar()

    rolarAte({ nome: undefined, servicos: 'Selecione ao menos um serviço.' }, ORDEM)

    expect(scrollTo).toHaveBeenCalledWith({ y: 480 })
  })

  it('não rola sem erro', async () => {
    const { scrollTo, rolarAte } = await montar()

    rolarAte({}, ORDEM)

    expect(scrollTo).not.toHaveBeenCalled()
  })
})
