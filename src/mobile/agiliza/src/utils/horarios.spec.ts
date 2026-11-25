import {
  descreverHorario,
  emOrdem,
  faixaDoHorario,
  horaCurta,
  minutosDoDia,
  statusFuncionamento,
  validarHorario,
} from './horarios'

const funcionamento = { horarioAbertura: '08:00:00', horarioFechamento: '19:00:00' }
const manha = { diaSemana: 1, horaInicio: '08:00:00', horaFim: '12:00:00' }
const horario = (horaInicio: string, horaFim: string, diaSemana = 1) => ({ diaSemana, horaInicio, horaFim })

describe('validarHorario', () => {
  it.each([
    ['10:00', '10:00'],
    ['10:00', '09:30'],
  ])('recusa fim (%s → %s) igual ou anterior ao início', (inicio, fim) => {
    expect(validarHorario(horario(inicio, fim), [], funcionamento)).toBe(
      'O horário final precisa ser posterior ao horário inicial.',
    )
  })

  it.each([
    ['07:30', '10:00'],
    ['18:00', '19:30'],
  ])('recusa %s às %s fora do funcionamento', (inicio, fim) => {
    expect(validarHorario(horario(inicio, fim), [], funcionamento)).toBe(
      'O horário precisa estar dentro do funcionamento do estabelecimento (08:00 às 19:00).',
    )
  })

  it('aceita os limites exatos do funcionamento', () => {
    expect(validarHorario(horario('08:00', '19:00'), [], funcionamento)).toBeUndefined()
  })

  it('não confere o funcionamento quando ele não é informado', () => {
    expect(validarHorario(horario('06:00', '22:00'), [])).toBeUndefined()
  })

  it('recusa sobreposição no mesmo dia e cita o horário em conflito', () => {
    expect(validarHorario(horario('11:00', '14:00'), [manha], funcionamento)).toBe(
      'Este horário se sobrepõe a outro já cadastrado na segunda-feira (08:00 às 12:00).',
    )
  })

  it.each([
    [0, 'no domingo'],
    [6, 'no sábado'],
  ])('usa o artigo certo para o dia %i', (diaSemana, texto) => {
    const existente = horario('08:00', '12:00', diaSemana)
    expect(validarHorario(horario('10:00', '11:00', diaSemana), [existente], funcionamento)).toContain(
      `já cadastrado ${texto} (08:00 às 12:00)`,
    )
  })

  it('aceita horário que só encosta em outro e o mesmo horário em outro dia', () => {
    expect(validarHorario(horario('12:00', '18:00'), [manha], funcionamento)).toBeUndefined()
    expect(validarHorario(horario('08:00', '12:00', 2), [manha], funcionamento)).toBeUndefined()
  })

  it('confere primeiro o fim, depois o funcionamento e por último a sobreposição', () => {
    expect(validarHorario(horario('07:00', '06:00'), [manha], funcionamento)).toContain('posterior')
    expect(validarHorario(horario('07:00', '09:00'), [manha], funcionamento)).toContain('funcionamento')
  })
})

describe('formatação', () => {
  it('converte a hora em minutos do dia, com ou sem segundos', () => {
    expect(minutosDoDia('09:30')).toBe(570)
    expect(minutosDoDia('09:30:00')).toBe(570)
  })

  it('corta os segundos da hora', () => {
    expect(horaCurta('09:30:00')).toBe('09:30')
  })

  it('mostra a faixa do horário', () => {
    expect(faixaDoHorario(manha)).toBe('08:00 às 12:00')
  })

  it('descreve o horário com o dia por extenso', () => {
    expect(descreverHorario(horario('09:00:00', '12:00:00'))).toBe('segunda-feira, das 09:00 às 12:00')
    expect(descreverHorario(horario('14:00', '18:00', 6))).toBe('sábado, das 14:00 às 18:00')
  })
})

describe('emOrdem', () => {
  it('ordena por dia, com o domingo primeiro, e pelo início dentro do dia', () => {
    const lista = [horario('13:00', '18:00', 1), horario('14:00', '18:00', 0), horario('09:00', '12:00', 1)]

    expect(emOrdem(lista)).toEqual([
      horario('14:00', '18:00', 0),
      horario('09:00', '12:00', 1),
      horario('13:00', '18:00', 1),
    ])
  })

  it('não altera a lista recebida', () => {
    const lista = [horario('13:00', '18:00', 1), horario('09:00', '12:00', 1)]

    emOrdem(lista)

    expect(lista[0].horaInicio).toBe('13:00')
  })
})

describe('statusFuncionamento', () => {
  const as = (hora: number, minuto = 0) => new Date(2026, 10, 24, hora, minuto)

  it('está aberto dentro do horário de funcionamento', () => {
    expect(statusFuncionamento('09:00:00', '18:00:00', as(9))).toBe('aberto')
    expect(statusFuncionamento('09:00', '18:00', as(17, 59))).toBe('aberto')
  })

  it('está fechado antes da abertura e a partir do fechamento', () => {
    expect(statusFuncionamento('09:00', '18:00', as(8, 59))).toBe('fechado')
    expect(statusFuncionamento('09:00', '18:00', as(18))).toBe('fechado')
  })

  it('considera o funcionamento que passa da meia-noite', () => {
    expect(statusFuncionamento('18:00', '02:00', as(23))).toBe('aberto')
    expect(statusFuncionamento('18:00', '02:00', as(1, 30))).toBe('aberto')
    expect(statusFuncionamento('18:00', '02:00', as(2))).toBe('fechado')
    expect(statusFuncionamento('18:00', '02:00', as(12))).toBe('fechado')
  })

  it('é indefinido quando o horário está ausente ou é inválido', () => {
    expect(statusFuncionamento(null, '18:00', as(10))).toBe('indefinido')
    expect(statusFuncionamento('09:00', undefined, as(10))).toBe('indefinido')
    expect(statusFuncionamento('abc', '18:00', as(10))).toBe('indefinido')
  })
})
