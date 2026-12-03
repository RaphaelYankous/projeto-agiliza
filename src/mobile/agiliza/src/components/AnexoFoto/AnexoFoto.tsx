import { Image } from 'expo-image'
import { useState } from 'react'
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { MenuInferior, type OpcaoMenu } from '@/components/MenuInferior/MenuInferior'
import { escolherFoto, type FotoEscolhida, type OrigemFoto } from '@/services/fotoAparelho'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type AnexoFotoProps = {
  foto?: FotoEscolhida
  aoEscolher: (foto: FotoEscolhida) => void
  aoRemover: () => void
  aoFalhar: (mensagem: string) => void
  erro?: string
  desabilitado?: boolean
}

const MENSAGEM_FALHA = 'Não foi possível usar esta foto. Escolha outra.'

function avisarPermissaoNegada() {
  Alert.alert('Acesso à câmera negado', 'Para tirar a foto, libere o acesso à câmera nos ajustes do aparelho.', [
    { text: 'Agora não', style: 'cancel' },
    { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
  ])
}

export function AnexoFoto({
  foto,
  aoEscolher,
  aoRemover,
  aoFalhar,
  erro,
  desabilitado = false,
}: AnexoFotoProps) {
  const styles = useEstilos()
  const [menuAberto, setMenuAberto] = useState(false)

  const usar = async (origem: OrigemFoto) => {
    const resultado = await escolherFoto(origem)
    if (resultado.tipo === 'foto') aoEscolher(resultado.foto)
    if (resultado.tipo === 'sem-permissao') avisarPermissaoNegada()
    if (resultado.tipo === 'erro') aoFalhar(MENSAGEM_FALHA)
  }

  const opcoes: OpcaoMenu[] = [
    ...(Platform.OS === 'web' ? [] : [{ rotulo: 'Tirar foto', aoEscolher: () => void usar('camera') }]),
    { rotulo: 'Escolher da galeria', aoEscolher: () => void usar('galeria') },
    ...(foto ? [{ rotulo: 'Remover foto', aoEscolher: aoRemover, perigo: true }] : []),
  ]

  return (
    <View style={styles.campo}>
      {foto ? (
        <View style={styles.anexada}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Trocar foto"
            accessibilityState={{ disabled: desabilitado }}
            disabled={desabilitado}
            onPress={() => setMenuAberto(true)}
            style={({ pressed }) => [styles.previaBotao, pressed && styles.pressionado]}
          >
            <Image
              source={{ uri: foto.uri }}
              accessible
              accessibilityRole="image"
              accessibilityLabel="Prévia da foto anexada"
              contentFit="cover"
              style={styles.previa}
            />
          </Pressable>
          <BotaoIcone
            icone="lixeira"
            variante="perigo"
            rotulo="Remover foto"
            desabilitado={desabilitado}
            onPress={aoRemover}
          />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: desabilitado }}
          disabled={desabilitado}
          onPress={() => setMenuAberto(true)}
          style={({ pressed }) => [
            styles.cartao,
            erro && styles.cartaoComErro,
            desabilitado && styles.inativo,
            pressed && styles.pressionado,
          ]}
        >
          <Text style={styles.rotulo}>+ foto</Text>
        </Pressable>
      )}

      {erro && (
        <Text accessibilityRole="alert" style={styles.erro}>
          {erro}
        </Text>
      )}

      <MenuInferior visivel={menuAberto} aoFechar={() => setMenuAberto(false)} opcoes={opcoes} />
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  campo: {
    alignItems: 'flex-start',
    gap: espacos.sm,
  },
  cartao: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  cartaoComErro: {
    borderColor: cores.perigo,
  },
  inativo: {
    opacity: 0.6,
  },
  pressionado: {
    backgroundColor: cores.neutro,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  anexada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
  },
  previaBotao: {
    borderRadius: raios.cartao,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  previa: {
    width: 88,
    height: 88,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
  },
}))
