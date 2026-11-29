import type { AgendaDoDia } from '@/services/agendaProfissionalService'
import { horaDoMinuto, montarGrade } from './gradeAgenda'

const DIA = '2030-10-21'

function agenda(dados: Partial<AgendaDoDia> = {}): AgendaDoDia {
  return {
    data: DIA,
    disponibilidades: [{ horaInicio: '09:00', horaFim: '10:00' }],
    bloqueios: [],
    agendamentos: [],
    ...dados,
  }
}

describe('montarGrade', () => {
  it('divide a disponibilidade em blocos livres de 30 minutos', () => {
    const grade = montarGrade(agenda({ disponibilidades: [{ horaInicio: '09:00', horaFim: '10:00' }] }))

    expect(grade.map((item) => [horaDoMinuto(item.inicio), horaDoMinuto(item.fim), item.tipo])).toEqual([
      ['09:00', '09:30', 'livre'],
      ['09:30', '10:00', 'livre'],
    ])
  })

  it('marca o horário do agendamento e usa os limites reais do atendimento', () => {
    const grade = montarGrade(
      agenda({
        disponibilidades: [{ horaInicio: '09:00', horaFim: '11:00' }],
        agendamentos: [
          {
            id: 'a-1',
            horaInicio: `${DIA}T09:45:00`,
            horaFim: `${DIA}T10:15:00`,
            cliente: 'Roberto',
            servico: 'Corte',
            status: 0,
          },
        ],
      }),
    )

    expect(grade.map((item) => [horaDoMinuto(item.inicio), horaDoMinuto(item.fim), item.tipo])).toEqual([
      ['09:00', '09:30', 'livre'],
      ['09:30', '09:45', 'livre'],
      ['09:45', '10:15', 'agendado'],
      ['10:15', '10:30', 'livre'],
      ['10:30', '11:00', 'livre'],
    ])
    expect(grade.find((item) => item.tipo === 'agendado')?.agendamento?.cliente).toBe('Roberto')
  })

  it('marca o intervalo bloqueado e mantém o restante livre', () => {
    const grade = montarGrade(
      agenda({
        disponibilidades: [{ horaInicio: '09:00', horaFim: '10:30' }],
        bloqueios: [{ id: 'b-1', horaInicio: '09:30', horaFim: '10:00', motivo: 'Almoço' }],
      }),
    )

    expect(grade.map((item) => [horaDoMinuto(item.inicio), horaDoMinuto(item.fim), item.tipo])).toEqual([
      ['09:00', '09:30', 'livre'],
      ['09:30', '10:00', 'bloqueado'],
      ['10:00', '10:30', 'livre'],
    ])
  })

  it('bloqueia toda a disponibilidade quando o bloqueio é do dia inteiro', () => {
    const grade = montarGrade(
      agenda({
        disponibilidades: [{ horaInicio: '09:00', horaFim: '10:00' }],
        bloqueios: [{ id: 'b-1', horaInicio: null, horaFim: null, motivo: 'Folga' }],
      }),
    )

    expect(grade).toHaveLength(1)
    expect(grade[0]).toMatchObject({ tipo: 'bloqueado', inicio: 540, fim: 600 })
    expect(grade[0].bloqueio?.motivo).toBe('Folga')
  })

  it('junta blocos consecutivos do mesmo atendimento ou bloqueio', () => {
    const grade = montarGrade(
      agenda({
        disponibilidades: [{ horaInicio: '09:00', horaFim: '11:00' }],
        agendamentos: [
          {
            id: 'a-1',
            horaInicio: `${DIA}T09:30:00`,
            horaFim: `${DIA}T10:30:00`,
            cliente: 'Roberto',
            servico: 'Corte',
            status: 0,
          },
        ],
      }),
    )

    expect(grade.map((item) => [horaDoMinuto(item.inicio), horaDoMinuto(item.fim), item.tipo])).toEqual([
      ['09:00', '09:30', 'livre'],
      ['09:30', '10:30', 'agendado'],
      ['10:30', '11:00', 'livre'],
    ])
  })

  it('não monta grade quando o profissional não atende no dia', () => {
    expect(montarGrade(agenda({ disponibilidades: [] }))).toEqual([])
  })
})
