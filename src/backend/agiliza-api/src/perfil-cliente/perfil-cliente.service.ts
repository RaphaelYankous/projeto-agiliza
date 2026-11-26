import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity.js';

export type PerfilClienteResposta = {
  id: string;
  nome: string;
  sobrenome: string;
  email: string;
};

@Injectable()
export class PerfilClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async consultar(usuarioId: string): Promise<PerfilClienteResposta> {
    const cliente = await this.buscarCliente(usuarioId);
    const { nome, sobrenome, email } = cliente.usuario;
    return { id: cliente.id, nome, sobrenome, email };
  }

  private async buscarCliente(usuarioId: string): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOne({ where: { usuarioId } });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }
    return cliente;
  }
}