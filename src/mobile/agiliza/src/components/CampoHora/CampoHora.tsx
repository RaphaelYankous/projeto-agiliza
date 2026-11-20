import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useCallback, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone } from '../Icone/Icone'

export type CampoHoraProps = {
  rotulo: string
  valor: string
  aoAlterar: (valor: string) => void
}

function paraData(hora: string): Date {
  const [horas, minutos] = hora.split(':').map(Number)
  const data = new Date()
  data.setHours(horas, minutos, 0, 0)
  return data
}

function paraHora(data: Date): string {
  return `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`
}

export function CampoHora({ rotulo, valor, aoAlterar }: CampoHoraProps) {
  const [painelAberto, setPainelAberto] = useState(false)
  const [escolhida, setEscolhida] = useState(() => paraData(valor))

  function abrir() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: paraData(valor),
        mode: 'time',
        is24Hour: true,
        onChange: (evento: DateTimePickerEvent, data?: Date) => {
          if (evento.type === 'set' && data) aoAlterar(paraHora(data))
        },
      })
      return
    }
    setEscolhida(paraData(valor))
    setPainelAberto(true)
  }

  const fechar = useCallback(() => setPainelAberto(false), [])

  function confirmar() {
    aoAlterar(paraHora(escolhida))
    setPainelAberto(false)
  }

  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${rotulo}, ${valor}`}
        onPress={abrir}
        style={({ pressed }) => [styles.caixa, pressed && styles.caixaPressionada]}
      >
        <Text style={styles.valor}>{valor}</Text>
        <Icone nome="relogio" cor={cores.textoSuave} />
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
              mode="time"
              display="spinner"
              locale="pt-BR"
              themeVariant="light"
              onChange={(_evento, data) => {
                if (data) setEscolhida(data)
              }}
            />
            <Botao larguraTotal onPress={confirmar}>
              Confirmar
            </Botao>
          </View>
        </PainelInferior>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  campo: {
    flex: 1,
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
    borderColor: cores.navy,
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
})
