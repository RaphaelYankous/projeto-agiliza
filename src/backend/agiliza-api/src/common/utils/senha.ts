import bcrypt from 'bcrypt';

export const SALT_ROUNDS = 10;
export const SENHA_TAMANHO_MINIMO = 8;

// Hash bcrypt de uma senha descartável. Comparar contra ele quando o usuário
// não existe faz o login levar o mesmo tempo nos dois casos, sem revelar
// por tempo de resposta quais e-mails estão cadastrados.
const HASH_FICTICIO = '$2b$10$UCy02dBAnU94ucVMvywxzu8Xz/m1VG3FU5iOgoyil56FpaeEx6DFW';

export function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, SALT_ROUNDS);
}

export async function conferirSenha(
  senha: string,
  hash: string | null | undefined,
): Promise<boolean> {
  const confere = await bcrypt.compare(senha, hash ?? HASH_FICTICIO);
  return Boolean(hash) && confere;
}
