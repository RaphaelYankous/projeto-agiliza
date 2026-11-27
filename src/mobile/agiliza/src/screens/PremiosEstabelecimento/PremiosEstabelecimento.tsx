import { Stack, useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CartaoPremio } from '@/components/CartaoPremio/CartaoPremio'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { listarMeusPontos, listarPremiosDoEstabelecimento } from '@/services/fidelidadeService'
import type { Premio } from '@/services/premiosService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { faltamPontos, pontos } from '@/utils/formatoPremio'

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
  return <View style={styles.separador} />
}

export function PremiosEstabelecimento({ id, nome }: PremiosEstabelecimentoProps) {
  const [estado, setEstado] = useState<EstadoCarga>({ status: 'carregando' })
  const [atualizando, setAtualizando] = useState(false)
  const ultimaCarga = useRef(0)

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
    }, [carregar]),
  )

  function atualizar() {
    setEstado((anterior) => (anterior.status === 'pronto' ? { ...anterior, falhouRecarga: false } : anterior))
    setAtualizando(true)
    void carregar()
  }

  function tentarNovamente() {
    setEstado({ status: 'carregando' })
    void carregar()
  }

  const titulo = nome ?? (estado.status === 'pronto' ? estado.nome : undefined) ?? 'Prêmios'
  const cabecalho = <Stack.Screen options={{ title: titulo }} />
  const puxarParaAtualizar = (
    <RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} />
  )

  if (estado.status === 'carregando') {
    return (
      <View style={styles.centro}>
        {cabecalho}
        <ActivityIndicator size="large" color={cores.navy} accessibilityLabel="Carregando prêmios" />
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
                  <Botao onPress={() => {}}>Resgatar</Botao>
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
    </>
  )
}

const styles = StyleSheet.create({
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
})
