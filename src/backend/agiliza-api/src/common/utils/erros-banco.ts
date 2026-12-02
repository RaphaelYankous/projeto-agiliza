/** Violação de índice único no MySQL (e-mail, CPF etc. já cadastrados). */
export function ehChaveDuplicada(erro: unknown): boolean {
  return (erro as { code?: unknown } | null)?.code === 'ER_DUP_ENTRY';
}

/** Tentativa de apagar um registro que outra tabela ainda referencia (FK RESTRICT). */
export function ehReferenciaEmUso(erro: unknown): boolean {
  const codigo = (erro as { code?: unknown } | null)?.code;
  return codigo === 'ER_ROW_IS_REFERENCED_2' || codigo === 'ER_ROW_IS_REFERENCED';
}
