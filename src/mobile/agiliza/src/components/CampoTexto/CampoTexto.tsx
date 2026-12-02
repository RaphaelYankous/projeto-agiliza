import { useState, type Ref } from 'react'
import { Pressable, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CampoTextoProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  rotulo: string
  erro?: string
  senha?: boolean
  sufixo?: string
  ref?: Ref<TextInputInstance>
}

export function CampoTexto({
  rotulo,
  erro,
  senha = false,
  sufixo,
  ref,
  editable = true,
  multiline = false,
  onFocus,
  onBlur,
  ...rest
}: CampoTextoProps) {
  const styles = useEstilos()
  const cores = useCores()
  const [focado, setFocado] = useState(false)
  const [senhaVisivel, setSenhaVisivel] = useState(false)

  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>

      <View
        style={[
          styles.caixa,
          multiline && styles.caixaMultilinha,
          !editable && styles.caixaFixa,
          focado && styles.caixaFocada,
          erro && styles.caixaComErro,
        ]}
      >
        <TextInput
          ref={ref}
          accessibilityLabel={rotulo}
          accessibilityState={{ disabled: !editable }}
          editable={editable}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : undefined}
          style={[styles.entrada, multiline && styles.entradaMultilinha, !editable && styles.entradaFixa]}
          placeholderTextColor={cores.textoSuave}
          secureTextEntry={senha && !senhaVisivel}
          onFocus={(evento) => {
            setFocado(true)
            onFocus?.(evento)
          }}
          onBlur={(evento) => {
            setFocado(false)
            onBlur?.(evento)
          }}
          {...rest}
        />

        {sufixo && <Text style={styles.sufixo}>{sufixo}</Text>}

        {senha && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            hitSlop={8}
            onPress={() => setSenhaVisivel((visivel) => !visivel)}
            style={styles.alternarSenha}
          >
            <Icone nome={senhaVisivel ? 'olho-riscado' : 'olho'} cor={cores.textoSuave} />
          </Pressable>
        )}
      </View>

      {erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  campo: {
    gap: 6,
  },
  rotulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.padrao,
  },
  caixaMultilinha: {
    alignItems: 'stretch',
  },
  caixaFixa: {
    backgroundColor: cores.neutro,
  },
  caixaFocada: {
    borderColor: cores.realce,
    boxShadow: '0 0 0 3px rgba(7, 47, 59, 0.12)',
  },
  caixaComErro: {
    borderColor: cores.perigo,
    boxShadow: '0 0 0 3px rgba(198, 40, 40, 0.12)',
  },
  entrada: {
    flex: 1,
    height: 48,
    paddingHorizontal: espacos.md,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  entradaMultilinha: {
    height: undefined,
    minHeight: 120,
    paddingVertical: 12,
  },
  entradaFixa: {
    color: cores.textoSuave,
  },
  sufixo: {
    marginRight: espacos.md,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
  },
  alternarSenha: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    marginRight: espacos.xs,
  },
  erro: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.perigo,
  },
}))
