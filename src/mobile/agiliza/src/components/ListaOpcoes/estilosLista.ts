import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

export const useEstilosLista = criarEstilos((cores) => ({
  campo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  caixa: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.padrao,
    overflow: 'hidden',
  },
  caixaComErro: {
    borderColor: cores.perigo,
  },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
  },
  divisoria: {
    borderTopWidth: 1,
    borderTopColor: cores.neutro,
  },
  pressionada: {
    backgroundColor: cores.fundo,
  },
  texto: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  textoNaColuna: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  aviso: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  desabilitada: {
    opacity: 0.5,
  },
  detalhe: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  imagem: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  semImagem: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
  },
}))
