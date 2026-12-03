import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { LinhaInfo } from '@/components/LinhaInfo/LinhaInfo'
import {
  atualizarPerfilGestor,
  consultarPerfilGestor,
  type DadosAtualizacaoGestor,
  type PerfilGestor,
} from '@/services/perfilGestorService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { mascararCpf, mascararTelefone } from '@/utils/mascaras'
import { validarCpf, validarEmail, validarObrigatorio, validarTelefone } from '@/utils/validacao'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export function MeusDadosGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const [dados, setDados] = useState<PerfilGestor | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [editando, setEditando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [formulario, setFormulario] = useState<DadosAtualizacaoGestor | null>(null)

  useEffect(() => {
    let cancelado = false

    consultarPerfilGestor()
      .then((perfil) => {
        if (!cancelado) {
          setDados(perfil)
          setFormulario({
            nome: perfil.nome,
            sobrenome: perfil.sobrenome,
            email: perfil.email,
            cpf: mascararCpf(perfil.cpf),
            telefone: mascararTelefone(perfil.telefone),
          })
        }
      })
      .catch(() => {
        if (!cancelado) setErro(true)
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando dados" />
      </View>
    )
  }

  if (erro || !dados) {
    return (
      <View style={styles.centro}>
        <EstadoVazio
          icone="pessoa"
          titulo="Dados indisponíveis"
          descricao="Não foi possível carregar seus dados. Tente novamente em instantes."
        />
      </View>
    )
  }

  async function salvar() {
    const dadosAtuais = dados
    if (!formulario || !dadosAtuais || salvando) return
    const erros = [
      validarObrigatorio(formulario.nome),
      validarObrigatorio(formulario.sobrenome),
      validarEmail(formulario.email),
      validarCpf(formulario.cpf),
      validarTelefone(formulario.telefone),
    ].filter(Boolean)
    if (erros.length > 0) {
      setMensagem(erros[0] ?? '')
      return
    }

    setSalvando(true)
    setMensagem('')
    try {
      const atualizado = await atualizarPerfilGestor(dadosAtuais.id, formulario)
      setDados(atualizado)
      setFormulario({
        ...formulario,
        cpf: mascararCpf(atualizado.cpf),
        telefone: mascararTelefone(atualizado.telefone),
      })
      setEditando(false)
    } catch {
      setMensagem('Não foi possível salvar seus dados. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Meus dados</Text>
      <Text style={styles.subtitulo}>Confira suas informações pessoais de gestor.</Text>
      {mensagem && <Alerta variante="erro">{mensagem}</Alerta>}
      {editando && formulario ? (
        <View style={styles.cartao}>
          <CampoTexto rotulo="Nome" value={formulario.nome} onChangeText={(nome) => setFormulario({ ...formulario, nome })} />
          <CampoTexto
            rotulo="Sobrenome"
            value={formulario.sobrenome}
            onChangeText={(sobrenome) => setFormulario({ ...formulario, sobrenome })}
          />
          <CampoTexto rotulo="E-mail" keyboardType="email-address" value={formulario.email} onChangeText={(email) => setFormulario({ ...formulario, email })} />
          <CampoTexto
            rotulo="CPF"
            editable={false}
            keyboardType="number-pad"
            value={formulario.cpf}
          />
          <CampoTexto
            rotulo="Telefone"
            keyboardType="phone-pad"
            value={formulario.telefone}
            onChangeText={(telefone) => setFormulario({ ...formulario, telefone: mascararTelefone(telefone) })}
          />
          <Botao larguraTotal carregando={salvando} textoCarregando="Salvando…" onPress={() => void salvar()}>
            Salvar alterações
          </Botao>
          <Botao variante="secundario" larguraTotal desabilitado={salvando} onPress={() => setEditando(false)}>
            Cancelar
          </Botao>
        </View>
      ) : (
        <>
          <View style={styles.cartao}>
            <LinhaInfo icone="pessoa" rotulo="Nome" valor={`${dados.nome} ${dados.sobrenome}`} />
            <LinhaInfo icone="informacao" rotulo="E-mail" valor={dados.email} />
            <LinhaInfo icone="informacao" rotulo="CPF" valor={dados.cpf} />
            <LinhaInfo icone="telefone" rotulo="Telefone" valor={dados.telefone} />
          </View>
          <Botao larguraTotal variante="contorno" onPress={() => { setMensagem(''); setEditando(true) }}>
            Editar
          </Botao>
        </>
      )}
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.lg,
    backgroundColor: cores.fundo,
  },
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: espacos.sm,
    padding: espacos.md,
  },
  titulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
    textAlign: 'center',
  },
  subtitulo: {
    marginBottom: espacos.md,
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  cartao: {
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
}))
