import { Pressable, Text, View } from 'react-native'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Etiqueta } from '../Etiqueta/Etiqueta'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type ItemAtalhoProps = {
  icone: NomeIcone
  rotulo: string
  descricao?: string
  expandido?: boolean
  desabilitado?: boolean
  etiqueta?: string
  onPress?: () => void
}

function estadoAcessivel(expandido?: boolean, desabilitado?: boolean) {
  if (expandido === undefined && !desabilitado) return undefined
  return {
    ...(expandido !== undefined && { expanded: expandido }),
    ...(desabilitado && { disabled: true }),
  }
}

export function ItemAtalho({ icone, rotulo, descricao, expandido, desabilitado, etiqueta, onPress }: ItemAtalhoProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta ? `${rotulo}, ${etiqueta}` : rotulo}
      accessibilityHint={descricao}
      accessibilityState={estadoAcessivel(expandido, desabilitado)}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [styles.item, desabilitado && styles.desabilitado, pressed && styles.pressionado]}
    >
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.texto} />
      </View>
      <View style={styles.textos}>
        <Text style={styles.rotulo}>{rotulo}</Text>
        {descricao && <Text style={styles.descricao}>{descricao}</Text>}
      </View>
      {etiqueta ? <Etiqueta>{etiqueta}</Etiqueta> : <Icone nome="seta-direita" cor={cores.textoSuave} />}
    </Pressable>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  item: {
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
    opacity: 0.85,
  },
  desabilitado: {
    opacity: 0.5,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.neutro,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  textos: {
    flex: 1,
    gap: espacos.xs,
  },
  descricao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
}))
