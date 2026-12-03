import { router, useFocusEffect } from 'expo-router'
import { useCallback, useContext, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { AuthContext } from '@/contexts/AuthContext'
import { useCores } from '@/contexts/TemaContext'
import { contarNaoLidas } from '@/services/novidadesService'
import { criarEstilos } from '@/styles/criarEstilos'
import { fontes } from '@/styles/tema'

/** Sino do cabeçalho com o número de notificações não lidas. */
export function SinoCabecalho() {
  const styles = useEstilos()
  const cores = useCores()
  // Sem provider (telas isoladas em testes) o sino simplesmente não aparece.
  const usuario = useContext(AuthContext)?.usuario
  const [naoLidas, setNaoLidas] = useState(0)

  useFocusEffect(
    useCallback(() => {
      if (!usuario) return
      let ativo = true
      contarNaoLidas()
        .then((total) => { if (ativo) setNaoLidas(total) })
        .catch(() => {})
      return () => { ativo = false }
    }, [usuario]),
  )

  if (!usuario) return null

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={naoLidas ? `Notificações, ${naoLidas} não lidas` : 'Notificações'}
      hitSlop={8}
      onPress={() => router.push(`/${usuario.perfil}/notificacoes`)}
      style={({ pressed }) => [styles.botao, pressed && styles.pressionado]}
    >
      <Icone nome="sino" cor={cores.texto} tamanho={22} />
      {naoLidas > 0 && (
        <View style={styles.selo}>
          <Text style={styles.seloTexto}>{naoLidas > 9 ? '9+' : naoLidas}</Text>
        </View>
      )}
    </Pressable>
  )
}

const useEstilos = criarEstilos((cores) => ({
  botao: { marginRight: 12, padding: 6 },
  pressionado: { opacity: 0.7 },
  selo: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.coral,
    borderWidth: 2,
    borderColor: cores.superficie,
  },
  seloTexto: { fontFamily: fontes.negrito, fontSize: 9, color: cores.branco },
}))
