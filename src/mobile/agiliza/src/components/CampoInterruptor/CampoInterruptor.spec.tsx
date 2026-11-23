import { fireEvent, render, screen } from '@testing-library/react-native'
import { CampoInterruptor } from './CampoInterruptor'

describe('CampoInterruptor', () => {
  it('mostra o rótulo e o estado atual do interruptor', async () => {
    await render(<CampoInterruptor rotulo="Dia inteiro" valor={false} aoAlterar={jest.fn()} />)

    expect(screen.getByText('Dia inteiro')).toBeOnTheScreen()
    expect(screen.getByText('Dia inteiro')).toHaveProp('accessible', false)
    expect(screen.getByText('Dia inteiro')).toHaveProp('importantForAccessibility', 'no')
    expect(screen.getByRole('switch', { name: 'Dia inteiro' })).toHaveProp('value', false)
  })

  it('avisa a mudança do interruptor', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoInterruptor rotulo="Dia inteiro" valor={false} aoAlterar={aoAlterar} />)

    await fireEvent(screen.getByRole('switch', { name: 'Dia inteiro' }), 'valueChange', true)

    expect(aoAlterar).toHaveBeenCalledWith(true)
  })

  it('anuncia como desabilitado', async () => {
    await render(<CampoInterruptor rotulo="Dia inteiro" valor desabilitado aoAlterar={jest.fn()} />)

    expect(screen.getByRole('switch', { name: 'Dia inteiro' })).toBeDisabled()
  })
})
