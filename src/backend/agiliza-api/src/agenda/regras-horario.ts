export const PASSO_HORARIO_MINUTOS = 30;

export function alinhadoAoPasso(minutosDoDia: number): boolean {
  return minutosDoDia % PASSO_HORARIO_MINUTOS === 0;
}

export function primeiroHorarioAlinhado(minutosDoDia: number): number {
  return Math.ceil(minutosDoDia / PASSO_HORARIO_MINUTOS) * PASSO_HORARIO_MINUTOS;
}
