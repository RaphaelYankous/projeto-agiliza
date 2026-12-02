/** Escapa os curingas do LIKE para o termo buscado ser tratado como texto literal. */
export function escaparLike(termo: string): string {
  return termo.replace(/[\\%_]/g, (caractere) => `\\${caractere}`);
}
