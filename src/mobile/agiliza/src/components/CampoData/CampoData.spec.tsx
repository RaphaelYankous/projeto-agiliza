import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { dataDeHoje, formatarData, formatarParaISO } from '@/utils/datas'
import { CampoData } from './CampoData'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  ...jest.requireActual('@/testes/DateTimePickerDataFalso'),
}))

const abrirAndroidMock = jest.mocked(DateTimePickerAndroid.open)
const plataformaOriginal = Platform.OS

function usarPlataforma(os: typeof Platform.OS) {
  Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os })
}

function quandoAbrirNoAndroid(acao: 'confirmar' | 'cancelar', data: Date) {
  abrirAndroidMock.mockImplementation(({ onValueChange, onDismiss }) => {
    if (acao === 'cancelar') {
      onDismiss?.()
      return
    }
    onValueChange?.({ nativeEvent: { timestamp: data.getTime(), utcOffset: 0 } }, data)
  })
}

describe('CampoData', () => {
  beforeEach(() => {
    abrirAndroidMock.mockReset()
  })

  afterEach(() => {
    usarPlataforma(plataformaOriginal)
  })

  it('mostra o rótulo e a data, anunciados juntos no botão', async () => {
    await render(<CampoData rotulo="Data" valor="2030-10-21" aoAlterar={jest.fn()} />)

    expect(screen.getByText('Data')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Data, 21/10/2030' })).toHaveTextContent('21/10/2030')
    expect(screen.getByText('Data')).toHaveProp('accessible', false)
    expect(screen.getByText('Data')).toHaveProp('importantForAccessibility', 'no')
  })

  describe('no Android', () => {
    beforeEach(() => usarPlataforma('android'))

    it('abre o calendário do sistema na data atual', async () => {
      await render(<CampoData rotulo="Data" valor="2030-10-21" aoAlterar={jest.fn()} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Data, 21/10/2030' }))

      const opcoes = abrirAndroidMock.mock.calls[0][0]
      expect(opcoes).toMatchObject({ mode: 'date' })
      expect(opcoes.value.getFullYear()).toBe(2030)
      expect(opcoes.value.getMonth()).toBe(9)
      expect(opcoes.value.getDate()).toBe(21)
    })

    it('devolve a data escolhida no formato da API', async () => {
      quandoAbrirNoAndroid('confirmar', new Date(2030, 9, 21))
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Data, 22/11/2026' }))

      expect(aoAlterar).toHaveBeenCalledWith('2030-10-21')
    })

    it('mantém a data quando o calendário é cancelado', async () => {
      quandoAbrirNoAndroid('cancelar', new Date(2030, 9, 21))
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Data, 22/11/2026' }))

      expect(aoAlterar).not.toHaveBeenCalled()
    })

    it('ignora o callback nativo sem data e com Invalid Date', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2030-10-21" aoAlterar={aoAlterar} />)
      await fireEvent.press(screen.getByRole('button', { name: 'Data, 21/10/2030' }))
      const { onValueChange } = abrirAndroidMock.mock.calls[0][0]
      const evento = { nativeEvent: { timestamp: 0, utcOffset: 0 } }
      expect(() => onValueChange?.(evento, undefined as unknown as Date)).not.toThrow()
      expect(() => onValueChange?.(evento, new Date('inválida'))).not.toThrow()
      expect(aoAlterar).not.toHaveBeenCalled()
    })

    it.each(['', 'inválida', '2030-02-30', '2030-13-01', '2030-00-01', '2030-1-1'])(
      'abre com hoje quando o valor é inválido: "%s"', async (valor) => {
        await render(<CampoData rotulo="Data" valor={valor} aoAlterar={jest.fn()} />)
        await fireEvent.press(screen.getByRole('button', { name: `Data, ${formatarData(dataDeHoje())}` }))
        const data = abrirAndroidMock.mock.calls[0][0].value
        expect(Number.isNaN(data.getTime())).toBe(false)
        expect(formatarParaISO(data)).toBe(dataDeHoje())
      },
    )

    it('aceita um dia válido de ano bissexto sem usar o fallback', async () => {
      await render(<CampoData rotulo="Data" valor="2028-02-29" aoAlterar={jest.fn()} />)
      await fireEvent.press(screen.getByRole('button', { name: 'Data, 29/02/2028' }))
      expect(formatarParaISO(abrirAndroidMock.mock.calls[0][0].value)).toBe('2028-02-29')
    })

    it('não abre o calendário quando desabilitado', async () => {
      await render(<CampoData rotulo="Data" valor="2030-10-21" aoAlterar={jest.fn()} desabilitado />)
      const botao = screen.getByRole('button', { name: 'Data, 21/10/2030' })
      expect(botao).toBeDisabled()
      await fireEvent.press(botao)
      expect(abrirAndroidMock).not.toHaveBeenCalled()
    })
  })

  describe('no iOS', () => {
    beforeEach(() => usarPlataforma('ios'))

    it('abre o painel com a roda na data atual e aplica a data ao confirmar', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Data, 22/11/2026' }))
      expect(screen.getByText('Roda 2026-11-22')).toBeOnTheScreen()
      await fireEvent.press(screen.getByTestId('seletor-Data'))
      await fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }))

      expect(aoAlterar).toHaveBeenCalledWith('2030-10-21')
      expect(screen.queryByTestId('seletor-Data')).not.toBeOnTheScreen()
      expect(abrirAndroidMock).not.toHaveBeenCalled()
    })

    it('mantém a data quando o painel fecha sem confirmar', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Data, 22/11/2026' }))
      await fireEvent.press(screen.getByTestId('seletor-Data'))
      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))

      expect(aoAlterar).not.toHaveBeenCalled()
      expect(screen.queryByTestId('seletor-Data')).not.toBeOnTheScreen()
    })

    it('ignora evento sem data e mantém a seleção ao confirmar', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)
      await fireEvent.press(screen.getByRole('button', { name: 'Data, 22/11/2026' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Cancelar seleção de data' }))
      expect(screen.getByText('Roda 2026-11-22')).toBeOnTheScreen()
      await fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }))
      expect(aoAlterar).toHaveBeenCalledWith('2026-11-22')
    })

    it('não abre o painel quando desabilitado', async () => {
      await render(<CampoData rotulo="Data" valor="2030-10-21" aoAlterar={jest.fn()} desabilitado />)
      await fireEvent.press(screen.getByRole('button', { name: 'Data, 21/10/2030' }))
      expect(screen.queryByTestId('seletor-Data')).not.toBeOnTheScreen()
    })
  })
})
