import { render, screen } from '@testing-library/react-native'
import { Icone, type NomeIcone } from './Icone'

describe('Icone', () => {
  it.each<NomeIcone>([
    'olho',
    'olho-riscado',
    'pessoa',
    'pessoas',
    'lapis',
    'casa',
    'busca',
    'calendario',
    'presente',
    'relogio',
    'calendario-bloqueado',
    'painel',
    'sair',
    'tesoura',
    'estrela',
    'lixeira',
    'mais',
    'atencao',
    'informacao',
    'seta-esquerda',
    'seta-direita',
    'confirmar',
    'loja',
    'imagem',
    'telefone',
    'camera',
    'ajuda',
    'email',
    'whatsapp',
  ])('desenha o ícone %s', async (nome) => {
    await render(<Icone nome={nome} />)

    expect(screen.getByTestId(`icone-${nome}`, { includeHiddenElements: true })).toBeOnTheScreen()
  })

  it('preenche o ícone com a cor quando pedido', async () => {
    await render(<Icone nome="estrela" cor="#d69c48" preenchido />)

    expect(screen.getByTestId('icone-estrela', { includeHiddenElements: true })).toHaveProp('fill', '#d69c48')
  })

  it('desenha só o contorno por padrão', async () => {
    await render(<Icone nome="estrela" />)

    expect(screen.getByTestId('icone-estrela', { includeHiddenElements: true })).toHaveProp('fill', 'none')
  })
})
