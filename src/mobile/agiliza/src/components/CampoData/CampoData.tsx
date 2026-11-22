import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { useCallback, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Botao } from '@/components/Botao/Botao'
import { PainelInferior } from '@/components/PainelInferior/PainelInferior'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarData } from '@/utils/datas'
import { Icone } from '../Icone/Icone'

export type CampoDataProps = {
  rotulo: string
  valor: string
  aoAlterar: (valor: string) => void
}

function paraData(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

function paraISO(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function CampoData({ rotulo, valor, aoAlterar }: CampoDataProps) {
  const [painelAberto, setPainelAberto] = useState(false)
  const [escolhida, setEscolhida] = useState(() => paraData(valor))

  function abrir() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: paraData(valor),
        mode: 'date',
        onValueChange: (_evento, data) => aoAlterar(paraISO(data)),
      })
      return
    }
    setEscolhida(paraData(valor))
    setPainelAberto(true)
  }

  const fechar = useCallback(() => setPainelAberto(false), [])

  function confirmar() {
    aoAlterar(paraISO(escolhida))
    setPainelAberto(false)
  }

  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${rotulo}, ${formatarData(valor)}`}
        onPress={abrir}
        style={({ pressed }) => [styles.caixa, pressed && styles.caixaPressionada]}
      >
        <Text style={styles.valor}>{formatarData(valor)}</Text>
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
              onValueChange={(_evento, data) => setEscolhida(data)}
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
