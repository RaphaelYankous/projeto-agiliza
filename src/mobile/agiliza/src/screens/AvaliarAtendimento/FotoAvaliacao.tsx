import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { buscarFotoAvaliacao } from '@/services/avaliacoesService'
import { raios } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

export function FotoAvaliacao({ agendamentoId }: { agendamentoId: string }) {
  const styles = useEstilos()
  const [uri, setUri] = useState<string>()

  useEffect(() => {
    let ativo = true

    buscarFotoAvaliacao(agendamentoId)
      .then((dataUri) => {
        if (ativo) setUri(dataUri)
      })
      // Sem a foto o resto da tela continua útil, então a falha não vira mensagem.
      .catch(() => undefined)

    return () => {
      ativo = false
    }
  }, [agendamentoId])

  if (!uri) return null

  return (
    <Image
      source={{ uri }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Foto que você enviou na avaliação"
      contentFit="contain"
      style={styles.foto}
    />
  )
}

const useEstilos = criarEstilos((cores) => ({
  foto: {
    width: '100%',
    height: 220,
    borderRadius: raios.padrao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.neutro,
  },
}))
