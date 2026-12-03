import { Image } from 'expo-image'
import { Pressable, Text, View } from 'react-native'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { Icone } from '@/components/Icone/Icone'
import type { PontosNoEstabelecimento } from '@/services/fidelidadeService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { pontos } from '@/utils/formatoPremio'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CartaoPontosProps = {
  estabelecimento: PontosNoEstabelecimento
  aoAbrir: (estabelecimento: PontosNoEstabelecimento) => void
}

export function CartaoPontos({ estabelecimento, aoAbrir }: CartaoPontosProps) {
  const styles = useEstilos()
  const cores = useCores()
  const { nome, foto, fidelidade } = estabelecimento
  const saldo = pontos(estabelecimento.pontos)
  const saldoEmDestaque = fidelidade && estabelecimento.pontos > 0
  const rotulo = [nome, saldo, !fidelidade && 'Programa pausado'].filter(Boolean).join(', ')

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint="Abre os prêmios do estabelecimento"
      onPress={() => aoAbrir(estabelecimento)}
      style={({ pressed }) => [styles.cartao, pressed && styles.pressionado]}
    >
      {foto ? (
        <Image source={{ uri: foto }} style={styles.foto} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.foto, styles.semFoto]} testID="estabelecimento-sem-foto">
          <Icone nome="presente" cor={cores.textoSuave} tamanho={24} />
        </View>
      )}
      <View style={styles.textos}>
        <Text style={styles.nome}>{nome}</Text>
        {!fidelidade && (
          <View style={styles.selo}>
            <Etiqueta variante="neutro">Programa pausado</Etiqueta>
          </View>
        )}
      </View>
      <Text style={[styles.saldo, saldoEmDestaque && styles.saldoEmDestaque]}>{saldo}</Text>
      <Icone nome="seta-direita" cor={cores.textoSuave} tamanho={20} />
    </Pressable>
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
  pressionado: {
    backgroundColor: cores.neutro,
  },
  foto: {
    width: 56,
    height: 56,
    borderRadius: raios.cartao,
  },
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  textos: {
    flex: 1,
    gap: espacos.xs,
  },
  nome: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  selo: {
    flexDirection: 'row',
  },
  saldo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  saldoEmDestaque: {
    color: cores.ouroEscuro,
  },
}))
