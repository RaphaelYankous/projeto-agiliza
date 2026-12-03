import { Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { Icone, type NomeIcone } from '@/components/Icone/Icone'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CartaoContatoProps = {
  icone: NomeIcone
  titulo: string
  valor: string
  descricao?: string
  rotuloAcao: string
  aoAcionar: () => void
}

export function CartaoContato({ icone, titulo, valor, descricao, rotuloAcao, aoAcionar }: CartaoContatoProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.cartao}>
      <View style={styles.icone}>
        <Icone nome={icone} cor={cores.textoSuave} tamanho={22} />
      </View>
      <Text accessibilityRole="header" style={styles.titulo}>
        {titulo}
      </Text>
      {/* Selecionável para o usuário poder copiar o contato. */}
      <Text selectable style={styles.valor}>
        {valor}
      </Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
      <Botao larguraTotal onPress={aoAcionar}>
        {rotuloAcao}
      </Botao>
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    alignItems: 'center',
    gap: espacos.sm,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  icone: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: cores.neutro,
  },
  titulo: { fontFamily: fontes.negrito, fontSize: 18, color: cores.texto, textAlign: 'center' },
  valor: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto, textAlign: 'center' },
  descricao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: espacos.xs,
  },
}))
