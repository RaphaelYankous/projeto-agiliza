import { Throttle } from '@nestjs/throttler';

const UM_MINUTO_MS = 60_000;

/** Limite padrão por IP, para todas as rotas. */
export const LIMITE_GLOBAL = { ttl: UM_MINUTO_MS, limit: 120 };

/**
 * Limite apertado para rotas públicas que valem a pena atacar: login
 * (força bruta de senha), recuperação de senha (envio de e-mail) e cadastros.
 */
export const LimiteRotaSensivel = () => Throttle({ default: { ttl: UM_MINUTO_MS, limit: 5 } });
