import { render, screen } from '@testing-library/react-native'
import { Avatar, iniciaisDe } from './Avatar'

describe('Avatar', () => {
  it('mostra a foto quando ela existe', async () => {
    await render(<Avatar foto="data:image/jpeg;base64,AAA" nome="Camila" sobrenome="Ferreira" />)

    expect(screen.getByRole('image', { name: 'Sua foto de perfil' })).toBeOnTheScreen()
    expect(screen.queryByText('CF')).not.toBeOnTheScreen()
  })

  it('aceita outro rótulo para a foto', async () => {
    await render(<Avatar foto="data:image/jpeg;base64,AAA" rotuloFoto="Foto de Camila" />)

    expect(screen.getByRole('image', { name: 'Foto de Camila' })).toBeOnTheScreen()
  })

  it('mostra as iniciais sem foto', async () => {
    await render(<Avatar foto={null} nome="camila" sobrenome="ferreira" />)

    expect(screen.getByText('CF')).toBeOnTheScreen()
    expect(screen.queryByRole('image')).not.toBeOnTheScreen()
  })

  it('mostra o ícone de pessoa sem foto e sem nome', async () => {
    await render(<Avatar />)

    expect(screen.getByTestId('avatar-sem-foto')).toBeOnTheScreen()
    expect(screen.queryByText(/\w/)).not.toBeOnTheScreen()
  })

  it.each([
    ['Camila', 'Ferreira', 'CF'],
    ['  ana ', ' souza  ', 'AS'],
    ['Ana', '', 'A'],
    ['', '', ''],
  ])('gera as iniciais de "%s" "%s"', (nome, sobrenome, esperado) => {
    expect(iniciaisDe(nome, sobrenome)).toBe(esperado)
  })
})
