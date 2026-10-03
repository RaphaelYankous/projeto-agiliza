import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  montarEmailAgendamentoCancelado,
  montarEmailAgendamentoCriado,
  type ConteudoEmail,
  type DadosEmailAgendamento,
} from './email.templates.js';

const SENDGRID_URL_PADRAO = 'https://api.sendgrid.com/v3/mail/send';
const TIMEOUT_MS = 5000;

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  // Os métodos nunca lançam erro: um problema no e-mail não pode derrubar o agendamento.
  // Devolvem true quando o SendGrid aceitou o envio e false caso contrário.
  enviarAgendamentoCriado(dados: DadosEmailAgendamento): Promise<boolean> {
    return this.enviar(dados, montarEmailAgendamentoCriado(dados));
  }

  enviarAgendamentoCancelado(dados: DadosEmailAgendamento): Promise<boolean> {
    return this.enviar(dados, montarEmailAgendamentoCancelado(dados));
  }

  private async enviar(dados: DadosEmailAgendamento, conteudo: ConteudoEmail): Promise<boolean> {
    const apiKey = this.configService.get<string>('SENDGRID_API_KEY');
    const remetente = this.configService.get<string>('SENDGRID_FROM');

    if (!apiKey || !remetente) {
      this.logger.warn(
        `E-mail "${conteudo.assunto}" não enviado: SendGrid não configurado (SENDGRID_API_KEY e SENDGRID_FROM).`,
      );
      return false;
    }

    const url = this.configService.get<string>('SENDGRID_API_URL') || SENDGRID_URL_PADRAO;

    try {
      const resposta = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [
            { to: [{ email: dados.destinatarioEmail, name: dados.destinatarioNome }] },
          ],
          from: { email: remetente, name: 'Agiliza' },
          subject: conteudo.assunto,
          content: [
            { type: 'text/plain', value: conteudo.texto },
            { type: 'text/html', value: conteudo.html },
          ],
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (!resposta.ok) {
        this.logger.error(
          `SendGrid recusou o e-mail "${conteudo.assunto}": HTTP ${resposta.status}.`,
        );
        return false;
      }

      return true;
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Falha ao enviar o e-mail "${conteudo.assunto}": ${motivo}`);
      return false;
    }
  }
}
