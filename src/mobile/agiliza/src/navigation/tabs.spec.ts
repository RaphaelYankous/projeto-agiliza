import { ABAS, primeiraAbaHabilitada, type Aba } from './tabs'

function aba(rota: string, habilitada: boolean): Aba {
  return { rota, rotulo: rota, icone: 'casa', habilitada }
}

describe('tabs', () => {
  it.each([
    ['cliente', ['Início', 'Busca', 'Agenda', 'Fidelidade', 'Perfil']],
    ['profissional', ['Início', 'Agenda', 'Horários', 'Bloqueios', 'Perfil']],
    ['gestor', ['Painel', 'Agenda', 'Serviços', 'Fidelidade', 'Perfil']],
  ] as const)('lista as abas do %s na ordem da barra', (perfil, rotulos) => {
    expect(ABAS[perfil].map((item) => item.rotulo)).toEqual(rotulos)
  })

  it.each(['cliente', 'profissional', 'gestor'] as const)('habilita só a aba Perfil do %s', (perfil) => {
    const habilitadas = ABAS[perfil].filter((item) => item.habilitada).map((item) => item.rota)

    expect(habilitadas).toEqual(['perfil'])
  })

  it('devolve a primeira aba habilitada na ordem da barra', () => {
    const abas = [aba('inicio', false), aba('agenda', true), aba('perfil', true)]

    expect(primeiraAbaHabilitada(abas).rota).toBe('agenda')
  })

  it.each(['cliente', 'profissional', 'gestor'] as const)('abre o %s na aba Perfil', (perfil) => {
    expect(primeiraAbaHabilitada(ABAS[perfil]).rota).toBe('perfil')
  })
})
