import { respondendo } from '@/testes/api'
import { consultarAgendaDoProfissional } from './agendaGestorService'
import { api } from './api'

describe('agendaGestorService', () => {
  it('consulta a agenda do profissional com a data selecionada', async () => {
    const adapterOriginal = api.defaults.adapter
    const adapter = respondendo(200, { data: '2026-11-28', disponibilidades: [], bloqueios: [], agendamentos: [] })
    api.defaults.adapter = adapter
    try {
      await expect(consultarAgendaDoProfissional('prof/1', '2026-11-28')).resolves.toMatchObject({ data: '2026-11-28' })
      expect(adapter.mock.calls[0][0].url).toBe('/agenda-gestor/prof%2F1')
      expect(adapter.mock.calls[0][0].params).toEqual({ data: '2026-11-28' })
    } finally {
      api.defaults.adapter = adapterOriginal
    }
  })
})
