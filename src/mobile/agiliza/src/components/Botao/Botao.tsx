import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'

type Variante = 'primario' | 'secundario' | 'contorno' | 'perigo' | 'perigoContorno'

type BotaoProps = {
  children: ReactNode
  onPress?: () => void
  variante?: Variante
  carregando?: boolean
  textoCarregando?: string
  desabilitado?: boolean
  larguraTotal?: boolean
  icone?: NomeIcone
  rotuloAcessivel?: string
  compacto?: boolean
}

const COR_DO_TEXTO: Record<Variante, string> = {
  primario: cores.branco,
  secundario: cores.navy,
  contorno: cores.navy,
  perigo: cores.branco,
  perigoContorno: cores.perigo,
}

export function Botao({
  children,
  onPress,
  variante = 'primario',
  carregando = false,
  textoCarregando = 'Enviando…',
  desabilitado = false,
  larguraTotal = false,
  icone,
  rotuloAcessivel,
  compacto = false,
}: BotaoProps) {
  const inativo = desabilitado || carregando
  const corTexto = COR_DO_TEXTO[variante]

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityState={{ disabled: inativo, busy: carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botao,
        styles[variante],
        larguraTotal && styles.larguraTotal,
        compacto && styles.compacto,
        inativo && styles.inativo,
        pressed && [styles.pressionado, pressionados[variante]],
      ]}
    >
      {carregando && <ActivityIndicator size="small" color={corTexto} />}
      {icone && !carregando && <Icone nome={icone} cor={corTexto} />}
      <Text
        style={[styles.texto, { color: corTexto }]}
        numberOfLines={compacto ? 1 : undefined}
        adjustsFontSizeToFit={compacto}
        minimumFontScale={compacto ? 0.85 : undefined}
      >
        {carregando ? textoCarregando : children}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.sm,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: espacos.lg,
    borderRadius: raios.padrao,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primario: {
    backgroundColor: cores.coral,
  },
  secundario: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
  },
  contorno: {
    backgroundColor: cores.superficie,
    borderColor: cores.navy,
  },
  perigo: {
    backgroundColor: cores.perigo,
  },
  perigoContorno: {
    backgroundColor: cores.superficie,
    borderColor: cores.perigo,
  },
  larguraTotal: {
    alignSelf: 'stretch',
  },
  compacto: {
    paddingHorizontal: espacos.sm,
  },
  inativo: {
    opacity: 0.7,
  },
  pressionado: {
    transform: [{ scale: 0.98 }],
  },
  texto: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
  },
})

const pressionados = StyleSheet.create({
  primario: {
    backgroundColor: cores.coralEscuro,
  },
  secundario: {
    backgroundColor: cores.neutro,
  },
  contorno: {
    backgroundColor: cores.informacaoFundo,
  },
  perigo: {
    backgroundColor: cores.perigoEscuro,
  },
  perigoContorno: {
    backgroundColor: cores.perigoFundo,
  },
})
