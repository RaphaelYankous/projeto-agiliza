import { Text, View } from 'react-native'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { Botao } from '../Botao/Botao'
import { Icone, type NomeIcone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoVazioProps = {
  icone: NomeIcone
  titulo: string
  descricao?: string
  /** Ação principal opcional (ex.: "Buscar estabelecimentos"). */
  acao?: { rotulo: string; aoPressionar: () => void }
}

export function EstadoVazio({ icone, titulo, descricao, acao }: EstadoVazioProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.estado}>
      <View style={styles.anel}>
        <View style={styles.circulo}>
          <Icone nome={icone} cor={cores.coral} tamanho={28} />
        </View>
      </View>
      <View style={styles.textos}>
        <Text style={styles.titulo}>{titulo}</Text>
        {descricao && <Text style={styles.descricao}>{descricao}</Text>}
      </View>
      {acao && (
        <Botao variante="contorno" compacto onPress={acao.aoPressionar}>
          {acao.rotulo}
        </Botao>
      )}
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
  anel: {
    padding: 8,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: cores.coralClaro,
  },
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: cores.coralClaro,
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
