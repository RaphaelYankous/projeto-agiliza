import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import {
  EstabelecimentosService,
  type EstabelecimentoBusca,
} from '../estabelecimentos/estabelecimentos.service.js';
import { Favorito } from './entities/favorito.entity.js';

@Injectable()
export class FavoritosService {
  constructor(
    @InjectRepository(Favorito) private readonly favoritos: Repository<Favorito>,
    @InjectRepository(Cliente) private readonly clientes: Repository<Cliente>,
    @InjectRepository(Estabelecimento) private readonly estabelecimentos: Repository<Estabelecimento>,
    private readonly estabelecimentosService: EstabelecimentosService,
  ) {}

  /** Favoritos do cliente, do mais recente ao mais antigo, com nota, preço e "aberto agora". */
  async listar(usuarioId: string): Promise<EstabelecimentoBusca[]> {
    const cliente = await this.cliente(usuarioId);
    const favoritos = await this.favoritos.find({
      where: { clienteId: cliente.id },
      order: { createdAt: 'DESC' },
    });
    return this.estabelecimentosService.resumirPorIds(favoritos.map((item) => item.estabelecimentoId));
  }

  /** Idempotente: favoritar duas vezes não gera erro nem duplica. */
  async adicionar(usuarioId: string, estabelecimentoId: string): Promise<void> {
    const cliente = await this.cliente(usuarioId);
    if (!(await this.estabelecimentos.existsBy({ id: estabelecimentoId }))) {
      throw new NotFoundException('Estabelecimento não encontrado.');
    }
    if (await this.favoritos.existsBy({ clienteId: cliente.id, estabelecimentoId })) return;
    try {
      await this.favoritos.insert({ clienteId: cliente.id, estabelecimentoId });
    } catch (erro) {
      // Dois cliques simultâneos: o índice único já garante um único favorito.
      if ((erro as { code?: string }).code !== 'ER_DUP_ENTRY') throw erro;
    }
  }

  async remover(usuarioId: string, estabelecimentoId: string): Promise<void> {
    const cliente = await this.cliente(usuarioId);
    await this.favoritos.delete({ clienteId: cliente.id, estabelecimentoId });
  }

  private async cliente(usuarioId: string): Promise<Cliente> {
    const cliente = await this.clientes.findOne({ where: { usuarioId }, loadEagerRelations: false });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');
    return cliente;
  }
}
