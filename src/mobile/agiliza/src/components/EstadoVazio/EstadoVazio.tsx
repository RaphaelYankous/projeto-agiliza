import { Text, View } from 'react-native'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoVazioProps = {
  icone: NomeIcone
  titulo: string
  descricao?: string
}

export function EstadoVazio({ icone, titulo, descricao }: EstadoVazioProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.estado}>
      <View style={styles.circulo}>
        <Icone nome={icone} cor={cores.textoSuave} tamanho={28} />
      </View>
      <View style={styles.textos}>
        <Text style={styles.titulo}>{titulo}</Text>
        {descricao && <Text style={styles.descricao}>{descricao}</Text>}
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  estado: {
    alignItems: 'center',
    gap: espacos.md,
    paddingVertical: espacos.xl,
    paddingHorizontal: espacos.md,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: cores.neutro,
  },
  textos: {
    alignItems: 'center',
    gap: espacos.sm,
  },
  titulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
    textAlign: 'center',
  },
  descricao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
}))
