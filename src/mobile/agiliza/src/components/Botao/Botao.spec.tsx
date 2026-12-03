import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native'
import { cores } from '@/styles/tema'
import { Botao } from './Botao'

describe('Botao', () => {
  it('chama onPress ao ser tocado', async () => {
    const aoTocar = jest.fn()
    await render(<Botao onPress={aoTocar}>Entrar</Botao>)

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    expect(aoTocar).toHaveBeenCalledTimes(1)
  })

  it('mostra o texto de carregamento e fica desabilitado enquanto carrega', async () => {
    const aoTocar = jest.fn()
    await render(
      <Botao onPress={aoTocar} carregando textoCarregando="Entrando…">
        Entrar
      </Botao>,
    )

    const botao = screen.getByRole('button', { name: 'Entrando…' })
    expect(botao).toBeDisabled()
    expect(screen.queryByText('Entrar')).not.toBeOnTheScreen()

    await fireEvent.press(botao)
    expect(aoTocar).not.toHaveBeenCalled()
  })

  it('não chama onPress quando desabilitado', async () => {
    const aoTocar = jest.fn()
    await render(
      <Botao onPress={aoTocar} desabilitado>
        Entrar
      </Botao>,
    )

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    expect(aoTocar).not.toHaveBeenCalled()
  })

  it('desenha o ícone antes do texto', async () => {
    await render(<Botao icone="mais">Novo prêmio</Botao>)

    expect(screen.getByRole('button', { name: 'Novo prêmio' })).toBeOnTheScreen()
    expect(screen.getByTestId('icone-mais', { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('esconde o ícone enquanto carrega', async () => {
    await render(
      <Botao icone="mais" carregando>
        Novo prêmio
      </Botao>,
    )

    expect(screen.queryByTestId('icone-mais', { includeHiddenElements: true })).not.toBeOnTheScreen()
  })

  it('tem fundo vermelho e texto branco na variante perigo', async () => {
    await render(<Botao variante="perigo">Excluir prêmio</Botao>)

    expect(screen.getByRole('button', { name: 'Excluir prêmio' })).toHaveStyle({ backgroundColor: cores.perigo })
    expect(screen.getByText('Excluir prêmio')).toHaveStyle({ color: cores.branco })
  })

  it('tem borda neutra e texto escuro na variante contorno', async () => {
    await render(<Botao variante="contorno">Editar</Botao>)

    expect(screen.getByRole('button', { name: 'Editar' })).toHaveStyle({
      backgroundColor: cores.superficie,
      borderColor: cores.borda,
    })
    expect(screen.getByText('Editar')).toHaveStyle({ color: cores.texto })
  })

  it('tem borda e texto vermelhos na variante perigoContorno', async () => {
    await render(<Botao variante="perigoContorno">Excluir</Botao>)

    expect(screen.getByRole('button', { name: 'Excluir' })).toHaveStyle({
      backgroundColor: cores.superficie,
      borderColor: cores.perigo,
    })
    expect(screen.getByText('Excluir')).toHaveStyle({ color: cores.perigo })
  })

  it('reduz o espaço lateral e mantém o texto numa linha no modo compacto', async () => {
    await render(<Botao compacto>Horários</Botao>)

    expect(screen.getByRole('button', { name: 'Horários' })).toHaveStyle({ paddingHorizontal: 8 })
    expect(screen.getByText('Horários').props).toMatchObject({
      numberOfLines: 1,
      adjustsFontSizeToFit: true,
      minimumFontScale: 0.85,
    })
  })

  it('usa o espaço lateral padrão e deixa o texto quebrar fora do modo compacto', async () => {
    await render(<Botao>Horários</Botao>)

    expect(screen.getByRole('button', { name: 'Horários' })).toHaveStyle({ paddingHorizontal: 20 })
    expect(screen.getByText('Horários').props.numberOfLines).toBeUndefined()
  })

  it('mostra a etiqueta ao lado do texto e a inclui no rótulo acessível', async () => {
    const aoTocar = jest.fn()
    await render(
      <Botao onPress={aoTocar} desabilitado etiqueta="Em breve">
        Cadastrar estabelecimento
      </Botao>,
    )

    const botao = screen.getByRole('button', { name: 'Cadastrar estabelecimento, Em breve' })
    expect(botao).toBeDisabled()
    expect(screen.getByText('Em breve')).toBeOnTheScreen()

    await fireEvent.press(botao)
    expect(aoTocar).not.toHaveBeenCalled()
  })

  it('usa o rótulo acessível no lugar do texto quando recebe um', async () => {
    await render(<Botao rotuloAcessivel="Editar Carla Mendes">Editar</Botao>)

    expect(screen.getByRole('button', { name: 'Editar Carla Mendes' })).toBeOnTheScreen()
  })

  it.each([
    ['primario', cores.coralEscuro, cores.coralPressionado],
    ['secundario', cores.superficie, cores.neutro],
    ['contorno', cores.superficie, cores.neutro],
    ['perigo', cores.perigo, cores.perigoEscuro],
    ['perigoContorno', cores.superficie, cores.perigoFundo],
  ] as const)('muda o fundo e encolhe enquanto o botão %s está pressionado', async (variante, fundo, fundoPressionado) => {
    const user = userEvent.setup()
    await render(<Botao variante={variante}>Confirmar</Botao>)

    const pressionando = user.longPress(screen.getByRole('button', { name: 'Confirmar' }), { duration: 400 })
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 150))
    })

    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveStyle({
      backgroundColor: fundoPressionado,
      transform: [{ scale: 0.98 }],
    })

    await pressionando

    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveStyle({ backgroundColor: fundo })
  })
})
