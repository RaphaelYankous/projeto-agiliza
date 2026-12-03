import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type EditorNomeProps = {
  nome: string
  sobrenome: string
  aoSalvar: (nome: string, sobrenome: string) => Promise<void>
  aoFechar: () => void
}

export function EditorNome({ nome: inicial, sobrenome: sobrenomeInicial, aoSalvar, aoFechar }: EditorNomeProps) {
  const styles = useEstilos()
  const [nome, setNome] = useState(inicial)
  const [sobrenome, setSobrenome] = useState(sobrenomeInicial)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function salvar() {
    if (salvando) return
    setErro('')
    if (!nome.trim() || !sobrenome.trim()) {
      setErro('Informe nome e sobrenome.')
      return
    }
    setSalvando(true)
    try {
      await aoSalvar(nome.trim(), sobrenome.trim())
      aoFechar()
    } catch {
      setErro('Não foi possível atualizar o nome. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={() => { if (!salvando) aoFechar() }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.fundo}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.rolagem}>
          <View accessibilityViewIsModal style={styles.cartao}>
            <Text accessibilityRole="header" style={styles.titulo}>Editar nome</Text>
            <CampoTexto rotulo="Nome" value={nome} onChangeText={setNome} maxLength={100} editable={!salvando} autoCapitalize="words" />
            <CampoTexto rotulo="Sobrenome" value={sobrenome} onChangeText={setSobrenome} maxLength={100} editable={!salvando} autoCapitalize="words" />
            {erro ? <Alerta variante="erro">{erro}</Alerta> : null}
            <Botao larguraTotal carregando={salvando} textoCarregando="Salvando…" onPress={() => void salvar()}>Salvar</Botao>
            <Botao larguraTotal variante="secundario" desabilitado={salvando} onPress={aoFechar}>Cancelar</Botao>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const useEstilos = criarEstilos((cores) => ({
  fundo: { flex: 1, backgroundColor: cores.sobreposicaoEscura },
  rolagem: { flexGrow: 1, justifyContent: 'center', padding: espacos.lg },
  cartao: { width: '100%', maxWidth: 500, alignSelf: 'center', padding: espacos.md, gap: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
}))
