import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Platform } from 'react-native'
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
  })
})
