import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AVISO_FOTO_NAO_SALVA } from '../../services/estabelecimentoService'
import { arquivoPng, estabelecimentoGestor } from '../../test/dados'
import { DADOS_PREENCHIDOS, preencherEstabelecimento } from '../../test/formularioEstabelecimento'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, meuEstabelecimento, servidor } from '../../test/servidor'
import { CriarEstabelecimento } from './CriarEstabelecimento'

const abrir = () =>
  renderizarComRotas(
    <>
      <Route path="/gestor/criar-estabelecimento" element={<CriarEstabelecimento />} />
      <Route path="/gestor" element={<PaginaAtual nome="Painel" />} />
    </>,
    { rota: '/gestor/criar-estabelecimento' },
  )

async function renderizar() {
  abrir()
  await screen.findByRole('button', { name: 'Criar estabelecimento' })
}

const criar = () => userEvent.click(screen.getByRole('button', { name: 'Criar estabelecimento' }))

describe('Tela Criar estabelecimento', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:previa')
    URL.revokeObjectURL = vi.fn()
    servidor.use(meuEstabelecimento(null))
  })

  it('confere se o gestor já tem estabelecimento antes de mostrar o formulário', async () => {
    abrir()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…')
    expect(screen.queryByRole('button', { name: 'Criar estabelecimento' })).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Criar estabelecimento' })).toBeInTheDocument()
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument()
  })

  it('leva ao painel sem mostrar o formulário quando o gestor já tem estabelecimento', async () => {
    servidor.use(meuEstabelecimento(estabelecimentoGestor()))
    abrir()

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar estabelecimento' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['erro do servidor', () => HttpResponse.json({}, { status: 500 })],
    ['falha de rede', () => HttpResponse.error()],
  ])('mostra erro sem o formulário quando a conferência falha por %s', async (_caso, resposta) => {
    servidor.use(http.get(`${API}/estabelecimentos/meu`, resposta))
    abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.',
    )
    expect(screen.queryByRole('button', { name: 'Criar estabelecimento' })).not.toBeInTheDocument()
  })

  it('mostra os erros de cada campo sem chamar a API', async () => {
    await renderizar()

    await userEvent.type(screen.getByLabelText('Latitude'), '100')
    await criar()

    expect(screen.getByLabelText('Nome fantasia')).toHaveFocus()
    expect(screen.getByText('Nome é obrigatório')).toBeInTheDocument()
    expect(screen.getByText('Razão social é obrigatória')).toBeInTheDocument()
    expect(screen.getByText('CNPJ é obrigatório')).toBeInTheDocument()
    expect(screen.getByText('Latitude deve estar entre -90 e 90')).toBeInTheDocument()
    expect(screen.getByText('Longitude é obrigatória')).toBeInTheDocument()
    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(2)
    expect(screen.getByText('Horário de abertura é obrigatório')).toBeInTheDocument()
  })

  it('cria o estabelecimento com CNPJ e telefone sem máscara e volta para o painel', async () => {
    let corpo: unknown
    servidor.use(
      http.post(`${API}/estabelecimentos`, async ({ request }) => {
        corpo = await request.json()
        return HttpResponse.json({ id: 'novo' }, { status: 201 })
      }),
    )
    await renderizar()

    await preencherEstabelecimento()
    expect(screen.getByLabelText('CNPJ')).toHaveValue('11.222.333/0001-81')
    expect(screen.getByLabelText('Telefone')).toHaveValue('(31) 98888-1001')
    await criar()

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
    expect(corpo).toEqual(DADOS_PREENCHIDOS)
  })

  it('envia a foto escolhida depois de criar o estabelecimento', async () => {
    let fotoEnviadaPara: string | undefined
    servidor.use(
      http.post(`${API}/estabelecimentos`, () => HttpResponse.json({ id: 'novo' }, { status: 201 })),
      http.patch(`${API}/estabelecimentos/:id/foto`, ({ params }) => {
        fotoEnviadaPara = params.id as string
        return HttpResponse.json({ fotoAtualizadaEm: '2026-11-07T12:00:00.000Z' })
      }),
    )
    await renderizar()

    await userEvent.upload(screen.getByLabelText('Escolher foto principal (opcional)', { selector: 'input' }), arquivoPng())
    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
    expect(fotoEnviadaPara).toBe('novo')
  })

  it('avisa no painel quando o estabelecimento foi criado mas a foto falhou', async () => {
    servidor.use(
      http.post(`${API}/estabelecimentos`, () => HttpResponse.json({ id: 'novo' }, { status: 201 })),
      http.patch(`${API}/estabelecimentos/:id/foto`, () => HttpResponse.json({}, { status: 500 })),
    )
    await renderizar()

    await userEvent.upload(screen.getByLabelText('Escolher foto principal (opcional)', { selector: 'input' }), arquivoPng())
    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByText(`Painel em /gestor com o aviso: ${AVISO_FOTO_NAO_SALVA}`)).toBeInTheDocument()
  })

  it('recusa foto em formato inválido', async () => {
    await renderizar()

    await userEvent.upload(
      screen.getByLabelText('Escolher foto principal (opcional)', { selector: 'input' }),
      new File(['gif'], 'foto.gif', { type: 'image/gif' }),
      { applyAccept: false },
    )

    expect(screen.getByRole('alert')).toHaveTextContent('A foto deve ser um arquivo JPG, PNG ou WebP válido.')
  })

  it('mostra no alerta a mensagem da API quando ela recusa os dados', async () => {
    servidor.use(
      http.post(`${API}/estabelecimentos`, () =>
        HttpResponse.json({ message: ['O horário de abertura deve estar no formato HH:MM.'] }, { status: 400 }),
      ),
    )
    await renderizar()

    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByRole('alert')).toHaveTextContent('O horário de abertura deve estar no formato HH:MM.')
    expect(screen.getByRole('button', { name: 'Criar estabelecimento' })).toBeEnabled()
  })

  it('mostra a mensagem genérica quando o cadastro falha por outro motivo', async () => {
    servidor.use(http.post(`${API}/estabelecimentos`, () => HttpResponse.json({}, { status: 500 })))
    await renderizar()

    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar o estabelecimento. Tente novamente.')
  })

  it.each([
    ['Este CNPJ já está cadastrado.', 'CNPJ'],
    ['Este e-mail já está cadastrado.', 'E-mail'],
  ])('mostra "%s" no campo %s', async (mensagem, campo) => {
    servidor.use(http.post(`${API}/estabelecimentos`, () => HttpResponse.json({ message: mensagem }, { status: 409 })))
    await renderizar()

    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByLabelText(campo)).toHaveAccessibleDescription(mensagem)
    expect(screen.getByLabelText(campo)).toHaveFocus()
  })

  it('mostra no alerta e mantém na tela quando o gestor já tem estabelecimento', async () => {
    servidor.use(
      http.post(`${API}/estabelecimentos`, () =>
        HttpResponse.json({ message: 'Você já possui um estabelecimento cadastrado.' }, { status: 409 }),
      ),
    )
    await renderizar()

    await preencherEstabelecimento()
    await criar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Você já possui um estabelecimento cadastrado.')
    expect(screen.getByRole('button', { name: 'Criar estabelecimento' })).toBeEnabled()
    expect(screen.queryByText('Painel em /gestor')).not.toBeInTheDocument()
  })

  it('volta para o painel ao cancelar', async () => {
    await renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
  })
})
