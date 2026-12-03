import { Stack, useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CartaoPremio } from '@/components/CartaoPremio/CartaoPremio'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import {
  ResgateError,
  listarMeusPontos,
  listarPremiosDoEstabelecimento,
  resgatarPremio,
  type ComprovanteResgate as Comprovante,
} from '@/services/fidelidadeService'
import type { Premio } from '@/services/premiosService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { faltamPontos, pontos } from '@/utils/formatoPremio'
import { ComprovanteResgate } from './ComprovanteResgate'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Dados = {
  nome?: string
  saldo: number
  pausado: boolean
  premios: Premio[]
}

type EstadoCarga =
  | { status: 'carregando' }
  | { status: 'erro' }
  | ({ status: 'pronto'; falhouRecarga: boolean } & Dados)

type PremiosEstabelecimentoProps = {
  id: string
  nome?: string
}

const ERRO_CARGA = 'Não foi possível carregar os prêmios. Verifique sua conexão e tente novamente.'
const ERRO_INESPERADO = 'Ocorreu um erro inesperado. Tente novamente.'

async function buscarDados(id: string): Promise<Dados> {
  const [estabelecimentos, premios] = await Promise.all([listarMeusPontos(), listarPremiosDoEstabelecimento(id)])
  const estabelecimento = estabelecimentos.find((item) => item.id === id)
  const pausado = premios === null || estabelecimento?.fidelidade === false
  return {
    nome: estabelecimento?.nome,
    saldo: estabelecimento?.pontos ?? 0,
    pausado,
    premios: pausado ? [] : (premios ?? []),
  }
}

function Separador() {
  const styles = useEstilos()
  return <View style={styles.separador} />
}

export function PremiosEstabelecimento({ id, nome }: PremiosEstabelecimentoProps) {
  const styles = useEstilos()
  const cores = useCores()
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const [paraResgatar, setParaResgatar] = useState<Premio | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const [resgatando, setResgatando] = useState(false)
  const [erroResgate, setErroResgate] = useState<string>()
  const [avisoResgate, setAvisoResgate] = useState<string>()
  const [comprovante, setComprovante] = useState<Comprovante | null>(null)
  const ultimaCarga = useRef(0)
  const resgateEmAndamento = useRef(false)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    try {
      const dados = await buscarDados(id)
      if (carga !== ultimaCarga.current) return
      setEstado({ status: 'pronto', falhouRecarga: false, ...dados })
    } catch {
      if (carga !== ultimaCarga.current) return
      setEstado((anterior) =>
        anterior.status === 'pronto' ? { ...anterior, falhouRecarga: true } : { status: 'erro' },
      )
    } finally {
      if (carga === ultimaCarga.current) setAtualizando(false)
    }
  }, [id])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => {
        setComprovante(null)
        setAvisoResgate(undefined)
      }
    }, [carregar]),
  )

  function atualizar() {
    setAvisoResgate(undefined)
    setEstado((anterior) => (anterior.status === 'pronto' ? { ...anterior, falhouRecarga: false } : anterior))
    setAtualizando(true)
    void carregar()
  }

  function abrirResgate(premio: Premio) {
    setAvisoResgate(undefined)
    setErroResgate(undefined)
    setParaResgatar(premio)
    setConfirmando(true)
  }

  const fecharResgate = useCallback(() => {
    if (resgateEmAndamento.current) return
    setConfirmando(false)
    setErroResgate(undefined)
  }, [])

  async function confirmarResgate() {
    if (!paraResgatar || resgateEmAndamento.current) return
    resgateEmAndamento.current = true
    setResgatando(true)
    setErroResgate(undefined)
    try {
      const novo = await resgatarPremio(paraResgatar.id)
      setComprovante(novo)
      setEstado((atual) => (atual.status === 'pronto' ? { ...atual, saldo: novo.saldoRestante } : atual))
      setConfirmando(false)
    } catch (erro) {
      if (erro instanceof ResgateError && erro.recarregar) {
        setConfirmando(false)
        setAvisoResgate(erro.message)
        void carregar()
      } else {
        setErroResgate(erro instanceof ResgateError ? erro.message : ERRO_INESPERADO)
      }
    } finally {
      resgateEmAndamento.current = false
      setResgatando(false)
    }
  }

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    void carregar()
  }

  const titulo = nome ?? (estado.status === 'pronto' ? estado.nome : undefined) ?? 'Prêmios'
  const cabecalho = <Stack.Screen options={{ title: titulo }} />
  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />
  )

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        {cabecalho}
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando prêmios" />
      </View>
    )
  }

  if (estado.status === 'erro') {
    return (
      <ScrollView
        testID="erro-premios"
        style={styles.pagina}
        contentContainerStyle={styles.conteudoErro}
        refreshControl={puxarParaAtualizar}
      >
        {cabecalho}
        <Alerta variante="erro">{ERRO_CARGA}</Alerta>
        <Botao variante="secundario" larguraTotal onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
      </ScrollView>
    )
  }

  const { saldo, pausado, premios, falhouRecarga } = estado
  const quantidade = premios.length

  return (
    <>
      {cabecalho}
      <FlatList
        testID="lista-premios-cliente"
        style={styles.pagina}
        contentContainerStyle={styles.conteudo}
        data={premios}
        keyExtractor={(premio) => premio.id}
        renderItem={({ item }) => {
          const faltam = faltamPontos(saldo, item.pontosNecessarios)
          return (
            <CartaoPremio
              premio={item}
              esmaecido={faltam > 0}
              acao={
                faltam > 0 ? (
                  <Etiqueta variante="neutro">{`Faltam ${pontos(faltam)}`}</Etiqueta>
                ) : (
                  <Botao onPress={() => abrirResgate(item)}>Resgatar</Botao>
                )
              }
            />
          )
        }}
        ItemSeparatorComponent={Separador}
        refreshControl={puxarParaAtualizar}
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            {falhouRecarga && <Alerta variante="erro">{ERRO_CARGA}</Alerta>}
            {avisoResgate && <Alerta variante="erro">{avisoResgate}</Alerta>}
            {comprovante && <ComprovanteResgate comprovante={comprovante} aoFechar={() => setComprovante(null)} />}
            <View style={[styles.saldo, pausado && styles.saldoPausado]} testID="cartao-saldo">
              <Text style={[styles.rotuloSaldo, pausado && styles.rotuloSaldoPausado]}>Seu saldo aqui</Text>
              <Text style={[styles.valorSaldo, pausado && styles.valorSaldoPausado]}>{pontos(saldo)}</Text>
              {pausado ? (
                <View style={styles.selo}>
                  <Etiqueta variante="neutro">Programa pausado</Etiqueta>
                </View>
              ) : (
                <Text style={styles.legendaSaldo}>Pontos disponíveis para resgate</Text>
              )}
            </View>
            {pausado ? (
              <Alerta variante="atencao">
                <Text style={styles.negrito}>O programa de fidelidade está pausado.</Text> Seus {pontos(saldo)}{' '}
                continuam guardados, e os prêmios voltam a aparecer quando o estabelecimento reativar o programa.
              </Alerta>
            ) : (
              quantidade > 0 && (
                <View style={styles.tituloLista}>
                  <Text accessibilityRole="header" style={styles.titulo}>
                    Prêmios
                  </Text>
                  <Text style={styles.contagem}>{quantidade === 1 ? '1 prêmio' : `${quantidade} prêmios`}</Text>
                </View>
              )
            )}
          </View>
        }
        ListEmptyComponent={
          pausado ? undefined : (
            <EstadoVazio
              icone="estrela"
              titulo="Nenhum prêmio disponível"
              descricao="Os prêmios deste estabelecimento aparecem aqui quando forem cadastrados."
            />
          )
        }
      />
      <PainelConfirmacao
        visivel={confirmando}
        titulo="Resgatar prêmio?"
        descricao="Confira os dados. Os pontos são descontados na hora."
        detalhes={
          paraResgatar
            ? [
                { rotulo: 'Estabelecimento', valor: titulo },
                { rotulo: 'Serviço', valor: paraResgatar.servico.nome },
                { rotulo: 'Desconto', valor: `${paraResgatar.desconto}%` },
                { rotulo: 'Pontos gastos', valor: pontos(paraResgatar.pontosNecessarios) },
                {
                  rotulo: 'Saldo depois do resgate',
                  valor: pontos(saldo - paraResgatar.pontosNecessarios),
                  destaque: true,
                },
              ]
            : []
        }
        erro={erroResgate}
        rotuloConfirmar="Confirmar resgate"
        carregando={resgatando}
        textoCarregando="Resgatando…"
        aoConfirmar={confirmarResgate}
        aoFechar={fecharResgate}
      />
    </>
  )
}

const useEstilos = criarEstilos((cores) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
  },
  pagina: {
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
    padding: espacos.md,
  },
  conteudoErro: {
    gap: espacos.md,
    padding: espacos.md,
  },
  cabecalho: {
    gap: espacos.md,
    marginBottom: espacos.md,
  },
  saldo: {
    gap: espacos.xs,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.ouro,
  },
  saldoPausado: {
    backgroundColor: cores.neutro,
  },
  rotuloSaldo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.branco,
  },
  rotuloSaldoPausado: {
    color: cores.texto,
  },
  valorSaldo: {
    fontFamily: fontes.negrito,
    fontSize: 36,
    color: cores.branco,
  },
  valorSaldoPausado: {
    color: cores.textoSuave,
  },
  legendaSaldo: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.branco,
  },
  selo: {
    flexDirection: 'row',
  },
  negrito: {
    fontFamily: fontes.seminegrito,
  },
  tituloLista: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titulo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  contagem: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  separador: {
    height: 12,
  },
}))
