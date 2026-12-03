import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import type { Premio } from '@/services/premiosService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { descontoPorExtenso, pontos } from '@/utils/formatoPremio'
import { Icone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CartaoPremioProps = {
  premio: Premio
  acao?: ReactNode
  esmaecido?: boolean
}

export function CartaoPremio({ premio, acao, esmaecido = false }: CartaoPremioProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={[styles.cartao, esmaecido && styles.esmaecido]} testID={esmaecido ? 'premio-esmaecido' : undefined}>
      <View style={[styles.circulo, esmaecido && styles.circuloEsmaecido]}>
        <Icone nome="estrela" cor={esmaecido ? cores.textoSuave : cores.ouro} preenchido />
      </View>
      <View style={styles.textos}>
        <Text style={styles.desconto}>{descontoPorExtenso(premio.desconto)}</Text>
        <Text style={styles.servico}>{premio.servico.nome}</Text>
        <Text style={[styles.pontos, esmaecido && styles.pontosEsmaecidos]}>{pontos(premio.pontosNecessarios)}</Text>
      </View>
      {acao && <View style={styles.acao}>{acao}</View>}
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  esmaecido: {
    opacity: 0.6,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.ouroFundo,
  },
  circuloEsmaecido: {
    backgroundColor: cores.neutro,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  desconto: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  servico: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  pontos: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.medio,
    color: cores.ouroEscuro,
  },
  pontosEsmaecidos: {
    color: cores.textoSuave,
  },
  acao: {
    flexDirection: 'row',
    gap: espacos.sm,
  },
}))
