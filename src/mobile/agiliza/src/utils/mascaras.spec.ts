import {
  mascararCnpj,
  mascararCoordenada,
  mascararCpf,
  mascararInteiro,
  mascararMoeda,
  mascararTelefone,
  somenteAlfanumericos,
  somenteDigitos,
} from './mascaras'

describe('somenteDigitos', () => {
  it('remove tudo que não é número', () => {
    expect(somenteDigitos('(31) 9.8888-1001')).toBe('31988881001')
  })
})

describe('mascararCpf', () => {
  it('formata o CPF enquanto o usuário digita', () => {
    expect(mascararCpf('')).toBe('')
    expect(mascararCpf('123')).toBe('123')
    expect(mascararCpf('1234')).toBe('123.4')
    expect(mascararCpf('1234567')).toBe('123.456.7')
    expect(mascararCpf('12345678901')).toBe('123.456.789-01')
  })

  it('ignora dígitos além do 11º', () => {
    expect(mascararCpf('123456789012345')).toBe('123.456.789-01')
  })
})

describe('mascararTelefone', () => {
  it('formata fixo com 10 dígitos e celular com 11', () => {
    expect(mascararTelefone('3133334444')).toBe('(31) 3333-4444')
    expect(mascararTelefone('31988881001')).toBe('(31) 98888-1001')
  })

  it('formata números incompletos', () => {
    expect(mascararTelefone('')).toBe('')
    expect(mascararTelefone('3')).toBe('(3')
    expect(mascararTelefone('319')).toBe('(31) 9')
  })

  it('ignora dígitos além do 11º', () => {
    expect(mascararTelefone('319888810019')).toBe('(31) 98888-1001')
  })
})

describe('mascararMoeda', () => {
  it('formata os dígitos como centavos enquanto o usuário digita', () => {
    expect(mascararMoeda('')).toBe('')
    expect(mascararMoeda('4')).toBe('0,04')
    expect(mascararMoeda('45')).toBe('0,45')
    expect(mascararMoeda('4550')).toBe('45,50')
    expect(mascararMoeda('455000')).toBe('4.550,00')
    expect(mascararMoeda('7000')).toBe('70,00')
  })

  it('ignora dígitos além do 10º', () => {
    expect(mascararMoeda('1234567890123')).toBe('12.345.678,90')
  })
})

describe('mascararInteiro', () => {
  it('mantém apenas dígitos', () => {
    expect(mascararInteiro('50 minutos')).toBe('50')
    expect(mascararInteiro('abc')).toBe('')
  })

  it('limita a quantidade de dígitos', () => {
    expect(mascararInteiro('1234567', 6)).toBe('123456')
    expect(mascararInteiro('123456789')).toBe('123456')
  })
})

describe('somenteAlfanumericos', () => {
  it('remove tudo que não é letra ou número e converte para maiúsculas', () => {
    expect(somenteAlfanumericos('12.345.678/0001-95')).toBe('12345678000195')
    expect(somenteAlfanumericos('abc def')).toBe('ABCDEF')
  })
})

describe('mascararCnpj', () => {
  it('formata o CNPJ enquanto o usuário digita', () => {
    expect(mascararCnpj('')).toBe('')
    expect(mascararCnpj('1')).toBe('1')
    expect(mascararCnpj('123')).toBe('12.3')
    expect(mascararCnpj('1234567')).toBe('12.345.67')
    expect(mascararCnpj('123456780001')).toBe('12.345.678/0001')
    expect(mascararCnpj('12345678000195')).toBe('12.345.678/0001-95')
  })

  it('ignora caracteres além do 14º e aceita valor já mascarado', () => {
    expect(mascararCnpj('1234567800019555')).toBe('12.345.678/0001-95')
    expect(mascararCnpj('12.345.678/0001-95')).toBe('12.345.678/0001-95')
  })
})

describe('mascararCoordenada', () => {
  it('mantém o sinal negativo, os dígitos e o separador decimal', () => {
    expect(mascararCoordenada('')).toBe('')
    expect(mascararCoordenada('-')).toBe('-')
    expect(mascararCoordenada('19')).toBe('19')
    expect(mascararCoordenada('-19.920382')).toBe('-19.920382')
  })

  it('converte a vírgula do teclado em ponto', () => {
    expect(mascararCoordenada('19,92')).toBe('19.92')
    expect(mascararCoordenada('-19,920382')).toBe('-19.920382')
    expect(mascararCoordenada('-43,93')).toBe('-43.93')
  })

  it('descarta letras e pontos extras', () => {
    expect(mascararCoordenada('abc')).toBe('')
    expect(mascararCoordenada('-abc')).toBe('-')
    expect(mascararCoordenada('19.9.2')).toBe('19.92')
    expect(mascararCoordenada('--19,92')).toBe('-19.92')
  })
})
