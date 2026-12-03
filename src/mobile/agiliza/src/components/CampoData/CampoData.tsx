import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { useCallback, useState } from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarData, formatarParaISO } from '@/utils/datas'
import { Icone } from '../Icone/Icone'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export type CampoDataProps = {
  rotulo: string
  valor: string
  aoAlterar: (valor: string) => void
  desabilitado?: boolean
}

function paraData(iso: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const data = new Date(`${iso}T00:00:00`)
    if (!Number.isNaN(data.getTime()) && formatarParaISO(data) === iso) return data
  }
  return new Date()
}

export function CampoData({ rotulo, valor, aoAlterar, desabilitado = false }: CampoDataProps) {
  const styles = useEstilos()
  const cores = useCores()
  const [painelAberto, setPainelAberto] = useState(false)
  const [escolhida, setEscolhida] = useState(() => paraData(valor))
  const valorFormatado = formatarData(formatarParaISO(paraData(valor)))

  function abrir() {
    if (desabilitado) return
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: paraData(valor),
        mode: 'date',
        onValueChange: (_evento, data) => {
          if (data && !Number.isNaN(data.getTime())) aoAlterar(formatarParaISO(data))
        },
      })
      return
    }
    setEscolhida(paraData(valor))
    setPainelAberto(true)
  }

  const fechar = useCallback(() => setPainelAberto(false), [])

  function confirmar() {
    if (desabilitado) return
    aoAlterar(formatarParaISO(escolhida))
    setPainelAberto(false)
  }

  return (
    <View style={styles.campo}>
      <Text accessible={false} importantForAccessibility="no" style={styles.rotulo}>{rotulo}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${rotulo}, ${valorFormatado}`}
        accessibilityState={{ disabled: desabilitado }}
        disabled={desabilitado}
        onPress={abrir}
        style={({ pressed }) => [styles.caixa, pressed && styles.caixaPressionada, desabilitado && styles.caixaDesabilitada]}
      >
        <Text style={styles.valor}>{valorFormatado}</Text>
        <Icone nome="calendario" cor={cores.textoSuave} />
      </Pressable>
      {Platform.OS === 'ios' && (
        <PainelInferior visivel={painelAberto} aoFechar={fechar}>
          <View style={styles.painel}>
            <Text accessibilityRole="header" style={styles.titulo}>
              {rotulo}
            </Text>
            <DateTimePicker
              testID={`seletor-${rotulo}`}
              value={escolhida}
              mode="date"
              display="spinner"
              locale="pt-BR"
              themeVariant="light"
              disabled={desabilitado}
              onValueChange={(_evento, data) => {
                if (data && !Number.isNaN(data.getTime())) setEscolhida(data)
              }}
            />
            <Botao larguraTotal desabilitado={desabilitado} onPress={confirmar}>
              Confirmar
            </Botao>
          </View>
        </PainelInferior>
      )}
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
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.padrao,
  },
  caixaPressionada: {
    borderColor: cores.realce,
  },
  caixaDesabilitada: {
    backgroundColor: cores.neutro,
    opacity: 0.6,
  },
  valor: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  painel: {
    gap: espacos.md,
  },
  titulo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
}))
