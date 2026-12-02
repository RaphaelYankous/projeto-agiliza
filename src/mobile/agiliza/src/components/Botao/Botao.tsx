import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, raios, sombras, tamanhosFonte } from '@/styles/tema'
import { Etiqueta } from '../Etiqueta/Etiqueta'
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
  etiqueta?: string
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
  etiqueta,
}: BotaoProps) {
  const inativo = desabilitado || carregando
  const corTexto = COR_DO_TEXTO[variante]
  const rotulo = rotuloAcessivel ?? (etiqueta && typeof children === 'string' ? `${children}, ${etiqueta}` : undefined)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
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
      {etiqueta && !carregando && <Etiqueta>{etiqueta}</Etiqueta>}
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
    ...sombras.coral,
  },
  secundario: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    ...sombras.leve,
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
    opacity: 0.6,
    boxShadow: 'none',
  },
  pressionado: {
    transform: [{ scale: 0.98 }],
  },
  // Rótulo em negrito para o branco continuar legível sobre o coral.
  texto: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    letterSpacing: 0.2,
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
