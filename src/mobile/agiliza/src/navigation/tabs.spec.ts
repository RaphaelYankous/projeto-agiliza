import { ABAS, primeiraAbaHabilitada, type Aba } from './tabs'

function aba(rota: string, habilitada: boolean): Aba {
  return { rota, rotulo: rota, icone: 'casa', habilitada }
}

describe('tabs', () => {
  it.each([
    ['cliente', ['Início', 'Buscar', 'Agenda', 'Fidelidade', 'Perfil']],
    ['profissional', ['Agenda', 'Disponibilidade', 'Bloqueios', 'Perfil']],
    ['gestor', ['Painel', 'Agenda', 'Serviços', 'Fidelidade', 'Perfil']],
  ] as const)('lista as abas do %s na ordem da barra', (perfil, rotulos) => {
    expect(ABAS[perfil].map((item) => item.rotulo)).toEqual(rotulos)
  })

  it.each([
    ['cliente', ['inicio', 'busca', 'agenda', 'fidelidade', 'perfil']],
    ['profissional', ['agenda', 'horarios', 'bloqueios', 'perfil']],
    ['gestor', ['painel', 'agenda', 'servicos', 'fidelidade', 'perfil']],
  ] as const)('habilita só as abas com tela do %s', (perfil, rotas) => {
    const habilitadas = ABAS[perfil].filter((item) => item.habilitada).map((item) => item.rota)

    expect(habilitadas).toEqual(rotas)
  })

  it('devolve a primeira aba habilitada na ordem da barra', () => {
    const abas = [aba('inicio', false), aba('agenda', true), aba('perfil', true)]

    expect(primeiraAbaHabilitada(abas).rota).toBe('agenda')
  })

  it.each([
    ['cliente', 'inicio'],
    ['profissional', 'agenda'],
    ['gestor', 'painel'],
  ] as const)('abre o %s na aba %s', (perfil, rota) => {
    expect(primeiraAbaHabilitada(ABAS[perfil]).rota).toBe(rota)
  })
})
