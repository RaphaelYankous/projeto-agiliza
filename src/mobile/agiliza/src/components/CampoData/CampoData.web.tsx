import { useState } from 'react'
import { Text, View } from 'react-native'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import type { CampoDataProps } from './CampoData'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export function CampoData({ rotulo, valor, aoAlterar, desabilitado = false }: CampoDataProps) {
  const styles = useEstilos()
  const cores = useCores()
  const [focado, setFocado] = useState(false)
  const [sobre, setSobre] = useState(false)
  return (
    <View style={styles.campo}>
      <Text accessible={false} importantForAccessibility="no" style={styles.rotulo}>{rotulo}</Text>
      <input
        type="date"
        aria-label={rotulo}
        value={valor}
        disabled={desabilitado}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        onMouseEnter={() => setSobre(true)}
        onMouseLeave={() => setSobre(false)}
        onChange={(evento) => {
          if (!desabilitado && evento.target.value) aoAlterar(evento.target.value)
        }}
        style={{
          height: 48,
          boxSizing: 'border-box',
          paddingInline: espacos.md,
          fontFamily: fontes.regular,
          fontSize: tamanhosFonte.normal,
          color: cores.texto,
          backgroundColor: desabilitado ? cores.neutro : cores.superficie,
          border: `1px solid ${!desabilitado && (focado || sobre) ? cores.realce : cores.borda}`,
          outlineColor: cores.realce,
          opacity: desabilitado ? 0.6 : 1,
          borderRadius: raios.padrao,
        }}
      />
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  campo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
}))
