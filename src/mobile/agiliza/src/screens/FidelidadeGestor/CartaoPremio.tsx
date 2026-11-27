import { StyleSheet, Text, View } from 'react-native'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { Icone } from '@/components/Icone/Icone'
import type { Premio } from '@/services/premiosService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { descontoPorExtenso, pontos } from '@/utils/formatoPremio'

type CartaoPremioProps = {
  premio: Premio
  onEditar?: () => void
  onExcluir?: () => void
}

export function CartaoPremio({ premio, onEditar, onExcluir }: CartaoPremioProps) {
  const desconto = descontoPorExtenso(premio.desconto)
  const descricao = `${desconto}, ${premio.servico.nome}`

  return (
    <View style={styles.cartao}>
      <View style={styles.circulo}>
        <Icone nome="estrela" cor={cores.ouro} preenchido />
      </View>
      <View style={styles.textos}>
        <Text style={styles.desconto}>{desconto}</Text>
        <Text style={styles.servico}>{premio.servico.nome}</Text>
        <Text style={styles.pontos}>{pontos(premio.pontosNecessarios)}</Text>
      </View>
      <View style={styles.acoes}>
        <BotaoIcone icone="lapis" rotulo={`Editar prêmio ${descricao}`} onPress={onEditar} />
        <BotaoIcone icone="lixeira" rotulo={`Excluir prêmio ${descricao}`} variante="perigo" onPress={onExcluir} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.ouroFundo,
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
  acoes: {
    flexDirection: 'row',
    gap: espacos.sm,
  },
})
