import type { ConfigService } from '@nestjs/config';

const URL_PADRAO_DESENVOLVIMENTO = 'http://localhost:5173';

/**
 * URL pública do front web, usada nos links enviados por e-mail.
 * Em produção é obrigatória: um link para localhost num e-mail real não funciona.
 */
export function urlFrontend(config: Pick<ConfigService, 'get'> | undefined): string {
  const url = config?.get<string>('FRONTEND_URL');
  if (url) return url;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('A variável FRONTEND_URL é obrigatória em produção.');
  }
  return URL_PADRAO_DESENVOLVIMENTO;
}
