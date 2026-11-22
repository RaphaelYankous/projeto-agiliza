import { Image } from 'expo-image'
import { useState } from 'react'
import { Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { MenuInferior, type OpcaoMenu } from '@/components/MenuInferior/MenuInferior'
import { escolherFoto, type FotoEscolhida, type OrigemFoto } from '@/services/fotoAparelho'
import { cores, fontes, tamanhosFonte } from '@/styles/tema'

type CampoFotoProps = {
  rotulo: string
  foto?: FotoEscolhida
  fotoAtual?: string | null
  erro?: string
  iniciais?: string
  legenda?: string
  desabilitado?: boolean
  permitirRemoverFotoAtual?: boolean
  aoEscolher: (foto: FotoEscolhida) => void
  aoRemover: () => void
  aoFalhar: (mensagem: string) => void
}

const MENSAGEM_FALHA = 'Não foi possível usar esta foto. Escolha outra.'

function avisarPermissaoNegada() {
  Alert.alert('Acesso à câmera negado', 'Para tirar a foto, libere o acesso à câmera nos ajustes do aparelho.', [
    { text: 'Agora não', style: 'cancel' },
    { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
  ])
}

export function CampoFoto({
  rotulo, foto, fotoAtual, erro, iniciais, legenda = 'Foto (opcional)',
  desabilitado = false, permitirRemoverFotoAtual = false, aoEscolher, aoRemover, aoFalhar,
}: CampoFotoProps) {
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
    ...(foto
      ? [
          fotoAtual
            ? { rotulo: 'Manter foto atual', aoEscolher: aoRemover }
            : { rotulo: 'Remover foto', aoEscolher: aoRemover, perigo: true },
        ]
      : fotoAtual && permitirRemoverFotoAtual
        ? [{ rotulo: 'Remover foto', aoEscolher: aoRemover, perigo: true }]
        : []),
  ]

  const imagem = foto?.uri ?? fotoAtual

  const abrirMenu = () => setMenuAberto(true)

  return (
    <View style={styles.campo}>
      <Pressable accessible={false} disabled={desabilitado} onPress={abrirMenu} testID="campo-foto-circulo">
        {imagem ? (
          <Image
            source={{ uri: imagem }}
            accessible
            accessibilityRole="image"
            accessibilityLabel={foto ? 'Prévia da sua foto' : 'Foto atual'}
            contentFit="cover"
            style={styles.circulo}
          />
        ) : (
          <View style={[styles.circulo, styles.semFoto]} testID="campo-foto-vazio">
            {iniciais ? <Text style={styles.iniciais}>{iniciais.toUpperCase()}</Text> :
              <Icone nome="pessoa" tamanho={36} cor={cores.textoSuave} />}
          </View>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={rotulo}
        accessibilityState={{ disabled: desabilitado }}
        disabled={desabilitado}
        hitSlop={4}
        onPress={abrirMenu}
        style={({ pressed }) => [styles.botao, pressed && styles.pressionado]}
      >
        <Icone nome="lapis" tamanho={18} cor={cores.navy} />
      </Pressable>
      {legenda ? <Text style={styles.legenda}>{legenda}</Text> : null}
      {erro && (
        <Text accessibilityRole="alert" style={styles.erro}>
          {erro}
        </Text>
      )}
      <MenuInferior visivel={menuAberto} aoFechar={() => setMenuAberto(false)} opcoes={opcoes} />
    </View>
  )
}

const styles = StyleSheet.create({
  campo: {
    alignItems: 'center',
    gap: 10,
  },
  circulo: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  botao: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38,
    borderWidth: 1,
    borderColor: cores.navy,
    borderRadius: 19,
    backgroundColor: cores.superficie,
  },
  pressionado: {
    backgroundColor: cores.fundo,
  },
  legenda: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  iniciais: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.navy,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
    textAlign: 'center',
  },
})
