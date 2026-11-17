import { render, screen } from '@testing-library/react-native'
import { CampoFoto } from './CampoFoto'

describe('CampoFoto', () => {
  it('mostra o ícone de pessoa, a legenda e o botão de escolher a foto', async () => {
    await render(<CampoFoto rotulo="Escolher foto" />)

    expect(screen.getByTestId('icone-pessoa', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('Foto (opcional)')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
  })

})
