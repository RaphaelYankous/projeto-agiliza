import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';
import { Cliente } from './entities/cliente.entity.js';
import { Role, Usuario } from '../usuarios/entities/usuario.entity.js';
import { validarFotoOpcional, type ArquivoFoto } from '../common/utils/foto-perfil.js';
import { conferirSenha, hashSenha } from '../common/utils/senha.js';
import { normalizarCpf } from '../common/validators/is-cpf.validator.js';
import { ehChaveDuplicada, ehReferenciaEmUso } from '../common/utils/erros-banco.js';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createClienteDto: CreateClienteDto, arquivo?: ArquivoFoto): Promise<Cliente> {
    const { email, senha, nome, sobrenome, telefone } = createClienteDto;
    const cpf = normalizarCpf(createClienteDto.cpf);
    const fotoPerfil = validarFotoOpcional(arquivo);

    const emailExistente = await this.usuarioRepository.findOne({ where: { email } });
    if (emailExistente) {
      throw new ConflictException('Email já cadastrado.');
    }

    const cpfExistente = await this.usuarioRepository.findOne({ where: { cpf } });
    if (cpfExistente) {
      throw new ConflictException('CPF já cadastrado.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const senhaHash = await hashSenha(senha);

      const novoUsuario = queryRunner.manager.create(Usuario, {
        nome,
        sobrenome,
        email,
        senha: senhaHash,
        cpf,
        telefone,
        perfil: Role.CLIENTE,
        fotoPerfil,
      });
      const usuarioSalvo = await queryRunner.manager.save(novoUsuario);

      const novoCliente = queryRunner.manager.create(Cliente, {
        usuarioId: usuarioSalvo.id,
      });
      const clienteSalvo = await queryRunner.manager.save(novoCliente);

      await queryRunner.commitTransaction();

      clienteSalvo.usuario = usuarioSalvo;
      return clienteSalvo;
    } catch (error: unknown) {
      await queryRunner.rollbackTransaction();
      // Duas requisições simultâneas podem passar pelas checagens acima;
      // o índice único do banco é quem decide.
      if (ehChaveDuplicada(error)) {
        throw new ConflictException('Email ou CPF já cadastrado.');
      }
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<Cliente[]> {
    return this.clienteRepository.find({
      relations: {
        usuario: true,
      },
    });
  }

  async findOne(id: string): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOne({
      where: { id },
      relations: {
        usuario: true,
      },
    });

    if (!cliente) {
      throw new NotFoundException(`Cliente com ID ${id} não encontrado.`);
    }

    return cliente;
  }

  async update(
    id: string,
    updateClienteDto: UpdateClienteDto,
    arquivo?: ArquivoFoto,
  ): Promise<Cliente> {
    const fotoPerfil = validarFotoOpcional(arquivo);
    const cliente = await this.findOne(id);

    const { nome, sobrenome, email, senha, senhaAtual, telefone } = updateClienteDto;
    const cpf = normalizarCpf(updateClienteDto.cpf);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (nome || sobrenome || email || senha || cpf || telefone) {
        const usuario = await queryRunner.manager.findOne(Usuario, {
          where: { id: cliente.usuarioId },
        });

        if (!usuario) {
          throw new NotFoundException('Usuário vinculado não encontrado.');
        }

        if (nome) usuario.nome = nome;
        if (sobrenome) usuario.sobrenome = sobrenome;
        if (telefone) usuario.telefone = telefone;

        if (email) {
          const emailJaExiste = await this.usuarioRepository.findOne({ where: { email } });
          if (emailJaExiste && emailJaExiste.id !== usuario.id) {
            throw new ConflictException('Email já em uso por outro usuário.');
          }
          usuario.email = email;
        }

        if (cpf) {
          const cpfJaExiste = await this.usuarioRepository.findOne({ where: { cpf } });
          if (cpfJaExiste && cpfJaExiste.id !== usuario.id) {
            throw new ConflictException('CPF já em uso por outro usuário.');
          }
          usuario.cpf = cpf;
        }

        if (senha) {
          if (!(await conferirSenha(senhaAtual ?? '', usuario.senha))) {
            throw new BadRequestException('Senha atual incorreta.');
          }
          usuario.senha = await hashSenha(senha);
          // Encerra as outras sessões: tokens emitidos antes da troca deixam de valer.
          usuario.tokenVersao = (usuario.tokenVersao ?? 0) + 1;
        }

        await queryRunner.manager.save(usuario);
      }

      if (fotoPerfil) {
        await queryRunner.manager.update(Usuario, { id: cliente.usuarioId }, { fotoPerfil });
      }

      await queryRunner.commitTransaction();

      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string): Promise<void> {
    const cliente = await this.findOne(id);
    try {
      await this.usuarioRepository.delete(cliente.usuarioId);
    } catch (error: unknown) {
      // Agendamentos e saldos de fidelidade referenciam o cliente (FK RESTRICT):
      // o histórico dos estabelecimentos não pode sumir junto com a conta.
      if (ehReferenciaEmUso(error)) {
        throw new ConflictException(
          'Não é possível excluir uma conta com histórico de agendamentos ou pontos de fidelidade.',
        );
      }
      throw error;
    }
  }
}