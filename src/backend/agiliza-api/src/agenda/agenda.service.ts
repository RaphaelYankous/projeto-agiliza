import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DisponibilidadeProfissional } from './entities/disponibilidade-profissional.entity.js';
import { BloqueioAgenda } from './entities/bloqueio-agenda.entity.js';
import { Agendamento, StatusAgendamento } from '../agendamentos/entities/agendamento.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { CreateDisponibilidadeDto } from './dto/create-disponibilidade.dto.js';
import { UpdateDisponibilidadeDto } from './dto/update-disponibilidade.dto.js';
import { CreateBloqueioDto } from './dto/create-bloqueio.dto.js';

@Injectable()
export class AgendasService {
  constructor(
    @InjectRepository(DisponibilidadeProfissional)
    private readonly disponibilidadeRepository: Repository<DisponibilidadeProfissional>,
    @InjectRepository(BloqueioAgenda)
    private readonly bloqueioRepository: Repository<BloqueioAgenda>,
    @InjectRepository(Agendamento)
    private readonly agendamentoRepository: Repository<Agendamento>,
    @InjectRepository(Servico)
    private readonly servicoRepository: Repository<Servico>,
  ) {}

  // ---------- Disponibilidades ----------

  createDisponibilidade(profissionalId: string, dto: CreateDisponibilidadeDto) {
    const disponibilidade = this.disponibilidadeRepository.create({
      ...dto,
      profissionalId,
    });
    return this.disponibilidadeRepository.save(disponibilidade);
  }

  findDisponibilidadesByProfissional(profissionalId: string) {
    return this.disponibilidadeRepository.find({
      where: { profissionalId },
      order: { diaSemana: 'ASC', horaInicio: 'ASC' },
    });
  }

  async updateDisponibilidade(id: string, dto: UpdateDisponibilidadeDto) {
    const disponibilidade = await this.disponibilidadeRepository.findOneBy({ id });
    if (!disponibilidade) {
      throw new NotFoundException('Disponibilidade não encontrada');
    }
    Object.assign(disponibilidade, dto);
    return this.disponibilidadeRepository.save(disponibilidade);
  }

  async removeDisponibilidade(id: string) {
    const result = await this.disponibilidadeRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Disponibilidade não encontrada');
    }
  }

  // ---------- Bloqueios ----------

  createBloqueio(profissionalId: string, dto: CreateBloqueioDto) {
    const bloqueio = this.bloqueioRepository.create({
      ...dto,
      profissionalId,
    });
    return this.bloqueioRepository.save(bloqueio);
  }

  findBloqueiosByProfissional(profissionalId: string) {
    return this.bloqueioRepository.find({
      where: { profissionalId },
      order: { data: 'ASC' },
    });
  }

  async removeBloqueio(id: string) {
    const result = await this.bloqueioRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Bloqueio não encontrado');
    }
  }

  // ---------- Horários disponíveis ----------
    async getHorariosDisponiveis(profissionalId: string, data: string, servicoId: string) {
    const servico = await this.servicoRepository.findOneBy({ id: servicoId });
    if (!servico) {
        throw new NotFoundException('Serviço não encontrado');
    }
    const duracaoMinutos = servico.duracao;

    const [ano, mes, dia] = data.split('-').map(Number);
    const diaSemana = new Date(ano, mes - 1, dia).getDay();

    const disponibilidades = await this.disponibilidadeRepository.find({
        where: { profissionalId, diaSemana, ativo: true },
    });

    if (disponibilidades.length === 0) {
        return [];
    }

    const bloqueios = await this.bloqueioRepository.find({
        where: { profissionalId, data },
    });

    const inicioDia = new Date(`${data}T00:00:00`);
    const fimDia = new Date(`${data}T23:59:59`);
    const agendamentos = await this.agendamentoRepository
        .createQueryBuilder('a')
        .where('a.profissionalId = :profissionalId', { profissionalId })
        .andWhere('a.status != :cancelado', { cancelado: StatusAgendamento.CANCELADO })
        .andWhere('a.dataHoraInicio BETWEEN :inicio AND :fim', { inicio: inicioDia, fim: fimDia })
        .getMany();

    const slots: string[] = [];

    for (const disp of disponibilidades) {
        let cursor = this.combinarDataHora(data, disp.horaInicio);
        const fimJanela = this.combinarDataHora(data, disp.horaFim);

        while (cursor.getTime() + duracaoMinutos * 60000 <= fimJanela.getTime()) {
        const slotFim = new Date(cursor.getTime() + duracaoMinutos * 60000);

        const bloqueado = bloqueios.some((b) => {
            if (!b.horaInicio || !b.horaFim) return true;
            const bInicio = this.combinarDataHora(data, b.horaInicio);
            const bFim = this.combinarDataHora(data, b.horaFim);
            return cursor < bFim && slotFim > bInicio;
        });

        const ocupado = agendamentos.some(
            (a) => cursor < a.dataHoraFim && slotFim > a.dataHoraInicio,
        );

        if (!bloqueado && !ocupado) {
            slots.push(cursor.toTimeString().slice(0, 5));
        }

        cursor = slotFim;
        }
    }

    return slots;
    }

    private combinarDataHora(data: string, hora: string): Date {
    const horaFormatada = hora.length === 5 ? `${hora}:00` : hora;
    return new Date(`${data}T${horaFormatada}`);
    }
}