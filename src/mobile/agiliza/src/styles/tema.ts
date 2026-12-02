export const cores = {
  navy: '#072f3b',
  navyEscuro: '#04212a',
  coral: '#f15e4c',
  coralEscuro: '#e05747',
  coralClaro: '#fdecea',
  fundo: '#fbfbfb',
  superficie: '#ffffff',
  borda: '#dbdbd9',
  neutro: '#f0f0f0',
  texto: '#072f3b',
  textoSuave: '#7a7e81',
  perigo: '#c62828',
  perigoEscuro: '#b82525',
  perigoFundo: '#fdecec',
  sucesso: '#2e7d32',
  sucessoFundo: '#edf7ee',
  atencao: '#d98c18',
  atencaoFundo: '#fdf4e6',
  informacao: '#1565c0',
  informacaoFundo: '#e6f0f2',
  ouro: '#d69c48',
  ouroEscuro: '#8f5f14',
  ouroFundo: '#fbf1e3',
  branco: '#ffffff',
  preto: '#000000',
  sobreposicao: 'rgba(7, 47, 59, 0.7)',
  sobreposicaoEscura: 'rgba(0, 0, 0, 0.45)',
  // Tons derivados do navy para superfícies e linhas suaves
  navySuave: 'rgba(7, 47, 59, 0.06)',
  linhaSuave: 'rgba(7, 47, 59, 0.1)',
  sobreNavy: 'rgba(255, 255, 255, 0.72)',
}

export const fontes = {
  regular: 'Inter_400Regular',
  media: 'Inter_500Medium',
  seminegrito: 'Inter_600SemiBold',
  negrito: 'Inter_700Bold',
}

export const tamanhosFonte = {
  minimo: 12,
  pequeno: 13,
  medio: 14,
  normal: 16,
  subtitulo: 18,
  secao: 20,
  titulo: 24,
  destaque: 28,
}

export const espacos = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const raios = {
  pequeno: 6,
  padrao: 10,
  cartao: 14,
  grande: 20,
  pilula: 999,
}

// Sombras tingidas de navy (prop boxShadow, disponível na nova arquitetura do RN).
export const sombras = {
  leve: { boxShadow: '0 1px 2px rgba(7, 47, 59, 0.05), 0 2px 8px rgba(7, 47, 59, 0.06)' },
  media: { boxShadow: '0 4px 12px rgba(7, 47, 59, 0.08), 0 12px 28px rgba(7, 47, 59, 0.08)' },
  forte: { boxShadow: '0 12px 32px rgba(7, 47, 59, 0.14), 0 2px 6px rgba(7, 47, 59, 0.06)' },
  coral: { boxShadow: '0 6px 16px rgba(241, 94, 76, 0.28)' },
  barraInferior: { boxShadow: '0 -4px 16px rgba(7, 47, 59, 0.06)' },
} as const
