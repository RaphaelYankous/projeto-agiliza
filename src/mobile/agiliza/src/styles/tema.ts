export const coresClaras = {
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
  // Tokens semânticos (mudam no tema escuro)
  marca: '#072f3b', // fundos de marca: botões e selos navy
  marcaEscura: '#04212a',
  realce: '#072f3b', // bordas de seleção/realce
  esqueleto: '#eceeee',
  esqueletoBrilho: '#f7f8f8',
  grafico1: '#f15e4c',
  grafico2: '#072f3b',
  grafico3: '#d69c48',
  grafico4: '#2e7d32',
  graficoGrade: 'rgba(7, 47, 59, 0.08)',
}

export type Cores = { [K in keyof typeof coresClaras]: string }

// Tema escuro: superfícies navy profundas, mesma identidade coral.
export const coresEscuras: Cores = {
  navy: '#082029',
  navyEscuro: '#04161c',
  coral: '#f4705f',
  coralEscuro: '#f15e4c',
  coralClaro: 'rgba(244, 112, 95, 0.16)',
  fundo: '#051a21',
  superficie: '#0b2731',
  borda: '#1f3f4a',
  neutro: '#12333f',
  texto: '#e6eef0',
  textoSuave: '#93a7ae',
  perigo: '#ef6b6b',
  perigoEscuro: '#f28b8b',
  perigoFundo: 'rgba(239, 107, 107, 0.14)',
  sucesso: '#5cbf63',
  sucessoFundo: 'rgba(92, 191, 99, 0.14)',
  atencao: '#e9a640',
  atencaoFundo: 'rgba(233, 166, 64, 0.14)',
  informacao: '#6fb3c7',
  informacaoFundo: 'rgba(120, 190, 210, 0.12)',
  ouro: '#e2b064',
  ouroEscuro: '#f2c77f',
  ouroFundo: 'rgba(226, 176, 100, 0.14)',
  branco: '#ffffff',
  preto: '#000000',
  sobreposicao: 'rgba(0, 0, 0, 0.6)',
  sobreposicaoEscura: 'rgba(0, 0, 0, 0.6)',
  navySuave: 'rgba(255, 255, 255, 0.04)',
  linhaSuave: 'rgba(255, 255, 255, 0.08)',
  sobreNavy: 'rgba(255, 255, 255, 0.72)',
  marca: '#145266',
  marcaEscura: '#0f4152',
  realce: '#e6eef0',
  esqueleto: '#11313c',
  esqueletoBrilho: '#18404d',
  grafico1: '#f4705f',
  grafico2: '#6fb3c7',
  grafico3: '#e2b064',
  grafico4: '#5cbf63',
  graficoGrade: 'rgba(255, 255, 255, 0.08)',
}

/** Tema claro estático: só para testes e valores fora de componentes. Em telas, use useCores()/criarEstilos. */
export const cores: Cores = coresClaras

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
export const sombrasClaras = {
  leve: { boxShadow: '0 1px 2px rgba(7, 47, 59, 0.05), 0 2px 8px rgba(7, 47, 59, 0.06)' },
  media: { boxShadow: '0 4px 12px rgba(7, 47, 59, 0.08), 0 12px 28px rgba(7, 47, 59, 0.08)' },
  forte: { boxShadow: '0 12px 32px rgba(7, 47, 59, 0.14), 0 2px 6px rgba(7, 47, 59, 0.06)' },
  coral: { boxShadow: '0 6px 16px rgba(241, 94, 76, 0.28)' },
  barraInferior: { boxShadow: '0 -4px 16px rgba(7, 47, 59, 0.06)' },
}

export type Sombras = { [K in keyof typeof sombrasClaras]: { boxShadow: string } }

export const sombrasEscuras: Sombras = {
  leve: { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.25)' },
  media: { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35), 0 12px 28px rgba(0, 0, 0, 0.3)' },
  forte: { boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5), 0 2px 6px rgba(0, 0, 0, 0.3)' },
  coral: { boxShadow: '0 6px 16px rgba(241, 94, 76, 0.32)' },
  barraInferior: { boxShadow: '0 -4px 16px rgba(0, 0, 0, 0.35)' },
}

/** Sombras do tema claro, estáticas. Em telas, use useSombras()/criarEstilos. */
export const sombras: Sombras = sombrasClaras
