import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CampoTexto } from '@/components/CampoTexto/CampoTexto'
import { ServicoError, type DadosServico, type ServicoDaLista } from '@/services/servicosService'
import { mascararInteiro, mascararMoeda, somenteDigitos } from '@/utils/mascaras'
import { validarObrigatorio } from '@/utils/validacao'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type Campos = {
  nome: string
  preco: string
  duracao: string
  descricao: string
  pontoFidelidade: string
}

type Erros = Partial<Record<keyof Campos, string>>

type ServiceFormProps = {
  servico: ServicoDaLista | null
  aoFechar: () => void
  aoSalvar: (dados: DadosServico) => Promise<void>
}

function camposIniciais(servico: ServicoDaLista | null): Campos {
  if (!servico) return { nome: '', preco: '', duracao: '', descricao: '', pontoFidelidade: '0' }
  return {
    nome: servico.nome,
    preco: servico.preco > 0 ? mascararMoeda(String(servico.preco)) : '',
    duracao: servico.duracao > 0 ? String(servico.duracao) : '',
    descricao: servico.descricao,
    pontoFidelidade: String(servico.pontoFidelidade),
  }
}

function validarPositivo(valor: string, mensagemVazio: string, mensagemInvalido: string): string | undefined {
  if (valor.trim() === '') return mensagemVazio
  return Number(somenteDigitos(valor)) > 0 ? undefined : mensagemInvalido
}

function validar(campos: Campos): Erros {
  const erros: Erros = {
    nome: validarObrigatorio(campos.nome),
    preco: validarPositivo(campos.preco, 'Campo obrigatório.', 'Informe um preço maior que zero.'),
    duracao: validarPositivo(campos.duracao, 'Campo obrigatório.', 'Informe a duração em minutos.'),
    descricao: validarObrigatorio(campos.descricao),
  }
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem)) as Erros
}

export function ServiceForm({ servico, aoFechar, aoSalvar }: ServiceFormProps) {
  const styles = useEstilos()
  const [campos, setCampos] = useState<Campos>(() => camposIniciais(servico))
  const [erros, setErros] = useState<Erros>({})
  const [erroServidor, setErroServidor] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  function aoAlterar(campo: keyof Campos, valor: string) {
    if (campo === 'preco') valor = mascararMoeda(valor)
    if (campo === 'duracao' || campo === 'pontoFidelidade') valor = mascararInteiro(valor)

    setCampos((atuais) => ({ ...atuais, [campo]: valor }))
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  async function aoSalvarForm() {
    setErroServidor(undefined)
    const novosErros = validar(campos)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      await aoSalvar({
        nome: campos.nome,
        preco: Number(somenteDigitos(campos.preco)),
        descricao: campos.descricao,
        duracao: Number(somenteDigitos(campos.duracao)),
        pontoFidelidade: campos.pontoFidelidade.trim() === '' ? 0 : Number(somenteDigitos(campos.pontoFidelidade)),
      })
    } catch (erro) {
      setErroServidor(erro instanceof ServicoError ? erro.message : 'Ocorreu um erro inesperado. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>{servico ? 'Editar serviço' : 'Novo serviço'}</Text>
        <Text style={styles.subtitulo}>Monte o catálogo do estabelecimento com preços e duração.</Text>

        {erroServidor && <Alerta variante="erro">{erroServidor}</Alerta>}

        <CampoTexto rotulo="Nome" placeholder="Ex: Corte na Régua" value={campos.nome} erro={erros.nome} onChangeText={(valor) => aoAlterar('nome', valor)} />
        <CampoTexto rotulo="Preço (R$)" placeholder="0,00" keyboardType="number-pad" value={campos.preco} erro={erros.preco} onChangeText={(valor) => aoAlterar('preco', valor)} />
        <CampoTexto rotulo="Duração (minutos)" placeholder="0" keyboardType="number-pad" value={campos.duracao} erro={erros.duracao} onChangeText={(valor) => aoAlterar('duracao', valor)} />
        <CampoTexto rotulo="Descrição" placeholder="Descreva os detalhes do serviço" value={campos.descricao} erro={erros.descricao} onChangeText={(valor) => aoAlterar('descricao', valor)} />
        <CampoTexto rotulo="Pontos de fidelidade" placeholder="0" keyboardType="number-pad" value={campos.pontoFidelidade} onChangeText={(valor) => aoAlterar('pontoFidelidade', valor)} />

        <View style={styles.rodape}>
          <Botao variante="contorno" larguraTotal desabilitado={enviando} onPress={aoFechar}>Cancelar</Botao>
          <Botao
            variante="primario"
            larguraTotal
            carregando={enviando}
            textoCarregando={servico ? 'Salvando…' : 'Cadastrando…'}
            onPress={aoSalvarForm}
          >
            {servico ? 'Salvar alterações' : 'Cadastrar serviço'}
          </Botao>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const useEstilos = criarEstilos((cores) => ({
  container: {
    paddingHorizontal: espacos.md,
    paddingTop: espacos.md,
    paddingBottom: espacos.lg,
    gap: espacos.sm,
  },
  titulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
    textAlign: 'center',
  },
  subtitulo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: espacos.md,
  },
  rodape: {
    flexDirection: 'column',
    gap: espacos.sm,
    marginTop: espacos.sm,
  },
}))
