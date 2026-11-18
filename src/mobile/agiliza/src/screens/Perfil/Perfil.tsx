import { StyleSheet, Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { useAuth } from '@/contexts/AuthContext'
import { ROTULO_PERFIL } from '@/services/sessao'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

export function Perfil() {
  const { usuario, sair } = useAuth()

  return (
    <View style={styles.pagina}>
      <View style={styles.cartao}>
        {usuario && (
          <View style={styles.perfil}>
            <Text style={styles.rotulo}>Perfil</Text>
            <Text style={styles.valor}>{ROTULO_PERFIL[usuario.perfil]}</Text>
          </View>
        )}
        <Botao variante="secundario" larguraTotal onPress={sair}>
          Sair
        </Botao>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  pagina: {
    flex: 1,
    alignItems: 'center',
    paddingTop: espacos.xl,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.fundo,
  },
  cartao: {
    width: '100%',
    maxWidth: 500,
    gap: espacos.lg,
    paddingVertical: espacos.lg,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  perfil: {
    alignItems: 'center',
    gap: espacos.xs,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  valor: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
})
