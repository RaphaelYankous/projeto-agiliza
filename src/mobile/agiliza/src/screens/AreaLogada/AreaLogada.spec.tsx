import { render, screen } from '@testing-library/react-native'
import { AreaLogada } from './AreaLogada'

describe('AreaLogada', () => {
  it('mostra o texto provisório da área logada', async () => {
    await render(<AreaLogada />)

    expect(screen.getByText('Área logada (provisória)')).toBeOnTheScreen()
  })
})
