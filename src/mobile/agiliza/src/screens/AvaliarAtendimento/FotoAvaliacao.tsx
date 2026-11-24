import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import { buscarFotoAvaliacao } from '@/services/avaliacoesService'
import { cores, raios } from '@/styles/tema'

export function FotoAvaliacao({ agendamentoId }: { agendamentoId: string }) {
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

const styles = StyleSheet.create({
  foto: {
    width: '100%',
    height: 220,
    borderRadius: raios.padrao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.neutro,
  },
})
