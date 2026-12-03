import { BadRequestException } from '@nestjs/common';

export const MAX_DIAS_PERIODO = 366;
const DIA_MS = 24 * 60 * 60 * 1000;

export type Periodo = {
  de: string;
  ate: string;
  inicio: Date;
  /** Exclusivo: 00:00 do dia seguinte a `ate`. */
  fim: Date;
  dias: number;
  /** Período anterior com a mesma duração, para comparação. */
  anteriorInicio: Date;
};

// Date -> "2030-10-21" no horário local (o processo roda em America/Sao_Paulo).
export function dataIso(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function inicioDoDia(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

/**
 * Resolve ?de=&ate= (datas YYYY-MM-DD, inclusivas). Sem datas: últimos 30 dias até hoje.
 */
export function resolverPeriodo(de?: string, ate?: string, agora = new Date()): Periodo {
  const hoje = dataIso(agora);
  const fimIso = ate ?? hoje;
  const fimPadrao = inicioDoDia(fimIso);
  const inicioIso = de ?? dataIso(new Date(fimPadrao.getFullYear(), fimPadrao.getMonth(), fimPadrao.getDate() - 29));

  const inicio = inicioDoDia(inicioIso);
  const ultimoDia = inicioDoDia(fimIso);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(ultimoDia.getTime())) {
    throw new BadRequestException('Informe as datas no formato AAAA-MM-DD.');
  }
  if (ultimoDia < inicio) {
    throw new BadRequestException('A data final precisa ser igual ou posterior à inicial.');
  }
  const fim = new Date(ultimoDia.getFullYear(), ultimoDia.getMonth(), ultimoDia.getDate() + 1);
  const dias = Math.round((fim.getTime() - inicio.getTime()) / DIA_MS);
  if (dias > MAX_DIAS_PERIODO) {
    throw new BadRequestException(`O período pode ter no máximo ${MAX_DIAS_PERIODO} dias.`);
  }
  const anteriorInicio = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() - dias);
  return { de: inicioIso, ate: fimIso, inicio, fim, dias, anteriorInicio };
}

/** Todos os dias do período, em ordem ("2030-10-01", "2030-10-02", ...). */
export function diasDoPeriodo(periodo: Pick<Periodo, 'inicio' | 'dias'>): string[] {
  return Array.from({ length: periodo.dias }, (_, indice) =>
    dataIso(new Date(periodo.inicio.getFullYear(), periodo.inicio.getMonth(), periodo.inicio.getDate() + indice)),
  );
}
