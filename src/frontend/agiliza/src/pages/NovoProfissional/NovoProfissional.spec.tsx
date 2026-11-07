import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { arquivoPng } from '../../test/dados'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, servidor } from '../../test/servidor'
import { NovoProfissional } from '.'

function responder({ servicos = [{ id: 's1', nome: 'Corte' }, { id: 's2', nome: 'Barba' }] } = {}) {
  servidor.use(
    http.get(`${API}/estabelecimentos/meus`, () => HttpResponse.json([{ id: 'est-1', nome: 'Barbearia' }])),
    http.get(`${API}/estabelecimentos/est-1/servicos`, () => HttpResponse.json(servicos)),
  )
}

const renderizar = () =>
  renderizarComRotas(
    <>
      <Route path="/gestor/profissionais/novo" element={<NovoProfissional />} />
      <Route path="/gestor/profissionais" element={<PaginaAtual nome="Lista" />} />
      <Route path="/" element={<PaginaAtual nome="Início" />} />
    </>,
    { rota: '/gestor/profissionais/novo' },
  )

async function preencher() {
  await userEvent.type(screen.getByLabelText('Nome'), 'Carla')
  await userEvent.type(screen.getByLabelText('Sobrenome'), 'Mendes')
  await userEvent.type(screen.getByLabelText('E-mail'), 'carla@email.com')
  await userEvent.type(screen.getByLabelText('CPF'), '52998224725')
  await userEvent.type(screen.getByLabelText('Telefone'), '31988881001')
  await userEvent.type(screen.getByLabelText('Senha de acesso'), 'segredo1')
  await userEvent.click(screen.getByRole('button', { name: 'Barba' }))
}

const cadastrar = () => userEvent.click(screen.getByRole('button', { name: 'Cadastrar profissional' }))

describe('Tela Novo profissional', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:previa')
    URL.revokeObjectURL = vi.fn()
  })

  it('mostra os erros de cada campo, incluindo a falta de serviço', async () => {
    responder()
    renderizar()
    await screen.findByRole('group', { name: 'Serviços' })

    await cadastrar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(6)
    expect(screen.getByText('Selecione ao menos um serviço.')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Serviços' })).toHaveAccessibleDescription('Selecione ao menos um serviço.')
  })

  it('cadastra o profissional com os dados limpos e volta para o início com o aviso', async () => {
    responder()
    let corpo: unknown
    servidor.use(
      http.post(`${API}/estabelecimentos/est-1/profissionais`, async ({ request }) => {
        corpo = await request.json()
        return HttpResponse.json({ id: 'p9' }, { status: 201 })
      }),
    )
    renderizar()
    await screen.findByRole('group', { name: 'Serviços' })

    await preencher()
    expect(screen.getByRole('button', { name: 'Barba' })).toHaveAttribute('aria-pressed', 'true')
    await cadastrar()

    expect(await screen.findByText('Início em / com o aviso: Profissional Carla Mendes cadastrado com sucesso.')).toBeInTheDocument()
    expect(corpo).toEqual({
      nome: 'Carla',
      sobrenome: 'Mendes',
      email: 'carla@email.com',
      cpf: '52998224725',
      telefone: '31988881001',
      senha: 'segredo1',
      servicoIds: ['s2'],
    })
  })

  it('avisa quando o profissional foi cadastrado mas a foto falhou', async () => {
    responder()
    servidor.use(
      http.post(`${API}/estabelecimentos/est-1/profissionais`, () => HttpResponse.json({ id: 'p9' }, { status: 201 })),
      http.patch(`${API}/estabelecimentos/est-1/profissionais/p9/foto`, () => HttpResponse.json({}, { status: 500 })),
    )
    renderizar()
    await screen.findByRole('group', { name: 'Serviços' })

    await userEvent.upload(screen.getByLabelText('Escolher foto', { selector: 'input' }), arquivoPng())
    await preencher()
    await cadastrar()

    expect(await screen.findByText(/cadastrado com sucesso, mas a foto não foi salva/)).toBeInTheDocument()
  })

  it('mostra no campo de e-mail quando ele já está cadastrado', async () => {
    responder()
    servidor.use(
      http.post(`${API}/estabelecimentos/est-1/profissionais`, () =>
        HttpResponse.json({ message: 'Email já está em uso.' }, { status: 409 }),
      ),
    )
    renderizar()
    await screen.findByRole('group', { name: 'Serviços' })

    await preencher()
    await cadastrar()

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true')
  })

  it('desativa o cadastro quando o estabelecimento não tem serviços', async () => {
    responder({ servicos: [] })
    renderizar()

    expect(await screen.findByText('Nenhum serviço cadastrado no estabelecimento.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeDisabled()
  })

  it('avisa quando os serviços não carregam', async () => {
    responder()
    servidor.use(http.get(`${API}/estabelecimentos/est-1/servicos`, () => HttpResponse.json({}, { status: 500 })))
    renderizar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os serviços do estabelecimento.')
  })

  it('volta para a lista ao cancelar', async () => {
    responder()
    renderizar()

    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }))

    expect(screen.getByText('Lista em /gestor/profissionais')).toBeInTheDocument()
  })
})
