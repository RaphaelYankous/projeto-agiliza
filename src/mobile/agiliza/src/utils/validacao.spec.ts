import {
  cnpjValido,
  cpfValido,
  validarCnpj,
  validarConfirmacaoSenha,
  validarCpf,
  validarEmail,
  validarObrigatorio,
  validarSenha,
  validarTelefone,
} from './validacao'

describe('validarObrigatorio', () => {
  it('recusa texto vazio ou só com espaços', () => {
    expect(validarObrigatorio('')).toBe('Campo obrigatório.')
    expect(validarObrigatorio('   ')).toBe('Campo obrigatório.')
    expect(validarObrigatorio('Ana')).toBeUndefined()
  })
})

describe('validarEmail', () => {
  it('exige um e-mail no formato nome@dominio.tld', () => {
    expect(validarEmail('')).toBe('Campo obrigatório.')
    expect(validarEmail('ana@email')).toBe('Informe um e-mail válido.')
    expect(validarEmail('ana email@email.com')).toBe('Informe um e-mail válido.')
    expect(validarEmail(' ana@email.com ')).toBeUndefined()
  })
})

describe('cpfValido e validarCpf', () => {
  it('aceita CPF com dígitos verificadores corretos, com ou sem máscara', () => {
    expect(cpfValido('529.982.247-25')).toBe(true)
    expect(cpfValido('52998224725')).toBe(true)
  })

  it('recusa dígito verificador errado, tamanho errado e dígitos repetidos', () => {
    expect(cpfValido('529.982.247-24')).toBe(false)
    expect(cpfValido('5299822472')).toBe(false)
    expect(cpfValido('111.111.111-11')).toBe(false)
  })

  it('mostra a mensagem certa para vazio e inválido', () => {
    expect(validarCpf('')).toBe('Campo obrigatório.')
    expect(validarCpf('123.456.789-00')).toBe('Informe um CPF válido.')
    expect(validarCpf('000.000.000-00')).toBe('Informe um CPF válido.')
    expect(validarCpf('529.982.247-25')).toBeUndefined()
  })
})

describe('cnpjValido e validarCnpj', () => {
  it('aceita CNPJ com dígitos verificadores corretos, com ou sem máscara', () => {
    expect(cnpjValido('11.222.333/0001-81')).toBe(true)
    expect(cnpjValido('11222333000181')).toBe(true)
    expect(cnpjValido('12.345.678/0001-95')).toBe(true)
  })

  it('aceita CNPJ alfanumérico, como o back-end e o web aceitam', () => {
    expect(cnpjValido('12ABC34501DE35')).toBe(true)
    expect(cnpjValido('12abc34501de35')).toBe(true)
    expect(cnpjValido('12.abc34501de-35')).toBe(true)
  })

  it('recusa dígito verificador errado, tamanho errado e dígitos repetidos', () => {
    expect(cnpjValido('11.222.333/0001-82')).toBe(false)
    expect(cnpjValido('112223330001')).toBe(false)
    expect(cnpjValido('111.111.111/111-11')).toBe(false)
  })

  it('recusa CNPJ alfanumérico com verificador errado ou incompleto', () => {
    expect(cnpjValido('12ABC34501DE36')).toBe(false)
    expect(cnpjValido('12ABC34501DE3')).toBe(false)
    expect(cnpjValido('12ABC34501DE355')).toBe(false)
  })

  it('mostra a mensagem certa para vazio e inválido', () => {
    expect(validarCnpj('')).toBe('Campo obrigatório.')
    expect(validarCnpj('123')).toBe('Informe um CNPJ válido.')
    expect(validarCnpj('11.222.333/0001-82')).toBe('Informe um CNPJ válido.')
    expect(validarCnpj('11.222.333/0001-81')).toBeUndefined()
    expect(validarCnpj('12ABC34501DE35')).toBeUndefined()
  })
})

describe('validarTelefone', () => {
  it('aceita 10 ou 11 dígitos com DDD', () => {
    expect(validarTelefone('(31) 3333-4444')).toBeUndefined()
    expect(validarTelefone('(31) 98888-1001')).toBeUndefined()
  })

  it('recusa vazio, número incompleto e número longo demais', () => {
    expect(validarTelefone('')).toBe('Campo obrigatório.')
    expect(validarTelefone('(31) 3333-444')).toBe('Informe um telefone completo com DDD.')
    expect(validarTelefone('319888810019')).toBe('Informe um telefone completo com DDD.')
  })
})

describe('validarSenha e validarConfirmacaoSenha', () => {
  it('exige ao menos 8 caracteres', () => {
    expect(validarSenha('')).toBe('Campo obrigatório.')
    expect(validarSenha('1234567')).toBe('A senha deve ter pelo menos 8 caracteres.')
    expect(validarSenha('12345678')).toBeUndefined()
  })

  it('exige que a confirmação seja igual à senha', () => {
    expect(validarConfirmacaoSenha('123456', '')).toBe('Campo obrigatório.')
    expect(validarConfirmacaoSenha('123456', '654321')).toBe('As senhas não coincidem.')
    expect(validarConfirmacaoSenha('123456', '123456')).toBeUndefined()
  })
})
