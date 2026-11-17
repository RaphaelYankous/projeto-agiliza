import {
  montarEmailAgendamentoCancelado,
  montarEmailAgendamentoConcluido,
  montarEmailAgendamentoCriado,
  type DadosEmailAgendamento,
  type DadosEmailAgendamentoConcluido,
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
});
