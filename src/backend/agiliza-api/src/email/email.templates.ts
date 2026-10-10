export interface DadosEmailAgendamento {
  destinatarioEmail: string;
  destinatarioNome: string;
  servicoNome: string;
  profissionalNome: string;
  estabelecimentoNome: string;
  dataHoraInicio: Date;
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
