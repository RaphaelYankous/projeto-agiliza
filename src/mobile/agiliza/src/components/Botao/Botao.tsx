import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone, type NomeIcone } from '../Icone/Icone'

type BotaoProps = {
  children: ReactNode
  onPress?: () => void
  variante?: 'primario' | 'secundario' | 'perigo'
  carregando?: boolean
  textoCarregando?: string
  desabilitado?: boolean
  larguraTotal?: boolean
  icone?: NomeIcone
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
}: BotaoProps) {
  const inativo = desabilitado || carregando
  const corTexto = variante === 'secundario' ? cores.navy : cores.branco

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inativo, busy: carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botao,
        styles[variante],
        larguraTotal && styles.larguraTotal,
        inativo && styles.inativo,
        pressed && styles.pressionado,
      ]}
    >
      {carregando && <ActivityIndicator size="small" color={corTexto} />}
      {icone && !carregando && <Icone nome={icone} cor={corTexto} />}
      <Text style={[styles.texto, { color: corTexto }]}>{carregando ? textoCarregando : children}</Text>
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
  perigo: {
    backgroundColor: cores.perigo,
  },
  larguraTotal: {
    alignSelf: 'stretch',
  },
  inativo: {
    opacity: 0.7,
  },
  pressionado: {
    opacity: 0.85,
  },
  texto: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
  },
})
