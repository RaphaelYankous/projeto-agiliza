import { fireEvent, render, screen } from '@testing-library/react-native'
import { CampoHora } from './CampoHora.web'

describe('CampoHora no navegador', () => {
  it('usa o campo de hora do navegador e devolve o valor escolhido', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoHora rotulo="Início" valor="08:00" aoAlterar={aoAlterar} />)

    const campo = screen.getByLabelText('Início')
    expect(campo.props).toMatchObject({ type: 'time', value: '08:00', 'aria-label': 'Início' })
    await fireEvent(campo, 'change', { target: { value: '13:07' } })

    expect(aoAlterar).toHaveBeenCalledWith('13:07')
  })

  it('ignora o campo apagado', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoHora rotulo="Início" valor="08:00" aoAlterar={aoAlterar} />)

    await fireEvent(screen.getByLabelText('Início'), 'change', { target: { value: '' } })

    expect(aoAlterar).not.toHaveBeenCalled()
  })
})
