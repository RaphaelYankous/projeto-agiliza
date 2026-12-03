// Popula o banco local com dados de demonstração (estabelecimentos, equipe, clientes,
// agendamentos dos últimos 90 dias, avaliações, favoritos e notificações).
// Uso: node scripts/seed-demo.mjs   (rode `npm run migration:run` antes)
// Todas as contas criadas usam a senha Demo@1234 e e-mails *@demo.agiliza.com.
// Rodar de novo não duplica: se o gestor demo já existe, o script só avisa e sai.
process.env.TZ = 'America/Sao_Paulo'

import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import mysql from 'mysql2/promise'

const SENHA = 'Demo@1234'
const env = Object.fromEntries(
  readFileSync(fileURLToPath(new URL('../src/config/development.env', import.meta.url)), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)

const db = await mysql.createConnection({
  host: env.DB_HOST,
  port: Number(env.DB_PORT),
  user: env.DB_USERNAME,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  timezone: 'local',
})

const [[ja]] = await db.query("SELECT COUNT(*) n FROM usuarios WHERE email LIKE '%@demo.agiliza.com'")
if (ja.n > 0) {
  console.log('Os dados de demonstração já existem. Nada foi alterado.')
  process.exit(0)
}

await mongoose.connect(env.MONGODB_URI)
const avaliacoes = mongoose.connection.collection('avaliacoes')
const vinculos = mongoose.connection.collection('avaliacoes_vinculos')

// ---------- utilidades ----------
let semente = 20260
const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647)
const sorteia = (v) => v[Math.floor(rnd() * v.length)]
const entre = (a, b) => a + Math.floor(rnd() * (b - a + 1))
const pad = (n) => String(n).padStart(2, '0')
const fmt = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`
const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
let contador = 0
const cpf = () => String(30000000000 + ++contador * 7919).padStart(11, '0')
const hash = await bcrypt.hash(SENHA, 10)

async function criarUsuario(perfil, nome, sobrenome, email) {
  const id = randomUUID()
  await db.query(
    'INSERT INTO usuarios (id, perfil, email, nome, sobrenome, cpf, telefone, senha) VALUES (?,?,?,?,?,?,?,?)',
    [id, perfil, email, nome, sobrenome, cpf(), `(31) 9${entre(1000, 9999)}-${entre(1000, 9999)}`, hash],
  )
  return id
}

// ---------- estabelecimentos ----------
const modelos = [
  {
    gestor: ['Marina', 'Albuquerque', 'marina'],
    nome: 'Studio Marina Albuquerque',
    categoria: 'cabelo',
    endereco: 'Rua da Bahia, 1148 - Centro, Belo Horizonte - MG',
    lat: -19.9227, lng: -43.9386,
    descricao: 'Salão especializado em coloração, cortes e tratamentos capilares no coração de BH.',
    abre: '09:00', fecha: '19:00', fidelidade: true,
    servicos: [
      ['Corte feminino', 8500, 60, 'Corte com lavagem e finalização.', 8],
      ['Coloração', 18000, 120, 'Coloração completa com produtos profissionais.', 18],
      ['Escova modelada', 6000, 45, 'Escova com modelagem e finalização.', 6],
      ['Hidratação profunda', 9000, 60, 'Tratamento de reconstrução e brilho.', 9],
      ['Mechas', 32000, 180, 'Mechas ou luzes com matização.', 32],
    ],
    equipe: ['Camila Rocha', 'Fernanda Lima', 'Bruno Teixeira'],
  },
  {
    gestor: ['Ricardo', 'Barros', 'ricardo'],
    nome: 'Barbearia Dom Ricardo',
    categoria: 'barba',
    endereco: 'Av. Afonso Pena, 2900 - Funcionários, Belo Horizonte - MG',
    lat: -19.9381, lng: -43.9302,
    descricao: 'Barbearia clássica: corte, barba na navalha e toalha quente, com cerveja gelada.',
    abre: '09:00', fecha: '20:00', fidelidade: true,
    servicos: [
      ['Corte masculino', 5000, 40, 'Corte na máquina ou tesoura.', 5],
      ['Barba na navalha', 4000, 30, 'Barba com toalha quente e finalização.', 4],
      ['Corte + barba', 8500, 70, 'Combo completo.', 9],
      ['Pigmentação de barba', 6000, 40, 'Preenchimento e cobertura de falhas.', 6],
      ['Sobrancelha', 2000, 15, 'Design com navalha.', 2],
    ],
    equipe: ['Diego Martins', 'Thiago Pereira', 'Lucas Moreira'],
  },
  {
    gestor: ['Larissa', 'Campos', 'larissa'],
    nome: 'Espaço Larissa Nails & Beauty',
    categoria: 'unhas',
    endereco: 'Rua Pernambuco, 1000 - Savassi, Belo Horizonte - MG',
    lat: -19.9358, lng: -43.9334,
    descricao: 'Manicure, pedicure e alongamento em gel, com ambiente acolhedor e atendimento com hora marcada.',
    abre: '08:00', fecha: '18:00', fidelidade: false,
    servicos: [
      ['Manicure', 3500, 45, 'Esmaltação tradicional ou em gel.', 0],
      ['Pedicure', 4000, 50, 'Cuidado completo dos pés.', 0],
      ['Alongamento em gel', 14000, 120, 'Alongamento com acabamento natural.', 0],
      ['Spa dos pés', 7000, 60, 'Esfoliação, hidratação e massagem.', 0],
    ],
    equipe: ['Patrícia Gomes', 'Aline Duarte'],
  },
  {
    gestor: ['Sofia', 'Mendes', 'sofia'],
    nome: 'Clínica Sofia Estética',
    categoria: 'estetica',
    endereco: 'Rua Sergipe, 800 - Savassi, Belo Horizonte - MG',
    lat: -19.9402, lng: -43.9348,
    descricao: 'Estética facial e corporal, drenagem, limpeza de pele e maquiagem para eventos.',
    abre: '09:00', fecha: '18:00', fidelidade: true,
    servicos: [
      ['Limpeza de pele', 12000, 75, 'Limpeza profunda com extração e máscara.', 12],
      ['Drenagem linfática', 11000, 60, 'Sessão de drenagem manual.', 11],
      ['Maquiagem social', 15000, 60, 'Maquiagem completa para eventos.', 15],
      ['Design de sobrancelhas', 4500, 30, 'Design com henna.', 4],
    ],
    equipe: ['Juliana Prado', 'Renata Souza'],
  },
]

const comentariosBons = [
  'Atendimento impecável, saí super satisfeito(a)!',
  'Ambiente agradável e profissionais muito atenciosos.',
  'Pontualidade e capricho no resultado. Voltarei com certeza.',
  'Melhor lugar da região, recomendo demais.',
  'Ficou exatamente como eu queria. Nota 10!',
  'Equipe simpática e trabalho de qualidade.',
  'Adorei o resultado e o cuidado em cada detalhe.',
]
const comentariosMedios = [
  'Bom atendimento, mas tive que esperar um pouco.',
  'O resultado foi bom, só achei o preço um pouco alto.',
  'Gostei, mas o ambiente estava um pouco cheio.',
]
const comentariosRuins = ['Atrasaram bastante o meu horário.', 'Esperava mais pelo valor cobrado.']
const respostas = [
  'Obrigado pelo carinho! Esperamos você de volta em breve.',
  'Ficamos muito felizes com seu comentário, volte sempre!',
  'Agradecemos o feedback, já estamos ajustando isso.',
]

// ---------- clientes ----------
const nomesClientes = [
  ['Ana', 'Beatriz Silva'], ['Carlos', 'Eduardo Santos'], ['Mariana', 'Costa'], ['Pedro', 'Henrique Alves'],
  ['Juliana', 'Ferreira'], ['Rafael', 'Oliveira'], ['Camila', 'Ribeiro'], ['Gustavo', 'Nunes'],
  ['Isabela', 'Cardoso'], ['Felipe', 'Araújo'], ['Letícia', 'Barbosa'], ['Vinícius', 'Carvalho'],
]
const clientes = []
for (const [i, [nome, sobrenome]] of nomesClientes.entries()) {
  const usuarioId = await criarUsuario('cliente', nome, sobrenome, `cliente${i + 1}@demo.agiliza.com`)
  const id = randomUUID()
  await db.query('INSERT INTO clientes (id, usuario_id) VALUES (?,?)', [id, usuarioId])
  clientes.push({ id, usuarioId, nome })
}

// ---------- montagem ----------
const agora = new Date()
const resumo = []

for (const m of modelos) {
  const gestorUsuario = await criarUsuario('gestor', m.gestor[0], m.gestor[1], `${m.gestor[2]}@demo.agiliza.com`)
  await db.query('INSERT INTO gestores (usuario_id) VALUES (?)', [gestorUsuario])

  const estId = randomUUID()
  const dias = DIAS.slice(1, 7) // segunda a sábado
  await db.query(
    `INSERT INTO estabelecimentos (id, nome, razao_social, cnpj, email, endereco, latitude, longitude, telefone,
      descricao, fidelidade, categoria, horario_abertura, horario_fechamento, dias_funcionamento, gestor_id)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [estId, m.nome, `${m.nome} LTDA`, String(10000000000000 + ++contador * 104729).slice(0, 14),
      `contato.${m.gestor[2]}@demo.agiliza.com`, m.endereco, m.lat, m.lng, '(31) 3333-' + entre(1000, 9999),
      m.descricao, m.fidelidade, m.categoria, m.abre, m.fecha, JSON.stringify(dias), gestorUsuario],
  )

  const servicos = []
  for (const [nome, preco, duracao, descricao, pontos] of m.servicos) {
    const id = randomUUID()
    await db.query(
      'INSERT INTO servicos (id, nome, preco, descricao, duracao, ponto_fidelidade, estabelecimento_id) VALUES (?,?,?,?,?,?,?)',
      [id, nome, preco, descricao, duracao, m.fidelidade ? pontos : 0, estId],
    )
    servicos.push({ id, nome, preco, duracao })
  }

  const equipe = []
  for (const [i, completo] of m.equipe.entries()) {
    const [nome, ...resto] = completo.split(' ')
    const usuarioId = await criarUsuario('profissional', nome, resto.join(' '), `${m.gestor[2]}.prof${i + 1}@demo.agiliza.com`)
    const id = randomUUID()
    await db.query('INSERT INTO profissionais (id, usuario_id, estabelecimento_id) VALUES (?,?,?)', [id, usuarioId, estId])
    for (const s of servicos) {
      await db.query('INSERT INTO profissional_servicos (profissional_id, servico_id) VALUES (?,?)', [id, s.id])
    }
    for (let d = 1; d <= 6; d++) {
      await db.query(
        'INSERT INTO disponibilidades_profissional (id, profissional_id, dia_semana, hora_inicio, hora_fim, ativo) VALUES (?,?,?,?,?,1)',
        [randomUUID(), id, d, m.abre, m.fecha],
      )
    }
    equipe.push({ id, usuarioId, completo, peso: 1 + (i === 0 ? 1 : 0) })
  }

  // Agendamentos: 90 dias atrás até 10 dias à frente, segunda a sábado, sem sobreposição por profissional.
  const ocupado = new Set()
  const [hAb] = m.abre.split(':').map(Number)
  const [hFe] = m.fecha.split(':').map(Number)
  const concluidos = []
  let total = 0
  for (let dia = -90; dia <= 10; dia++) {
    const base = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + dia)
    if (base.getDay() === 0) continue
    // Mais movimento em fim de semana e sexta, e crescimento suave ao longo do tempo.
    const fator = (base.getDay() >= 5 ? 1.5 : 1) * (0.7 + (dia + 90) / 300)
    const qtd = Math.round((3 + rnd() * 3) * fator * (equipe.length / 2.5))
    for (let k = 0; k < qtd; k++) {
      const prof = sorteia(equipe.flatMap((p) => Array(p.peso).fill(p)))
      const serv = sorteia(servicos)
      const inicio = new Date(base)
      inicio.setHours(entre(hAb, hFe - 3), sorteia([0, 30]), 0, 0)
      const fim = new Date(inicio.getTime() + serv.duracao * 60000)
      if (fim.getHours() * 60 + fim.getMinutes() > hFe * 60 || fim.getDate() !== inicio.getDate()) continue
      const chave = (t) => `${prof.id}|${t}`
      const slots = []
      for (let t = inicio.getTime(); t < fim.getTime(); t += 30 * 60000) slots.push(chave(t))
      if (slots.some((s) => ocupado.has(s))) continue
      slots.forEach((s) => ocupado.add(s))

      const cliente = sorteia(clientes)
      let status
      if (inicio > agora) status = 0
      else {
        const r = rnd()
        status = r < 0.82 ? 2 : r < 0.92 ? 3 : 4
      }
      const id = randomUUID()
      await db.query(
        `INSERT INTO agendamentos (id, cliente_id, profissional_id, servico_id, status, data_hora_inicio, data_hora_fim,
          pontos_processados_em, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [id, cliente.id, prof.id, serv.id, status, fmt(inicio), fmt(fim), status === 2 && m.fidelidade ? fmt(fim) : null,
          fmt(new Date(inicio.getTime() - entre(1, 6) * 86400000)), fmt(status === 0 ? inicio : fim)],
      )
      total++
      if (status === 2) concluidos.push({ id, cliente, prof, inicio })
    }
  }

  // Avaliações (≈65% dos atendimentos concluídos), com resposta do gestor em parte delas.
  let nAval = 0
  for (const a of concluidos) {
    if (rnd() > 0.65) continue
    const r = rnd()
    const nota = r < 0.55 ? 5 : r < 0.85 ? 4 : r < 0.94 ? 3 : r < 0.98 ? 2 : 1
    const comentario = rnd() < 0.8 ? sorteia(nota >= 4 ? comentariosBons : nota === 3 ? comentariosMedios : comentariosRuins) : undefined
    const criada = new Date(a.inicio.getTime() + entre(1, 48) * 3600000)
    const doc = {
      clienteId: a.cliente.id, profissionalId: a.prof.id, agendamentoId: a.id, nota,
      ...(comentario && { comentario }), createdAt: criada, updatedAt: criada, __v: 0,
    }
    if (comentario && rnd() < 0.45) {
      doc.resposta = sorteia(respostas)
      doc.respondidaEm = new Date(criada.getTime() + entre(2, 30) * 3600000)
    }
    const { insertedId } = await avaliacoes.insertOne(doc)
    await vinculos.insertOne({
      agendamentoId: a.id, clienteId: a.cliente.id, avaliacaoId: String(insertedId),
      createdAt: criada, updatedAt: criada, __v: 0,
    })
    nAval++
  }

  // Fidelidade: pontos acumulados por cliente
  if (m.fidelidade) {
    const pontos = new Map()
    for (const a of concluidos) pontos.set(a.cliente.id, (pontos.get(a.cliente.id) ?? 0) + entre(5, 12))
    for (const [clienteId, p] of pontos) {
      await db.query('INSERT INTO cliente_estabelecimentos (cliente_id, estabelecimento_id, pontos) VALUES (?,?,?)', [clienteId, estId, p])
    }
  }

  // Favoritos: 5 a 8 clientes por estabelecimento
  for (const c of [...clientes].sort(() => rnd() - 0.5).slice(0, entre(5, 8))) {
    await db.query('INSERT INTO favoritos (id, cliente_id, estabelecimento_id) VALUES (?,?,?)', [randomUUID(), c.id, estId])
  }

  // Notificações do gestor
  const notas = [
    ['agendamento_criado', 'Novo agendamento', 'Um cliente marcou um horário para amanhã.', 2],
    ['avaliacao_recebida', 'Nova avaliação', 'Você recebeu uma avaliação de 5 estrelas.', 20],
    ['agendamento_cancelado', 'Agendamento cancelado', 'Um cliente cancelou o horário de hoje.', 50],
    ['agendamento_criado', 'Novo agendamento', 'Um cliente marcou um horário para sexta-feira.', 1500],
    ['avaliacao_recebida', 'Nova avaliação', 'Você recebeu uma avaliação de 4 estrelas.', 3000],
  ]
  for (const [i, [tipo, titulo, mensagem, minutos]] of notas.entries()) {
    await db.query(
      'INSERT INTO notificacoes (id, usuario_id, tipo, titulo, mensagem, lida, created_at) VALUES (?,?,?,?,?,?,?)',
      [randomUUID(), gestorUsuario, tipo, titulo, mensagem, i >= 3, fmt(new Date(agora.getTime() - minutos * 60000))],
    )
  }

  resumo.push({ estabelecimento: m.nome, email: `${m.gestor[2]}@demo.agiliza.com`, agendamentos: total, avaliacoes: nAval })
}

// Notificações dos clientes (as mais recentes ficam não lidas)
for (const c of clientes) {
  const itens = [
    ['lembrete', 'Lembrete de agendamento', 'Seu horário é amanhã. Até lá!', 90, false],
    ['agendamento_criado', 'Agendamento confirmado', 'Seu horário foi marcado com sucesso.', 400, false],
    ['resposta_avaliacao', 'O estabelecimento respondeu', 'Sua avaliação recebeu uma resposta.', 2900, true],
  ]
  for (const [tipo, titulo, mensagem, minutos, lida] of itens) {
    await db.query(
      'INSERT INTO notificacoes (id, usuario_id, tipo, titulo, mensagem, lida, created_at) VALUES (?,?,?,?,?,?,?)',
      [randomUUID(), c.usuarioId, tipo, titulo, mensagem, lida, fmt(new Date(agora.getTime() - minutos * 60000))],
    )
  }
}

console.log(`\nSenha de todas as contas: ${SENHA}\n`)
console.table(resumo)
console.log('Clientes: cliente1@demo.agiliza.com até cliente12@demo.agiliza.com')
console.log('Profissionais: <gestor>.prof1@demo.agiliza.com (ex.: marina.prof1@demo.agiliza.com)')
await db.end()
await mongoose.disconnect()
