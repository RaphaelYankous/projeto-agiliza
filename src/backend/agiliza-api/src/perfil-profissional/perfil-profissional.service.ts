import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DataSource } from 'typeorm';
import { Model } from 'mongoose';
import { Avaliacao, type AvaliacaoDocument } from '../avaliacoes/schemas/avaliacao.schema.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { AtualizarPerfilDto } from './dto/atualizar-perfil.dto.js';
import { AtualizarServicoPerfilDto } from './dto/atualizar-servico-perfil.dto.js';

const TAMANHO_MAXIMO_FOTO = 2 * 1024 * 1024;

function tipoFoto(foto: Buffer): string | null {
  return foto.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    ? 'image/png'
    : foto.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
      ? 'image/jpeg'
      : foto.subarray(0, 4).toString() === 'RIFF' && foto.subarray(8, 12).toString() === 'WEBP'
        ? 'image/webp' : null;
}

function fotoPerfil(foto?: Buffer): string | null {
  if (!foto) return null;
  const tipo = tipoFoto(foto);
  return tipo ? `data:${tipo};base64,${foto.toString('base64')}` : null;
}

@Injectable()
export class PerfilProfissionalService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectModel(Avaliacao.name) private readonly avaliacoesModel: Model<AvaliacaoDocument>,
  ) {}

  private async profissional(usuarioId: string) {
    const profissional = await this.dataSource.manager.findOne(Profissional, {
      where: { usuarioId },
      relations: { usuario: true },
    });
    if (!profissional) throw new NotFoundException('Perfil profissional não encontrado.');
    return profissional;
  }

  async consultar(usuarioId: string) {
    const profissional = await this.profissional(usuarioId);
    const [estabelecimento, servicos] = await Promise.all([
      // A tela só precisa do nome; não selecionar outras colunas de cadastro aqui.
      this.dataSource.manager.findOne(Estabelecimento, {
        where: { id: profissional.estabelecimentoId },
        select: { id: true, nome: true },
      }),
      this.dataSource.manager.find(Servico, {
        where: { estabelecimentoId: profissional.estabelecimentoId }, order: { nome: 'ASC' },
      }),
    ]);
    if (!estabelecimento) throw new NotFoundException('Estabelecimento não encontrado.');
    return {
      nome: profissional.usuario.nome,
      sobrenome: profissional.usuario.sobrenome,
      funcao: 'Profissional',
      estabelecimento: estabelecimento.nome,
      foto: fotoPerfil(profissional.fotoPerfil),
      servicos: servicos.map((s) => ({ id: s.id, nome: s.nome, preco: s.preco, duracao: s.duracao })),
    };
  }

  async atualizar(usuarioId: string, dto: AtualizarPerfilDto) {
    if (!dto.nome?.trim() || !dto.sobrenome?.trim()) throw new BadRequestException('Informe nome e sobrenome.');
    const profissional = await this.profissional(usuarioId);
    await this.dataSource.manager.update(Usuario, { id: profissional.usuarioId }, {
      nome: dto.nome.trim(), sobrenome: dto.sobrenome.trim(),
    });
    return { nome: dto.nome.trim(), sobrenome: dto.sobrenome.trim() };
  }

  async atualizarFoto(usuarioId: string, arquivo?: { buffer: Buffer; mimetype: string; size: number }) {
    if (!arquivo?.buffer?.length) throw new BadRequestException('Selecione uma foto.');
    if (arquivo.size > TAMANHO_MAXIMO_FOTO) throw new BadRequestException('A foto deve ter no máximo 2 MB.');
    const tipo = tipoFoto(arquivo.buffer);
    if (!tipo || tipo !== arquivo.mimetype) {
      throw new BadRequestException('A foto deve ser um arquivo JPG, PNG ou WebP válido.');
    }
    const profissional = await this.profissional(usuarioId);
    const resultado = await this.dataSource.manager.update(Profissional, { id: profissional.id, usuarioId }, {
      fotoPerfil: arquivo.buffer,
    });
    if (!resultado.affected) throw new NotFoundException('Perfil profissional não encontrado.');
    return { foto: fotoPerfil(arquivo.buffer) };
  }

  async avaliacoes(usuarioId: string) {
    const profissional = await this.profissional(usuarioId);
    const avaliacoes = await this.avaliacoesModel.find({ profissionalId: profissional.id })
      .sort({ createdAt: -1 }).lean().exec();
    const quantidade = avaliacoes.length;
    return {
      quantidade,
      media: quantidade ? Math.round(avaliacoes.reduce((total, a) => total + a.nota, 0) / quantidade * 10) / 10 : null,
      avaliacoes: avaliacoes.map((a) => ({ id: String(a._id), nota: a.nota, comentario: a.comentario ?? '' })),
    };
  }

  async atualizarServico(usuarioId: string, id: string, dto: AtualizarServicoPerfilDto) {
    if (dto.nome === undefined && dto.preco === undefined && dto.duracao === undefined) {
      throw new BadRequestException('Informe pelo menos um dado do serviço.');
    }
    if (dto.nome !== undefined && !dto.nome.trim()) throw new BadRequestException('Informe o nome do serviço.');
    const profissional = await this.profissional(usuarioId);
    const servico = await this.dataSource.manager.findOne(Servico, {
      where: { id, estabelecimentoId: profissional.estabelecimentoId },
    });
    if (!servico) throw new NotFoundException('Serviço não encontrado neste estabelecimento.');
    if (dto.nome !== undefined) servico.nome = dto.nome.trim();
    if (dto.preco !== undefined) servico.preco = dto.preco;
    if (dto.duracao !== undefined) servico.duracao = dto.duracao;
    const salvo = await this.dataSource.manager.save(Servico, servico);
    return { id: salvo.id, nome: salvo.nome, preco: salvo.preco, duracao: salvo.duracao };
  }
}
