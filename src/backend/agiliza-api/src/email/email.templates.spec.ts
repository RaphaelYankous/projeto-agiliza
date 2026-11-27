import {
  montarEmailAgendamentoCancelado,
  montarEmailAgendamentoCanceladoPeloEstabelecimento,
  montarEmailAgendamentoConcluido,
  montarEmailAgendamentoCriado,
  montarEmailComprovanteResgate,
  montarEmailComprovanteResgateGestor,
  type DadosEmailAgendamento,
  type DadosEmailAgendamentoCanceladoPeloEstabelecimento,
  type DadosEmailAgendamentoConcluido,
  type DadosEmailComprovanteResgate,
  type DadosEmailComprovanteResgateGestor,
} from './email.templates.js';

// 13:00 UTC = 10:00 em Brasília, qualquer que seja o fuso da máquina.
const dados: DadosEmailAgendamento = {
  destinatarioEmail: 'ana@exemplo.com',
  destinatarioNome: 'Ana',
  servicoNome: 'Corte Degradê',
  profissionalNome: 'Carlos',
  estabelecimentoNome: 'Barbearia Central',
  dataHoraInicio: new Date('2030-10-21T13:00:00Z'),
};

const dadosConcluido: DadosEmailAgendamentoConcluido = {
  destinatarioEmail: 'ana@exemplo.com',
  destinatarioNome: 'Ana',
  servicoNome: 'Corte Degradê',
  estabelecimentoNome: 'Barbearia Central',
  dataHoraInicio: new Date('2030-10-21T13:00:00Z'),
  linkAvaliacao: 'http://localhost:5173/cliente/agendamentos/agend-1/avaliar',
};

const dadosResgate: DadosEmailComprovanteResgate = {
  destinatarioEmail: 'ana@exemplo.com',
  destinatarioNome: 'Ana',
  estabelecimentoNome: 'Barbearia Central',
  servicoNome: 'Corte Degradê',
  desconto: 50,
  pontosGastos: 200,
  dataHora: new Date('2030-10-21T13:00:00Z'),
  saldoRestante: 25,
};

describe('email.templates', () => {
  it('monta o e-mail de agendamento criado com os dados do atendimento', () => {
    const email = montarEmailAgendamentoCriado(dados);

    expect(email.assunto).toBe('Agendamento realizado - Agiliza');
    expect(email.texto).toContain('Olá, Ana!');
    expect(email.texto).toContain('Barbearia Central');
    expect(email.texto).toContain('Corte Degradê');
    expect(email.texto).toContain('Carlos');
    expect(email.texto).toContain('10:00');
    expect(email.texto).toContain('realizado com sucesso');
    expect(email.html).toContain('<strong>Serviço:</strong> Corte Degradê');
  });

  it('monta o e-mail de agendamento cancelado com texto diferente do de criado', () => {
    const criado = montarEmailAgendamentoCriado(dados);
    const cancelado = montarEmailAgendamentoCancelado(dados);

    expect(cancelado.assunto).toBe('Agendamento cancelado - Agiliza');
    expect(cancelado.texto).toContain('foi cancelado');
    expect(cancelado.texto).not.toBe(criado.texto);
    expect(cancelado.texto).toContain('Barbearia Central');
  });

  it('monta o e-mail de cancelamento pelo estabelecimento com contato e escape HTML', () => {
    const dadosEstabelecimento: DadosEmailAgendamentoCanceladoPeloEstabelecimento = {
      ...dados,
      estabelecimentoNome: 'Salão "A&B"',
      estabelecimentoTelefone: '31999990000',
      estabelecimentoEmail: 'contato@barbearia.com',
    };
    const email = montarEmailAgendamentoCanceladoPeloEstabelecimento(dadosEstabelecimento);

    expect(email.assunto).toBe('Agendamento cancelado pelo estabelecimento - Agiliza');
    expect(email.texto).toContain('Seu agendamento de Corte Degradê em');
    expect(email.texto).toContain('foi cancelado pelo estabelecimento.');
    expect(email.texto).toContain('10:00');
    expect(email.texto).toContain('31999990000');
    expect(email.texto).toContain('contato@barbearia.com');
    expect(email.html).toContain('Salão &quot;A&amp;B&quot;');
    expect(email.html).toContain('<strong>Telefone:</strong> 31999990000');
    expect(email.html).toContain('<strong>E-mail:</strong> contato@barbearia.com');
  });

  it('escapa HTML nos nomes para não injetar marcação no e-mail', () => {
    const email = montarEmailAgendamentoCriado({
      ...dados,
      destinatarioNome: '<script>alert(1)</script>',
      estabelecimentoNome: 'Salão "A&B"',
    });

    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(email.html).toContain('Salão &quot;A&amp;B&quot;');
  });

  it('monta o e-mail de agendamento concluído com pontos ganhos, saldo e convite para avaliar', () => {
    const email = montarEmailAgendamentoConcluido({
      ...dadosConcluido,
      pontosGanhos: 15,
      saldoPontos: 45,
    });

    expect(email.assunto).toBe('Atendimento concluído - Agiliza');
    expect(email.texto).toContain('Olá, Ana!');
    expect(email.texto).toContain('Barbearia Central');
    expect(email.texto).toContain('Corte Degradê');
    expect(email.texto).toContain('10:00');
    expect(email.texto).toContain('15 pontos');
    expect(email.texto).toContain('45 pontos');
    expect(email.texto).toContain('Caso ainda não tenha avaliado o atendimento,');
    expect(email.texto).toContain(dadosConcluido.linkAvaliacao);
    expect(email.html).toContain('<strong>15 pontos</strong>');
    expect(email.html).toContain('<strong>45 pontos</strong>');
    expect(email.html).toContain(`href="${dadosConcluido.linkAvaliacao}"`);
  });

  it('monta o e-mail de agendamento concluído sem o trecho de pontos quando não há pontos', () => {
    const email = montarEmailAgendamentoConcluido(dadosConcluido);

    expect(email.assunto).toBe('Atendimento concluído - Agiliza');
    expect(email.texto).toContain('Barbearia Central');
    expect(email.texto).toContain('Corte Degradê');
    expect(email.texto).toContain('Caso ainda não tenha avaliado o atendimento,');
    expect(email.texto).toContain(dadosConcluido.linkAvaliacao);
    expect(email.texto).not.toContain('pontos de fidelidade');
    expect(email.html).not.toContain('pontos de fidelidade');
  });

  it('monta o comprovante de resgate com todos os dados e a instrução para apresentar no balcão', () => {
    const email = montarEmailComprovanteResgate(dadosResgate);

    expect(email.assunto).toBe('Comprovante de resgate de fidelidade - Agiliza');
    expect(email.texto).toContain('Barbearia Central');
    expect(email.texto).toContain('Corte Degradê');
    expect(email.texto).toContain('Desconto: 50%');
    expect(email.texto).toContain('Pontos gastos: 200');
    expect(email.texto).toContain('Saldo restante: 25 pontos');
    expect(email.texto).toContain('Apresente este comprovante no balcão.');
    expect(email.html).toContain('<strong>Desconto:</strong> 50%');
  });

  it('monta o aviso de resgate para o gestor com os dados do cliente, sem a instrução do balcão', () => {
    const dadosGestor: DadosEmailComprovanteResgateGestor = {
      ...dadosResgate,
      destinatarioEmail: 'gestor@exemplo.com',
      destinatarioNome: 'Carlos Gestor',
      clienteNome: '<Ana>',
      clienteEmail: 'ana@exemplo.com',
    };
    const email = montarEmailComprovanteResgateGestor(dadosGestor);

    expect(email.assunto).toBe('Resgate de fidelidade realizado - Agiliza');
    expect(email.texto).toContain('Olá, Carlos Gestor!');
    expect(email.texto).toContain('O cliente <Ana> resgatou um prêmio.');
    expect(email.texto).toContain('Cliente: <Ana>');
    expect(email.texto).toContain('E-mail do cliente: ana@exemplo.com');
    expect(email.texto).toContain('Corte Degradê');
    expect(email.texto).toContain('Saldo restante do cliente: 25 pontos');
    expect(email.html).toContain('&lt;Ana&gt;');
    expect(email.html).not.toContain('<Ana>');
    expect(email.texto).not.toContain('Seu resgate foi confirmado.');
    expect(email.texto).not.toContain('Apresente este comprovante no balcão.');
    expect(email.html).not.toContain('Apresente este comprovante no balcão.');
  });
});
