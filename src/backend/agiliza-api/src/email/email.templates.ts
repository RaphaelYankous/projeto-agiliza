export interface DadosEmailAgendamento {
  destinatarioEmail: string;
  destinatarioNome: string;
  servicoNome: string;
  profissionalNome: string;
  estabelecimentoNome: string;
  dataHoraInicio: Date;
}

export interface DadosEmailAgendamentoCanceladoPeloEstabelecimento extends DadosEmailAgendamento {
  estabelecimentoTelefone: string;
  estabelecimentoEmail: string;
}

export interface DadosEmailAgendamentoConcluido {
  destinatarioEmail: string;
  destinatarioNome: string;
  servicoNome: string;
  estabelecimentoNome: string;
  dataHoraInicio: Date;
  linkAvaliacao: string;
  pontosGanhos?: number;
  saldoPontos?: number;
}

export interface DadosEmailRecuperacaoSenha {
  destinatarioEmail: string;
  destinatarioNome: string;
  linkRedefinicao: string;
}

export interface DadosEmailComprovanteResgate {
  destinatarioEmail: string;
  destinatarioNome: string;
  estabelecimentoNome: string;
  servicoNome: string;
  desconto: number;
  pontosGastos: number;
  dataHora: Date;
  saldoRestante: number;
}

export interface DadosEmailComprovanteResgateGestor extends DadosEmailComprovanteResgate {
  clienteNome: string;
  clienteEmail: string;
}

export interface ConteudoEmail {
  assunto: string;
  texto: string;
  html: string;
}

// Nomes vêm do banco (cadastrados por usuários), então são escapados antes de entrar no HTML.
function escaparHtml(valor: string): string {
  return valor
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatarDataHora(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(data);
}

function montarEmail(
  dados: DadosEmailAgendamento,
  assunto: string,
  mensagem: string,
): ConteudoEmail {
  const dataHora = formatarDataHora(dados.dataHoraInicio);

  const linhas = [
    `Olá, ${dados.destinatarioNome}!`,
    '',
    mensagem,
    '',
    `Estabelecimento: ${dados.estabelecimentoNome}`,
    `Serviço: ${dados.servicoNome}`,
    `Profissional: ${dados.profissionalNome}`,
    `Data e horário: ${dataHora}`,
    '',
    'Equipe Agiliza',
  ];

  const html = `<p>Olá, ${escaparHtml(dados.destinatarioNome)}!</p>
<p>${escaparHtml(mensagem)}</p>
<ul>
  <li><strong>Estabelecimento:</strong> ${escaparHtml(dados.estabelecimentoNome)}</li>
  <li><strong>Serviço:</strong> ${escaparHtml(dados.servicoNome)}</li>
  <li><strong>Profissional:</strong> ${escaparHtml(dados.profissionalNome)}</li>
  <li><strong>Data e horário:</strong> ${escaparHtml(dataHora)}</li>
</ul>
<p>Equipe Agiliza</p>`;

  return { assunto, texto: linhas.join('\n'), html };
}

export function montarEmailAgendamentoCriado(dados: DadosEmailAgendamento): ConteudoEmail {
  return montarEmail(
    dados,
    'Agendamento realizado - Agiliza',
    'Seu agendamento foi realizado com sucesso. Confira os detalhes abaixo.',
  );
}

export function montarEmailAgendamentoCancelado(dados: DadosEmailAgendamento): ConteudoEmail {
  return montarEmail(
    dados,
    'Agendamento cancelado - Agiliza',
    'Seu agendamento foi cancelado. O horário abaixo ficou livre novamente.',
  );
}

export function montarEmailAgendamentoCanceladoPeloEstabelecimento(
  dados: DadosEmailAgendamentoCanceladoPeloEstabelecimento,
): ConteudoEmail {
  const assunto = 'Agendamento cancelado pelo estabelecimento - Agiliza';
  const dataHora = formatarDataHora(dados.dataHoraInicio);
  const mensagem = `Seu agendamento de ${dados.servicoNome} em ${dataHora} foi cancelado pelo estabelecimento.`;

  const linhas = [
    `Olá, ${dados.destinatarioNome}!`,
    '',
    mensagem,
    '',
    `Estabelecimento: ${dados.estabelecimentoNome}`,
    `Serviço: ${dados.servicoNome}`,
    `Profissional: ${dados.profissionalNome}`,
    `Data e horário: ${dataHora}`,
    '',
    'Para mais informações ou para remarcar, entre em contato com o estabelecimento:',
    `Telefone: ${dados.estabelecimentoTelefone}`,
    `E-mail: ${dados.estabelecimentoEmail}`,
    '',
    'Equipe Agiliza',
  ];

  const html = `<p>Olá, ${escaparHtml(dados.destinatarioNome)}!</p>
<p>${escaparHtml(mensagem)}</p>
<ul>
  <li><strong>Estabelecimento:</strong> ${escaparHtml(dados.estabelecimentoNome)}</li>
  <li><strong>Serviço:</strong> ${escaparHtml(dados.servicoNome)}</li>
  <li><strong>Profissional:</strong> ${escaparHtml(dados.profissionalNome)}</li>
  <li><strong>Data e horário:</strong> ${escaparHtml(dataHora)}</li>
</ul>
<p>Para mais informações ou para remarcar, entre em contato com o estabelecimento:</p>
<ul>
  <li><strong>Telefone:</strong> ${escaparHtml(dados.estabelecimentoTelefone)}</li>
  <li><strong>E-mail:</strong> ${escaparHtml(dados.estabelecimentoEmail)}</li>
</ul>
<p>Equipe Agiliza</p>`;

  return { assunto, texto: linhas.join('\n'), html };
}

export function montarEmailAgendamentoConcluido(
  dados: DadosEmailAgendamentoConcluido,
): ConteudoEmail {
  const assunto = 'Atendimento concluído - Agiliza';
  const dataHora = formatarDataHora(dados.dataHoraInicio);
  const temPontos = typeof dados.pontosGanhos === 'number' && dados.pontosGanhos > 0;
  const saldo = dados.saldoPontos ?? dados.pontosGanhos ?? 0;

  const linhas = [
    `Olá, ${dados.destinatarioNome}!`,
    '',
    'Obrigado pela visita! Seu atendimento foi concluído.',
    '',
    `Estabelecimento: ${dados.estabelecimentoNome}`,
    `Serviço: ${dados.servicoNome}`,
    `Data e horário: ${dataHora}`,
  ];

  if (temPontos) {
    linhas.push(
      '',
      `Você ganhou ${dados.pontosGanhos} pontos de fidelidade neste atendimento. Seu saldo em ${dados.estabelecimentoNome} é de ${saldo} pontos.`,
    );
  }

  linhas.push(
    '',
    `Caso ainda não tenha avaliado o atendimento, conte como foi sua experiência: ${dados.linkAvaliacao}`,
    '',
    'Equipe Agiliza',
  );

  const trechoPontosHtml = temPontos
    ? `\n<p>Você ganhou <strong>${dados.pontosGanhos} pontos</strong> de fidelidade neste atendimento. Seu saldo em <strong>${escaparHtml(dados.estabelecimentoNome)}</strong> é de <strong>${saldo} pontos</strong>.</p>`
    : '';

  const html = `<p>Olá, ${escaparHtml(dados.destinatarioNome)}!</p>
<p>Obrigado pela visita! Seu atendimento foi concluído.</p>
<ul>
  <li><strong>Estabelecimento:</strong> ${escaparHtml(dados.estabelecimentoNome)}</li>
  <li><strong>Serviço:</strong> ${escaparHtml(dados.servicoNome)}</li>
  <li><strong>Data e horário:</strong> ${escaparHtml(dataHora)}</li>
</ul>${trechoPontosHtml}
<p>Caso ainda não tenha avaliado o atendimento, <a href="${escaparHtml(dados.linkAvaliacao)}">conte como foi sua experiência</a>.</p>
<p>Equipe Agiliza</p>`;

  return { assunto, texto: linhas.join('\n'), html };
}

export function montarEmailRecuperacaoSenha(dados: DadosEmailRecuperacaoSenha): ConteudoEmail {
  const assunto = 'Recuperação de Senha - Agiliza';

  const texto = [
    `Olá, ${dados.destinatarioNome}!`,
    '',
    'Recebemos uma solicitação para redefinir a sua senha no Agiliza.',
    'Acesse o link abaixo para cadastrar uma nova senha (válido por 30 minutos):',
    dados.linkRedefinicao,
    '',
    'Se você não solicitou essa redefinição, desconsidere este e-mail.',
    '',
    'Equipe Agiliza',
  ].join('\n');

  const html = `<div style="font-family: sans-serif; color: #222; max-width: 560px; line-height: 1.6;">
  <p>Olá, <strong>${escaparHtml(dados.destinatarioNome)}</strong>!</p>
  <p>Recebemos uma solicitação para redefinir a senha da sua conta no <strong>Agiliza</strong>.</p>
  <p>Clique no botão abaixo para cadastrar uma nova senha. Por segurança, este link é válido por <strong>30 minutos</strong> e pode ser usado apenas uma vez:</p>
  <p style="margin: 24px 0;">
    <a href="${escaparHtml(dados.linkRedefinicao)}"
       style="background-color: #e75b47; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
      Redefinir minha senha
    </a>
  </p>
  <p style="font-size: 13px; color: #666;">
    Se o botão não funcionar, copie e cole o endereço no seu navegador:<br/>
    <a href="${escaparHtml(dados.linkRedefinicao)}" style="color: #e75b47;">${escaparHtml(dados.linkRedefinicao)}</a>
  </p>
  <hr style="border: 0; border-top: 1px solid #eee; margin: 24px 0;" />
  <p style="font-size: 12px; color: #888;">
    Se você não solicitou a troca de senha, nenhuma ação é necessária. Sua senha permanece inalterada.
  </p>
  <p>Equipe Agiliza</p>
</div>`;

  return { assunto, texto, html };
}

export function montarEmailComprovanteResgate(
  dados: DadosEmailComprovanteResgate,
): ConteudoEmail {
  const assunto = 'Comprovante de resgate de fidelidade - Agiliza';
  const dataHora = formatarDataHora(dados.dataHora);
  const mensagem = 'Apresente este comprovante no balcão.';
  const linhas = [
    `Olá, ${dados.destinatarioNome}!`,
    '',
    'Seu resgate foi confirmado.',
    '',
    `Estabelecimento: ${dados.estabelecimentoNome}`,
    `Serviço: ${dados.servicoNome}`,
    `Desconto: ${dados.desconto}%`,
    `Pontos gastos: ${dados.pontosGastos}`,
    `Saldo restante: ${dados.saldoRestante} pontos`,
    `Data e horário: ${dataHora}`,
    '',
    mensagem,
    '',
    'Equipe Agiliza',
  ];
  const html = `<p>Olá, ${escaparHtml(dados.destinatarioNome)}!</p>
<p>Seu resgate foi confirmado.</p>
<ul>
  <li><strong>Estabelecimento:</strong> ${escaparHtml(dados.estabelecimentoNome)}</li>
  <li><strong>Serviço:</strong> ${escaparHtml(dados.servicoNome)}</li>
  <li><strong>Desconto:</strong> ${dados.desconto}%</li>
  <li><strong>Pontos gastos:</strong> ${dados.pontosGastos}</li>
  <li><strong>Saldo restante:</strong> ${dados.saldoRestante} pontos</li>
  <li><strong>Data e horário:</strong> ${escaparHtml(dataHora)}</li>
</ul>
<p>${mensagem}</p>
<p>Equipe Agiliza</p>`;
  return { assunto, texto: linhas.join('\n'), html };
}

export function montarEmailComprovanteResgateGestor(
  dados: DadosEmailComprovanteResgateGestor,
): ConteudoEmail {
  const email = montarEmailComprovanteResgate(dados);
  const linhas = email.texto.split('\n');
  linhas.splice(2, 0, `Cliente: ${dados.clienteNome}`, `E-mail do cliente: ${dados.clienteEmail}`);
  const html = email.html.replace(
    '<p>Seu resgate foi confirmado.</p>',
    `<p>Seu resgate foi confirmado.</p>\n<ul>\n  <li><strong>Cliente:</strong> ${escaparHtml(dados.clienteNome)}</li>\n  <li><strong>E-mail do cliente:</strong> ${escaparHtml(dados.clienteEmail)}</li>\n</ul>`,
  );
  return { ...email, assunto: 'Resgate de fidelidade realizado - Agiliza', texto: linhas.join('\n'), html };
}