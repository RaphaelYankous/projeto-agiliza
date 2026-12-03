export const coresClaras = {
  navy: '#072f3b',
  navyEscuro: '#04212a',
  coral: '#f15e4c',
  coralEscuro: '#c8432f',
  coralPressionado: '#a8382a',
  coralClaro: '#fdeeeb',
  fundo: '#f6f7f8',
  superficie: '#ffffff',
  borda: '#e2e6e9',
  neutro: '#eef0f2',
  texto: '#0d2a33',
  textoSuave: '#5d6b71',
  perigo: '#c62828',
  perigoEscuro: '#b82525',
  perigoFundo: '#fdecec',
  sucesso: '#23793a',
  sucessoFundo: '#eef7f0',
  atencao: '#b7791f',
  atencaoFundo: '#fdf4e6',
  informacao: '#1565c0',
  informacaoFundo: '#eef0f2',
  ouro: '#d69c48',
  ouroEscuro: '#8f5f14',
  ouroFundo: '#fbf1e3',
  branco: '#ffffff',
  preto: '#000000',
  sobreposicao: 'rgba(14, 28, 34, 0.48)',
  sobreposicaoEscura: 'rgba(0, 0, 0, 0.45)',
  // Tons derivados do navy para superfícies e linhas suaves
  navySuave: '#eef0f2',
  linhaSuave: '#e2e6e9',
  sobreNavy: 'rgba(255, 255, 255, 0.72)',
  // Tokens semânticos (mudam no tema escuro)
  marca: '#072f3b', // fundos de marca: botões e selos navy
  marcaEscura: '#04212a',
  realce: '#0d2a33', // bordas de seleção/realce
  esqueleto: '#eef0f2',
  esqueletoBrilho: '#f6f7f8',
  grafico1: '#f15e4c',
  grafico2: '#2b5866',
  grafico3: '#9aa5ab',
  grafico4: '#23793a',
  graficoGrade: '#eef0f2',
}

export type Cores = { [K in keyof typeof coresClaras]: string }

// Tema escuro: grafite azulado, mesma identidade coral.
export const coresEscuras: Cores = {
  navy: '#0e2129',
  navyEscuro: '#0b1519',
  coral: '#f4705f',
  coralEscuro: '#d4503d',
  coralPressionado: '#e05a47',
  coralClaro: 'rgba(244, 112, 95, 0.14)',
  fundo: '#0b1519',
  superficie: '#111d22',
  borda: '#22323a',
  neutro: '#16232a',
  texto: '#e8eef0',
  textoSuave: '#9aaab1',
  perigo: '#ef6b6b',
  perigoEscuro: '#f28b8b',
  perigoFundo: 'rgba(239, 107, 107, 0.14)',
  sucesso: '#5cbf73',
  sucessoFundo: 'rgba(92, 191, 99, 0.14)',
  atencao: '#e9a640',
  atencaoFundo: 'rgba(233, 166, 64, 0.14)',
  informacao: '#6fb3c7',
  informacaoFundo: '#16232a',
  ouro: '#e2b064',
  ouroEscuro: '#f2c77f',
  ouroFundo: 'rgba(226, 176, 100, 0.14)',
  branco: '#ffffff',
  preto: '#000000',
  sobreposicao: 'rgba(0, 0, 0, 0.6)',
  sobreposicaoEscura: 'rgba(0, 0, 0, 0.6)',
  navySuave: '#16232a',
  linhaSuave: '#22323a',
  sobreNavy: 'rgba(255, 255, 255, 0.72)',
  marca: '#1b4a58',
  marcaEscura: '#153c48',
  realce: '#e8eef0',
  esqueleto: '#16232a',
  esqueletoBrilho: '#1d2c33',
  grafico1: '#f4705f',
  grafico2: '#7fb1c0',
  grafico3: '#5f6f77',
  grafico4: '#5cbf63',
  graficoGrade: '#1b2a31',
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
  padrao: 8,
  cartao: 10,
  grande: 14,
  pilula: 999,
}

// Sombras tingidas de navy (prop boxShadow, disponível na nova arquitetura do RN).
export const sombrasClaras = {
  // Superfícies planas: a borda separa; sombra só em camadas que flutuam.
  leve: { boxShadow: '0 1px 2px rgba(14, 28, 34, 0.04)' },
  media: { boxShadow: '0 4px 16px rgba(14, 28, 34, 0.08), 0 1px 3px rgba(14, 28, 34, 0.06)' },
  forte: { boxShadow: '0 16px 40px rgba(14, 28, 34, 0.16), 0 2px 6px rgba(14, 28, 34, 0.06)' },
  coral: { boxShadow: '0 0 0 rgba(0, 0, 0, 0)' },
  barraInferior: { boxShadow: '0 0 0 rgba(0, 0, 0, 0)' },
}

export type Sombras = { [K in keyof typeof sombrasClaras]: { boxShadow: string } }

export const sombrasEscuras: Sombras = {
  leve: { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.25)' },
  media: { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35), 0 12px 28px rgba(0, 0, 0, 0.3)' },
  forte: { boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5), 0 2px 6px rgba(0, 0, 0, 0.3)' },
  coral: { boxShadow: '0 0 0 rgba(0, 0, 0, 0)' },
  barraInferior: { boxShadow: '0 0 0 rgba(0, 0, 0, 0)' },
}

/** Sombras do tema claro, estáticas. Em telas, use useSombras()/criarEstilos. */
export const sombras: Sombras = sombrasClaras
