import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { arquivoPng, estabelecimentoGestor } from '../../test/dados'
import { PaginaAtual, renderizarComRotas } from '../../test/renderizar'
import { API, meuEstabelecimento, servidor } from '../../test/servidor'
import { EditarEstabelecimento } from './EditarEstabelecimento'

async function renderizar(estabelecimento: ReturnType<typeof estabelecimentoGestor> = estabelecimentoGestor()) {
  servidor.use(meuEstabelecimento(estabelecimento))
  abrir()
  await screen.findByRole('button', { name: 'Salvar alterações' })
}

function abrir() {
  return renderizarComRotas(
    <>
      <Route path="/gestor/editar-estabelecimento" element={<EditarEstabelecimento />} />
      <Route path="/gestor" element={<PaginaAtual nome="Painel" />} />
      <Route path="/gestor/criar-estabelecimento" element={<PaginaAtual nome="Cadastro" />} />
    </>,
    { rota: '/gestor/editar-estabelecimento' },
  )
}

const salvar = () => userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

describe('Tela Editar estabelecimento', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:previa')
    URL.revokeObjectURL = vi.fn()
  })

  it('mostra "Carregando…" enquanto busca o estabelecimento do gestor', async () => {
    servidor.use(meuEstabelecimento(estabelecimentoGestor()))
    abrir()

    expect(screen.getByRole('heading', { name: 'Editar Estabelecimento' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Carregando…')
    expect(await screen.findByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('aberta direto pela URL, preenche o formulário com os dados da API e mostra a foto atual', async () => {
    await renderizar(estabelecimentoGestor({ fotoAtualizadaEm: '2026-11-07T12:00:00.000Z' }))

    expect(screen.getByRole('heading', { name: 'Editar Estabelecimento' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nome fantasia')).toHaveValue('Barbearia do Pedro')
    expect(screen.getByLabelText('Latitude')).toHaveValue('-19.92')
    expect(screen.getByLabelText('CNPJ')).toHaveValue('11.222.333/0001-81')
    expect(screen.getByLabelText('Telefone')).toHaveValue('(31) 98888-1001')
    expect(screen.getByLabelText('Horário de abertura')).toHaveValue('09:00')
    expect(screen.getByLabelText('Horário de fechamento')).toHaveValue('19:00')
    expect(screen.getByRole('radio', { name: 'Sim' })).toBeChecked()
    expect(screen.getByLabelText('Descrição (opcional)')).toHaveValue('Cortes clássicos.')
    expect(screen.getByRole('checkbox', { name: 'Segunda' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Domingo' })).not.toBeChecked()
    expect(screen.getByRole('img', { name: 'Prévia da foto principal do estabelecimento' })).toHaveAttribute(
      'src',
      expect.stringContaining('/estabelecimentos/est-1/foto?v='),
    )
    expect(screen.getByRole('button', { name: 'Trocar foto principal' })).toBeInTheDocument()
  })

  it('salva todos os campos, com horários sem segundos, e volta para o painel', async () => {
    let corpo: Record<string, unknown> | undefined
    servidor.use(
      http.patch(`${API}/estabelecimentos/est-1`, async ({ request }) => {
        corpo = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ id: 'est-1' })
      }),
    )
    await renderizar()

    await userEvent.clear(screen.getByLabelText('Nome fantasia'))
    await userEvent.type(screen.getByLabelText('Nome fantasia'), 'Barbearia Renovada')
    await salvar()

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
    expect(corpo).toEqual({
      nome: 'Barbearia Renovada',
      razaoSocial: 'Pedro Dias Barbearia LTDA',
      cnpj: '11222333000181',
      email: 'contato@barbearia.com',
      endereco: 'Av. Afonso Pena, 1500',
      latitude: -19.92,
      longitude: -43.94,
      telefone: '31988881001',
      horarioAbertura: '09:00',
      horarioFechamento: '19:00',
      diasFuncionamento: ['segunda', 'terca'],
      fidelidade: true,
      descricao: 'Cortes clássicos.',
    })
  })

  it('troca a foto antes de salvar os dados', async () => {
    const ordem: string[] = []
    servidor.use(
      http.patch(`${API}/estabelecimentos/est-1/foto`, () => {
        ordem.push('foto')
        return HttpResponse.json({ fotoAtualizadaEm: '2026-11-08T12:00:00.000Z' })
      }),
      http.patch(`${API}/estabelecimentos/est-1`, () => {
        ordem.push('dados')
        return HttpResponse.json({ id: 'est-1' })
      }),
    )
    await renderizar()

    await userEvent.upload(screen.getByLabelText('Escolher foto principal (opcional)', { selector: 'input' }), arquivoPng())
    await salvar()

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
    expect(ordem).toEqual(['foto', 'dados'])
  })

  it('não salva os dados quando a foto é recusada e mostra o motivo no campo', async () => {
    servidor.use(
      http.patch(`${API}/estabelecimentos/est-1/foto`, () =>
        HttpResponse.json({ message: 'A foto deve ser um arquivo JPG, PNG ou WebP válido.' }, { status: 400 }),
      ),
    )
    await renderizar()

    await userEvent.upload(screen.getByLabelText('Escolher foto principal (opcional)', { selector: 'input' }), arquivoPng())
    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent('A foto deve ser um arquivo JPG, PNG ou WebP válido.')
    expect(screen.getByRole('button', { name: 'Escolher foto principal (opcional)' })).toBeInTheDocument()
  })

  it('mostra no alerta a mensagem da API quando ela recusa as alterações', async () => {
    servidor.use(
      http.patch(`${API}/estabelecimentos/est-1`, () =>
        HttpResponse.json({ message: 'O fechamento deve ser depois da abertura.' }, { status: 400 }),
      ),
    )
    await renderizar()

    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent('O fechamento deve ser depois da abertura.')
  })

  it('mostra a mensagem genérica quando a edição falha por outro motivo', async () => {
    servidor.use(http.patch(`${API}/estabelecimentos/est-1`, () => HttpResponse.json({}, { status: 500 })))
    await renderizar()

    await salvar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar o estabelecimento. Tente novamente.')
  })

  it.each([
    ['Este CNPJ já está cadastrado.', 'CNPJ'],
    ['Este e-mail já está cadastrado.', 'E-mail'],
  ])('mostra "%s" no campo %s', async (mensagem, campo) => {
    servidor.use(
      http.patch(`${API}/estabelecimentos/est-1`, () => HttpResponse.json({ message: mensagem }, { status: 409 })),
    )
    await renderizar()

    await salvar()

    expect(await screen.findByLabelText(campo)).toHaveAccessibleDescription(mensagem)
    expect(screen.getByLabelText(campo)).toHaveFocus()
  })

  it('leva ao cadastro quando o gestor não tem estabelecimento', async () => {
    servidor.use(meuEstabelecimento(null))
    abrir()

    expect(await screen.findByText(/^Cadastro em \/gestor\/criar-estabelecimento/)).toBeInTheDocument()
  })

  it('mostra a mensagem de erro sem formulário quando a consulta falha', async () => {
    servidor.use(http.get(`${API}/estabelecimentos/meu`, () => HttpResponse.json({}, { status: 500 })))
    abrir()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde.',
    )
    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument()
  })

  it('volta para o painel ao cancelar', async () => {
    await renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(await screen.findByText('Painel em /gestor')).toBeInTheDocument()
  })
})
