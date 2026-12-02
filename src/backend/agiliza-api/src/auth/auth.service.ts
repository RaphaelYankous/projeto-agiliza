import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { IsNull, Repository } from 'typeorm';
import crypto from 'node:crypto';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { EmailService } from '../email/email.service.js';
import { TokenRedefinicaoSenha } from './entities/token-redefinicao-senha.entity.js';
import { JwtPayload } from './types/jwt-payload.js';
import { conferirSenha, hashSenha } from '../common/utils/senha.js';
import { urlFrontend } from '../common/utils/frontend-url.js';

const VALIDADE_TOKEN_REDEFINICAO_MS = 30 * 60 * 1000;

function hashDoToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuarioService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    @InjectRepository(TokenRedefinicaoSenha)
    private readonly tokenRepository: Repository<TokenRedefinicaoSenha>,
  ) {}

  async login(email: string, senha: string): Promise<{ access_token: string }> {
    const usuario = await this.usuarioService.findByEmail(email);

    // Sempre roda o bcrypt, mesmo sem usuário, para o tempo de resposta não
    // revelar quais e-mails estão cadastrados.
    const senhaConfere = await conferirSenha(senha, usuario?.senha);
    if (!usuario || !senhaConfere) {
      throw new UnauthorizedException('Email ou senha inválidos.');
    }

    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      role: usuario.perfil,
      ver: usuario.tokenVersao ?? 0,
    };
    return { access_token: await this.jwtService.signAsync(payload) };
  }

  async solicitarRecuperacaoSenha(email: string): Promise<{ message: string }> {
    const mensagemPadrao =
      'Se o e-mail informado estiver cadastrado, as instruções para redefinição foram enviadas.';

    const usuario = await this.usuarioService.findByEmail(email);
    if (!usuario) {
      return { message: mensagemPadrao };
    }

    // Só o link mais recente vale: os pedidos anteriores ainda não usados são encerrados.
    await this.tokenRepository.update(
      { usuarioId: usuario.id, utilizadoEm: IsNull() },
      { utilizadoEm: new Date() },
    );

    const tokenClaro = crypto.randomBytes(32).toString('hex');
    await this.tokenRepository.save(
      this.tokenRepository.create({
        usuarioId: usuario.id,
        tokenHash: hashDoToken(tokenClaro),
        expiraEm: new Date(Date.now() + VALIDADE_TOKEN_REDEFINICAO_MS),
        utilizadoEm: null,
      }),
    );

    const linkRedefinicao = `${urlFrontend(this.configService)}/redefinir-senha?token=${tokenClaro}`;

    // O e-mail sai em segundo plano: esperar o provedor só para e-mails
    // cadastrados deixaria a resposta mais lenta e denunciaria o cadastro.
    void this.emailService
      .enviarRecuperacaoSenha({
        destinatarioEmail: usuario.email,
        destinatarioNome: usuario.nome || 'Cliente',
        linkRedefinicao,
      })
      .catch((erro: unknown) => {
        this.logger.error(
          `Falha ao enviar o e-mail de recuperação de senha: ${erro instanceof Error ? erro.message : String(erro)}`,
        );
      });

    return { message: mensagemPadrao };
  }

  async redefinirSenha(token: string, novaSenha: string): Promise<{ message: string }> {
    const invalido = new BadRequestException('Token de recuperação inválido ou expirado.');
    const agora = new Date();

    const registro = await this.tokenRepository.findOne({ where: { tokenHash: hashDoToken(token) } });
    if (!registro || registro.utilizadoEm || registro.expiraEm < agora) {
      throw invalido;
    }

    // Marca o token como usado de forma condicional: entre duas requisições
    // simultâneas com o mesmo token, só uma consegue a atualização.
    const { affected } = await this.tokenRepository.update(
      { id: registro.id, utilizadoEm: IsNull() },
      { utilizadoEm: agora },
    );
    if (!affected) {
      throw invalido;
    }

    await this.usuarioService.atualizarSenha(registro.usuarioId, await hashSenha(novaSenha));

    return { message: 'Senha redefinida com sucesso.' };
  }
}
