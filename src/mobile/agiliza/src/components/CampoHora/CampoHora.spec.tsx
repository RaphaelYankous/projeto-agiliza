import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { CampoHora } from './CampoHora'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  ...jest.requireActual('@/testes/DateTimePickerFalso'),
}))

const abrirAndroidMock = jest.mocked(DateTimePickerAndroid.open)
const plataformaOriginal = Platform.OS

function usarPlataforma(os: typeof Platform.OS) {
  Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os })
}

function quandoAbrirNoAndroid(acao: 'confirmar' | 'cancelar', horas: number, minutos: number) {
  abrirAndroidMock.mockImplementation(({ value, onValueChange, onDismiss }) => {
    if (acao === 'cancelar') {
      onDismiss?.()
      return
    }
    const data = new Date(value)
    data.setHours(horas, minutos)
    onValueChange?.({ nativeEvent: { timestamp: data.getTime(), utcOffset: 0 } }, data)
  })
}

describe('CampoHora', () => {
  beforeEach(() => {
    abrirAndroidMock.mockReset()
  })

  afterEach(() => {
    usarPlataforma(plataformaOriginal)
  })

  it('mostra o rótulo e o valor, anunciados juntos no botão', async () => {
    await render(<CampoHora rotulo="Início" valor="08:00" aoAlterar={jest.fn()} />)

    expect(screen.getByText('Início')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Início, 08:00' })).toHaveTextContent('08:00')
  })

  describe('no Android', () => {
    beforeEach(() => usarPlataforma('android'))

    it('abre o relógio do sistema em 24 horas com o valor atual', async () => {
      await render(<CampoHora rotulo="Início" valor="08:30" aoAlterar={jest.fn()} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Início, 08:30' }))

      const opcoes = abrirAndroidMock.mock.calls[0][0]
      expect(opcoes).toMatchObject({ mode: 'time', is24Hour: true })
      expect(opcoes.value.getHours()).toBe(8)
      expect(opcoes.value.getMinutes()).toBe(30)
    })

    it('devolve a hora escolhida com qualquer minuto', async () => {
      quandoAbrirNoAndroid('confirmar', 13, 7)
      const aoAlterar = jest.fn()
      await render(<CampoHora rotulo="Início" valor="08:00" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Início, 08:00' }))

      expect(aoAlterar).toHaveBeenCalledWith('13:07')
    })

    it('mantém o valor quando o relógio é cancelado', async () => {
      quandoAbrirNoAndroid('cancelar', 13, 7)
      const aoAlterar = jest.fn()
      await render(<CampoHora rotulo="Início" valor="08:00" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Início, 08:00' }))

      expect(aoAlterar).not.toHaveBeenCalled()
    })
  })

  describe('no iOS', () => {
    beforeEach(() => usarPlataforma('ios'))

    it('abre o painel com a roda no valor atual e aplica a hora ao confirmar', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoHora rotulo="Fim" valor="20:00" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Fim, 20:00' }))
      expect(screen.getByText('Roda 20:0')).toBeOnTheScreen()
      await fireEvent.press(screen.getByTestId('seletor-Fim'))
      await fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }))

      expect(aoAlterar).toHaveBeenCalledWith('13:07')
      expect(screen.queryByTestId('seletor-Fim')).not.toBeOnTheScreen()
      expect(abrirAndroidMock).not.toHaveBeenCalled()
    })

    it('mantém o valor quando o painel fecha sem confirmar', async () => {
      const aoAlterar = jest.fn()
      await render(<CampoHora rotulo="Fim" valor="20:00" aoAlterar={aoAlterar} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Fim, 20:00' }))
      await fireEvent.press(screen.getByTestId('seletor-Fim'))
      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))

      expect(aoAlterar).not.toHaveBeenCalled()
      expect(screen.queryByTestId('seletor-Fim')).not.toBeOnTheScreen()
    })

    it('reabre a roda no valor atual depois de fechar sem confirmar', async () => {
      await render(<CampoHora rotulo="Fim" valor="20:00" aoAlterar={jest.fn()} />)

      await fireEvent.press(screen.getByRole('button', { name: 'Fim, 20:00' }))
      await fireEvent.press(screen.getByTestId('seletor-Fim'))
      await fireEvent.press(screen.getByRole('button', { name: 'Fechar painel' }))
      await fireEvent.press(screen.getByRole('button', { name: 'Fim, 20:00' }))

      expect(screen.getByText('Roda 20:0')).toBeOnTheScreen()
    })
  })
})
