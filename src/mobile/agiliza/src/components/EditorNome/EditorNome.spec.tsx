import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { EditorNome } from './EditorNome'

describe('EditorNome', () => {
  it('abre com os nomes atuais, limite de 100 caracteres e cancela sem salvar', async () => {
    const aoSalvar = jest.fn()
    const aoFechar = jest.fn()
    await render(<EditorNome nome="Carla" sobrenome="Mendes" aoSalvar={aoSalvar} aoFechar={aoFechar} />)
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carla')
    expect(screen.getByLabelText('Sobrenome')).toHaveProp('maxLength', 100)
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }))
    expect(aoFechar).toHaveBeenCalledTimes(1)
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it.each(['Nome', 'Sobrenome'])('não salva com %s vazio', async (rotulo) => {
    const aoSalvar = jest.fn()
    await render(<EditorNome nome="Carla" sobrenome="Mendes" aoSalvar={aoSalvar} aoFechar={jest.fn()} />)
    await fireEvent.changeText(screen.getByLabelText(rotulo), '  ')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Informe nome e sobrenome.')
    expect(aoSalvar).not.toHaveBeenCalled()
  })

  it('envia os nomes sem espaços e só fecha quando o envio termina', async () => {
    let concluir!: () => void
    const aoSalvar = jest.fn(() => new Promise<void>((resolve) => { concluir = resolve }))
    const aoFechar = jest.fn()
    await render(<EditorNome nome="Carla" sobrenome="Mendes" aoSalvar={aoSalvar} aoFechar={aoFechar} />)
    await fireEvent.changeText(screen.getByLabelText('Nome'), ' Ana ')
    await fireEvent.changeText(screen.getByLabelText('Sobrenome'), ' Souza ')
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }))
    expect(aoSalvar).toHaveBeenCalledWith('Ana', 'Souza')
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(screen.getByLabelText('Nome')).toHaveProp('editable', false)
    expect(aoFechar).not.toHaveBeenCalled()
    await act(async () => concluir())
    expect(aoFechar).toHaveBeenCalledTimes(1)
  })

  it('mantém os dados para tentar novamente quando a API falha', async () => {
    const aoFechar = jest.fn()
    await render(<EditorNome nome="Carla" sobrenome="Mendes" aoSalvar={jest.fn().mockRejectedValue(new Error())} aoFechar={aoFechar} />)
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível atualizar o nome. Tente novamente.')
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carla')
    expect(aoFechar).not.toHaveBeenCalled()
  })
})
