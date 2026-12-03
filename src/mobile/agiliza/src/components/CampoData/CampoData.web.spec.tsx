import { fireEvent, render, screen } from '@testing-library/react-native'
import { CampoData } from './CampoData.web'
import { cores } from '@/styles/tema'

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

  it('não altera o valor quando desabilitado, mesmo se receber um evento', async () => {
    const aoAlterar = jest.fn()
    await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={aoAlterar} desabilitado />)
    const campo = screen.getByLabelText('Data')
    expect(campo).toHaveProp('disabled', true)
    await fireEvent(campo, 'change', { target: { value: '2030-10-21' } })
    expect(aoAlterar).not.toHaveBeenCalled()
  })

  it('usa a cor de realce no foco e no hover e restaura a borda ao sair', async () => {
    await render(<CampoData rotulo="Data" valor="2026-11-22" aoAlterar={jest.fn()} />)
    const campo = screen.getByLabelText('Data')
    expect(campo.props.style.border).toBe(`1px solid ${cores.borda}`)
    await fireEvent(campo, 'focus')
    expect(campo.props.style.border).toBe(`1px solid ${cores.realce}`)
    expect(campo.props.style.outlineColor).toBe(cores.realce)
    await fireEvent(campo, 'blur')
    expect(campo.props.style.border).toBe(`1px solid ${cores.borda}`)
    await fireEvent(campo, 'mouseEnter')
    expect(campo.props.style.border).toBe(`1px solid ${cores.realce}`)
    await fireEvent(campo, 'mouseLeave')
    expect(campo.props.style.border).toBe(`1px solid ${cores.borda}`)
  })
})
