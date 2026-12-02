// Categorias principais dos estabelecimentos, usadas no cadastro e nos filtros da busca.
export const CATEGORIAS_ESTABELECIMENTO = ['cabelo', 'barba', 'unhas', 'estetica', 'maquiagem'] as const;

export type CategoriaEstabelecimento = (typeof CATEGORIAS_ESTABELECIMENTO)[number];

export const ROTULOS_CATEGORIA: Record<CategoriaEstabelecimento, string> = {
  cabelo: 'Cabelo',
  barba: 'Barba',
  unhas: 'Unhas',
  estetica: 'Estética',
  maquiagem: 'Maquiagem',
};

export function listarCategorias(): { valor: CategoriaEstabelecimento; rotulo: string }[] {
  return CATEGORIAS_ESTABELECIMENTO.map((valor) => ({ valor, rotulo: ROTULOS_CATEGORIA[valor] }));
}
