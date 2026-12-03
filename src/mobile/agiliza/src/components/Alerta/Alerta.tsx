import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'

type Variante = 'erro' | 'sucesso' | 'atencao' | 'informacao'

type AlertaProps = {
  variante: Variante
  children: ReactNode
  icone?: NomeIcone
}

const ICONES: Partial<Record<Variante, NomeIcone>> = {
  atencao: 'atencao',
  informacao: 'informacao',
}

export function Alerta({ variante, children, icone: iconeEscolhido }: AlertaProps) {
  const styles = useEstilos()
  const icone = iconeEscolhido ?? ICONES[variante]

  return (
    <View
      accessible
      style={[styles.alerta, styles[variante]]}
      accessibilityRole={variante === 'erro' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
    >
      {icone && <Icone nome={icone} cor={styles[variante].borderColor} tamanho={18} />}
      <Text style={[styles.texto, styles[`texto_${variante}`]]}>{children}</Text>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  alerta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.sm,
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
    borderRadius: raios.padrao,
    borderWidth: 1,
  },
  erro: {
    backgroundColor: cores.perigoFundo,
    borderColor: cores.perigo,
  },
  sucesso: {
    backgroundColor: cores.sucessoFundo,
    borderColor: cores.sucesso,
  },
  atencao: {
    backgroundColor: cores.atencaoFundo,
    borderColor: cores.atencao,
  },
  informacao: {
    backgroundColor: cores.informacaoFundo,
    borderColor: cores.informacao,
  },
  texto: {
    flex: 1,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    lineHeight: 20,
  },
  texto_erro: {
    color: cores.perigo,
  },
  texto_sucesso: {
    color: cores.sucesso,
  },
  texto_atencao: {
    color: cores.texto,
  },
  texto_informacao: {
    color: cores.texto,
  },
}))
