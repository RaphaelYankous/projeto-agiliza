import { fireEvent, render, screen } from '@testing-library/react-native'
import { CampoData } from './CampoData.web'

describe('CampoData no navegador', () => {
  it('usa o campo de data do navegador e devolve o valor escolhido', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

    const campo = screen.getByLabelText('Data')
    expect(campo.props).toMatchObject({ type: 'date', value: '2026-11-22', 'aria-label': 'Data' })
    await fireEvent(campo, 'change', { target: { value: '2030-10-21' } })

    expect(aoAlterar).toHaveBeenCalledWith('2030-10-21')
  })

  it('ignora o campo apagado', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} />)

    await fireEvent(screen.getByLabelText('Data'), 'change', { target: { value: '' } })

    expect(aoAlterar).not.toHaveBeenCalled()
  })
})
