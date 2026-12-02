import { Image } from 'expo-image'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { SeletorEstrelas } from '@/components/SeletorEstrelas/SeletorEstrelas'
import {
  STATUS_AGENDAMENTO,
  listarMeusAgendamentos,
  type AgendamentoDoCliente,
} from '@/services/agendamentosService'
import {
  listarMinhasAvaliacoes,
  type AvaliacaoDoCliente,
  type DadosAvaliacao,
} from '@/services/avaliacoesService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarData, formatarParaISO } from '@/utils/datas'
import { FormularioAvaliacao } from './FormularioAvaliacao'
import { FotoAvaliacao } from './FotoAvaliacao'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; agendamento?: AgendamentoDoCliente; avaliacao?: AvaliacaoDoCliente }

const ERRO_CARGA = 'Não foi possível carregar o atendimento. Verifique sua conexão e tente novamente.'

function formatarDataAtendimento(dataIso: string): string {
  const data = new Date(dataIso)
  if (Number.isNaN(data.getTime())) return ''
  return formatarData(formatarParaISO(data))
}

export function AvaliarAtendimento() {
  const styles = useEstilos()
  const cores = useCores()
  const { id } = useLocalSearchParams<{ id: string }>()
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  // Fica true quando o servidor responde 409 (avaliado em outro aparelho, por exemplo).
  const [jaAvaliadoAgora, setJaAvaliadoAgora] = useState(false)
  // Preenchido quando o envio conclui sem tela anterior na pilha de navegação.
  const [avaliacaoEnviada, setAvaliacaoEnviada] = useState<DadosAvaliacao>()
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true

    Promise.all([listarMeusAgendamentos(), listarMinhasAvaliacoes()])
      .then(([agendamentos, avaliacoes]) => {
        if (!ativo) return
        setJaAvaliadoAgora(false)
        setAvaliacaoEnviada(undefined)
        setEstado({
          status: 'pronto',
          agendamento: agendamentos.find((item) => item.id === id),
          avaliacao: avaliacoes.find((item) => item.agendamentoId === id),
        })
      })
      .catch(() => {
        if (ativo) setEstado({ status: 'erro' })
      })

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    setTentativa((atual) => atual + 1)
  }

  function aoEnviar(dados: DadosAvaliacao) {
    if (router.canGoBack()) {
      router.back()
      return
    }
    setAvaliacaoEnviada(dados)
  }

  let conteudo
  if (estado.status === 'carregando') {
    conteudo = (
      <View style={styles.centro}>
        <ActivityIndicator
          size="large"
          color={cores.texto}
          accessibilityLabel="Carregando atendimento"
        />
      </View>
    )
  } else if (estado.status === 'erro') {
    conteudo = (
      <View style={styles.paginaSimples}>
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
      </View>
    )
  } else if (!estado.agendamento) {
    conteudo = (
      <View style={styles.paginaSimples}>
        <Alerta variante="erro">Atendimento não encontrado.</Alerta>
      </View>
    )
  } else {
    const { agendamento, avaliacao } = estado
    const dataFormatada = formatarDataAtendimento(agendamento.dataHoraInicio)
    const detalheServico = dataFormatada
      ? `${agendamento.servico.nome} • ${dataFormatada}`
      : agendamento.servico.nome

    const resumo = (
      <View style={styles.resumo}>
        <Text style={styles.estabelecimento}>{agendamento.estabelecimento.nome}</Text>
        <Text style={styles.detalhe}>{detalheServico}</Text>
        <Text style={styles.detalhe}>
          Profissional: {agendamento.profissional.nome} {agendamento.profissional.sobrenome}
        </Text>
      </View>
    )

    if (avaliacaoEnviada) {
      const comentarioEnviado = avaliacaoEnviada.comentario.trim()
      conteudo = (
        <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
          {resumo}
          <Alerta variante="sucesso">Avaliação enviada. Obrigado!</Alerta>
          <View style={styles.cartaoStatus}>
            <SeletorEstrelas rotulo="Sua nota" valor={avaliacaoEnviada.nota} somenteLeitura />
            {comentarioEnviado ? (
              <View style={styles.comentarioEnviado}>
                <Text style={styles.textoComentario}>{comentarioEnviado}</Text>
              </View>
            ) : null}
            {avaliacaoEnviada.foto ? (
              <Image
                source={{ uri: avaliacaoEnviada.foto.uri }}
                accessible
                accessibilityRole="image"
                accessibilityLabel="Foto que você enviou na avaliação"
                contentFit="contain"
                style={styles.fotoEnviada}
              />
            ) : null}
          </View>
        </ScrollView>
      )
    } else if (avaliacao || jaAvaliadoAgora) {
      conteudo = (
        <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
          {resumo}
          <View style={styles.cartaoStatus}>
            <Text style={styles.tituloAviso}>Este atendimento já foi avaliado</Text>
            {avaliacao && (
              <SeletorEstrelas rotulo="Sua nota" valor={avaliacao.nota} somenteLeitura />
            )}
            {avaliacao?.comentario ? (
              <View style={styles.comentarioEnviado}>
                <Text style={styles.textoComentario}>{avaliacao.comentario}</Text>
              </View>
            ) : null}
            {avaliacao?.temFoto && <FotoAvaliacao agendamentoId={agendamento.id} />}
            <Text style={styles.mensagem}>
              Obrigado pelo seu feedback! Não é possível avaliar de novo.
            </Text>
          </View>
        </ScrollView>
      )
    } else if (agendamento.status !== STATUS_AGENDAMENTO.CONCLUIDO) {
      conteudo = (
        <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
          {resumo}
          <Alerta variante="erro">Só é possível avaliar atendimentos concluídos.</Alerta>
        </ScrollView>
      )
    } else {
      conteudo = (
        <FormularioAvaliacao
          agendamentoId={agendamento.id}
          resumo={resumo}
          aoEnviar={aoEnviar}
          aoJaAvaliado={() => setJaAvaliadoAgora(true)}
        />
      )
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Avaliar atendimento' }} />
      {conteudo}
    </>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
  },
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  paginaSimples: {
    flex: 1,
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: espacos.lg,
    padding: espacos.md,
    paddingBottom: espacos.xl,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  resumo: {
    gap: espacos.xs,
    paddingVertical: 14,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.informacaoFundo,
    borderRadius: raios.cartao,
  },
  estabelecimento: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  detalhe: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  cartaoStatus: {
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  tituloAviso: {
    fontFamily: fontes.negrito,
    fontSize: 18,
    color: cores.texto,
    textAlign: 'center',
  },
  comentarioEnviado: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: espacos.md,
    backgroundColor: cores.neutro,
    borderLeftWidth: 3,
    borderLeftColor: cores.coral,
    borderRadius: raios.padrao,
  },
  textoComentario: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    lineHeight: 20,
    color: cores.texto,
  },
  fotoEnviada: {
    width: '100%',
    height: 220,
    borderRadius: raios.padrao,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.neutro,
  },
  mensagem: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
}))
