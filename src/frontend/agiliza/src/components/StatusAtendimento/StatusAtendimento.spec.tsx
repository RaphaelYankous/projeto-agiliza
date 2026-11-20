import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { STATUS_AGENDAMENTO } from '../../services/agendamentosService'
import { StatusAtendimento } from './StatusAtendimento'

describe('StatusAtendimento', () => {
  it.each([
    [STATUS_AGENDAMENTO.PENDENTE, 'Pendente'],
    [STATUS_AGENDAMENTO.CONCLUIDO, 'Concluído'],
    [STATUS_AGENDAMENTO.NAO_COMPARECEU, 'Não compareceu'],
    [STATUS_AGENDAMENTO.CANCELADO, 'Cancelado'],
  ])('mostra o rótulo correto para o status %i', (status, texto) => {
    render(<StatusAtendimento status={status} />)

    expect(screen.getByText(texto)).toBeInTheDocument()
  })
})
