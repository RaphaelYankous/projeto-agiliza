import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'
import { ServiceCard } from './ServiceCard'
import type { ServicoDaLista } from '@/services/servicosService'

const servico: ServicoDaLista = {
  id: 'serv-01',
  nome: 'Corte e barba',
  preco: 7000,
  descricao: 'Corte completo + barba alinhada.',
  duracao: 50,
  pontoFidelidade: 10,
  quantidadePremios: 2,
}

describe('ServiceCard', () => {
  it('renderiza o nome, o preço formatado e a duração do serviço', async () => {
    await render(<ServiceCard servico={servico} aoEditar={jest.fn()} aoExcluir={jest.fn()} />)

    expect(screen.getByText('Corte e barba')).toBeOnTheScreen()
    expect(screen.getByText(/R\$\s70,00 • 50 minutos/)).toBeOnTheScreen()
    expect(screen.getByText('Editar')).toBeOnTheScreen()
    expect(screen.getByText('Excluir')).toBeOnTheScreen()
  })

  it('escreve minuto no singular quando a duração é 1', async () => {
    await render(<ServiceCard servico={{ ...servico, duracao: 1 }} aoEditar={jest.fn()} aoExcluir={jest.fn()} />)

    expect(screen.getByText(/R\$\s70,00 • 1 minuto$/)).toBeOnTheScreen()
  })

  it('chama aoEditar com o id ao pressionar Editar', async () => {
    const aoEditar = jest.fn()
    await render(<ServiceCard servico={servico} aoEditar={aoEditar} aoExcluir={jest.fn()} />)

    fireEvent.press(screen.getByRole('button', { name: 'Editar Corte e barba' }))
    expect(aoEditar).toHaveBeenCalledWith('serv-01')
  })

  it('chama aoExcluir com o id ao pressionar Excluir', async () => {
    const aoExcluir = jest.fn()
    await render(<ServiceCard servico={servico} aoEditar={jest.fn()} aoExcluir={aoExcluir} />)

    fireEvent.press(screen.getByRole('button', { name: 'Excluir Corte e barba' }))
    expect(aoExcluir).toHaveBeenCalledWith('serv-01')
  })
})
