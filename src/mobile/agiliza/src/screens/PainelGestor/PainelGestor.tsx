import { useEffect, useState } from 'react'
import { Stack, router, useLocalSearchParams } from 'expo-router'
import { RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CartaoIndicador } from '@/components/CartaoIndicador/CartaoIndicador'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { ItemAtalho } from '@/components/ItemAtalho/ItemAtalho'
import { LinhaInfo } from '@/components/LinhaInfo/LinhaInfo'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { DesempenhoGestor } from './DesempenhoGestor'
import { buscarResumoMensal, type ResumoMensal } from '@/services/agendamentosService'
import { listarServicos, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { listarProfissionais } from '@/services/profissionaisService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { horaCurta, statusFuncionamento, type StatusFuncionamento } from '@/utils/horarios'
import { mascararTelefone } from '@/utils/mascaras'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar o painel.'

type DadosPainel = {
  servicos: number | null
  profissionais: number | null
  resumo: ResumoMensal | null
}

async function contar(listar: () => Promise<unknown[]>): Promise<number | null> {
  try {
    return (await listar()).length
  } catch {
    return null
  }
}

async function carregarResumo(estabelecimentoId: string): Promise<ResumoMensal | null> {
  try {
    return await buscarResumoMensal(estabelecimentoId)
  } catch {
    return null
  }
}

async function buscarPainel(estabelecimento: MeuEstabelecimento): Promise<DadosPainel> {
  const [servicos, profissionais, resumo] = await Promise.all([
    contar(() => listarServicos(estabelecimento.id)),
    contar(() => listarProfissionais(estabelecimento.id)),
    carregarResumo(estabelecimento.id),
  ])
  return { servicos, profissionais, resumo }
}

const SELOS: Record<StatusFuncionamento, { texto: string; variante: 'sucesso' | 'perigo' | 'neutro' }> = {
  aberto: { texto: 'Aberto agora', variante: 'sucesso' },
  fechado: { texto: 'Fechado agora', variante: 'perigo' },
  indefinido: { texto: 'Horário não informado', variante: 'neutro' },
}

function Contador({ valor, rotulo }: { valor: number | null; rotulo: string }) {
  const styles = useEstilos()
  const texto = valor === null ? '—' : String(valor)
  return (
    <View accessible accessibilityLabel={`${rotulo}: ${texto}`} style={styles.contador}>
      <Text style={styles.numeroContador}>{texto}</Text>
      <Text style={styles.rotuloContador}>{rotulo}</Text>
    </View>
  )
}

function CartaoEstabelecimento({ estabelecimento, dados }: { estabelecimento: MeuEstabelecimento; dados: DadosPainel }) {
  const styles = useEstilos()
  const selo = SELOS[statusFuncionamento(estabelecimento.horarioAbertura, estabelecimento.horarioFechamento)]
  const horario =
    estabelecimento.horarioAbertura && estabelecimento.horarioFechamento
      ? `${horaCurta(estabelecimento.horarioAbertura)} às ${horaCurta(estabelecimento.horarioFechamento)}`
      : 'Não informado'

  return (
    <View style={styles.cartao}>
      <View style={styles.topoCartao}>
        <Text style={styles.nome}>{estabelecimento.nome}</Text>
        <Etiqueta variante={selo.variante}>{selo.texto}</Etiqueta>
      </View>
      {estabelecimento.endereco ? <LinhaInfo icone="local" rotulo="Endereço" valor={estabelecimento.endereco} /> : null}
      {estabelecimento.telefone ? (
        <LinhaInfo icone="telefone" rotulo="Telefone" valor={mascararTelefone(estabelecimento.telefone)} />
      ) : null}
      <LinhaInfo icone="relogio" rotulo="Horário" valor={horario} />
      <View style={styles.contadores}>
        <Contador valor={dados.servicos} rotulo="Serviços cadastrados" />
        <Contador valor={dados.profissionais} rotulo="Profissionais na equipe" />
      </View>
    </View>
  )
}

function ResumoDoMes({ resumo }: { resumo: ResumoMensal | null }) {
  const styles = useEstilos()
  return (
    <View style={styles.secao}>
      <Text style={styles.tituloSecao} accessibilityRole="header">
        Resumo do mês
      </Text>
      {resumo ? (
        <View style={styles.grade}>
          <CartaoIndicador icone="tesoura" valor={resumo.servicosRealizados} rotulo="Serviços realizados no mês" />
          <CartaoIndicador icone="calendario" valor={resumo.agendamentos} rotulo="Agendamentos do mês" />
          <CartaoIndicador
            icone="painel"
            valor={formatarPreco(resumo.faturamentoEstimado)}
            rotulo="Faturamento estimado no mês"
          />
          <CartaoIndicador icone="relogio" valor={resumo.agendamentosHoje} rotulo="Agendamentos hoje" />
        </View>
      ) : (
        <Text style={styles.indisponivel}>Resumo indisponível no momento.</Text>
      )}
    </View>
  )
}

function Gestao() {
  const styles = useEstilos()
  return (
    <View style={styles.secao}>
      <Text style={styles.tituloSecao} accessibilityRole="header">
        Gestão
      </Text>
            <ItemAtalho icone="loja" rotulo="Dados do estabelecimento" onPress={() => router.push('/gestor/dados')} />
      <ItemAtalho icone="imagem" rotulo="Fotos do estabelecimento" onPress={() => router.push('/gestor/fotos')} />
      <ItemAtalho icone="pessoas" rotulo="Profissionais" onPress={() => router.push('/gestor/profissionais')} />
      <ItemAtalho icone="estrela" rotulo="Avaliações dos clientes" descricao="Leia e responda" onPress={() => router.push('/gestor/avaliacoes')} />
    </View>
  )
}

export function PainelGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const { aviso } = useLocalSearchParams<{ aviso?: string }>()
  const {
    carregando,
    atualizando,
    semEstabelecimento,
    estabelecimento,
    dados,
    mensagem,
    setMensagem,
    atualizar,
  } = useCargaDaTela(
    buscarPainel,
    ERRO_CARGA,
  )
  const [avisoAnterior, setAvisoAnterior] = useState<string>()

  if (aviso !== avisoAnterior) {
    setAvisoAnterior(aviso)
    if (aviso) setMensagem({ variante: 'sucesso', texto: aviso })
  }

  useEffect(() => {
    if (aviso) router.setParams({ aviso: undefined })
  }, [aviso])

  const carregado = !semEstabelecimento && estabelecimento && dados
  const titulo = carregado && estabelecimento.nome ? `Painel · ${estabelecimento.nome}` : 'Painel'

  let conteudo
  if (carregando) {
    conteudo = (
      <Esqueleto variante="indicadores" quantidade={4} rotulo="Carregando painel" />
    )
  } else if (semEstabelecimento) {
    conteudo = (
      <View style={styles.vazio}>
        <EstadoVazio
          icone="loja"
          titulo="Nenhum estabelecimento vinculado"
          descricao="Você ainda não cadastrou um estabelecimento. Cadastre o seu para começar a receber agendamentos."
        />
        <Botao
          larguraTotal
          onPress={() => router.push({ pathname: '/gestor/dados', params: { modo: 'cadastro' } })}
        >
          Cadastrar estabelecimento
        </Botao>
      </View>
    )
  } else if (!carregado) {
    conteudo = (
      <>
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal carregando={atualizando} textoCarregando="Carregando…" onPress={atualizar}>
          Tentar novamente
        </Botao>
      </>
    )
  } else {
    conteudo = (
      <>
        {mensagem && <Alerta variante={mensagem.variante}>{mensagem.texto}</Alerta>}
        <CartaoEstabelecimento estabelecimento={estabelecimento} dados={dados} />
        <DesempenhoGestor />
        <ResumoDoMes resumo={dados.resumo} />
        <Gestao />
      </>
    )
  }

  return (
    <>
      <Stack.Screen options={{ title: titulo }} />
      <ScrollView
        testID="painel-gestor"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
      >
        {conteudo}
      </ScrollView>
    </>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    gap: espacos.lg,
    padding: espacos.md,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vazio: {
    gap: espacos.md,
  },
  cartao: {
    gap: espacos.sm,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  topoCartao: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.sm,
    marginBottom: espacos.xs,
  },
  nome: {
    flexShrink: 1,
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  contadores: {
    flexDirection: 'row',
    gap: espacos.sm,
    marginTop: espacos.sm,
  },
  contador: {
    flex: 1,
    gap: espacos.xs,
    padding: espacos.sm,
    backgroundColor: cores.neutro,
    borderRadius: raios.padrao,
  },
  numeroContador: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
  },
  rotuloContador: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  secao: {
    gap: espacos.md,
  },
  tituloSecao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacos.sm,
  },
  indisponivel: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
}))
