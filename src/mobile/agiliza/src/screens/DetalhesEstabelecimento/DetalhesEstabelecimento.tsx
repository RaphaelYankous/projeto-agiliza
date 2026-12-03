import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { ListaAvaliacoes } from '@/components/ListaAvaliacoes/ListaAvaliacoes'
import { useFavoritos } from '@/contexts/FavoritosContext'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { CarrosselFotos, type FotoCarrossel } from '@/components/CarrosselFotos/CarrosselFotos'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Icone } from '@/components/Icone/Icone'
import { LinhaInfo } from '@/components/LinhaInfo/LinhaInfo'
import { ListaOpcoes } from '@/components/ListaOpcoes/ListaOpcoes'
import { SeloFidelidade } from '@/components/SeloFidelidade/SeloFidelidade'
import {
  buscarEstabelecimento,
  listarServicosPublicos,
  urlFotoEstabelecimento,
  type EstabelecimentoDetalhe,
  type ServicoPublico,
} from '@/services/estabelecimentoService'
import { listarFotosGaleria, urlFotoGaleria, type FotoGaleria } from '@/services/galeriaService'
import { listarProfissionaisPublicos, type ProfissionalDaLista } from '@/services/profissionaisService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { horaCurta } from '@/utils/horarios'
import { mascararTelefone } from '@/utils/mascaras'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Escolha = {
  servicoId?: string
  profissionalId?: string
}

function prestaOServico(profissional: ProfissionalDaLista, servicoId: string) {
  return profissional.temHorarios && profissional.servicos.some((servico) => servico.id === servicoId)
}

function escolhaValida(escolha: Escolha, servicos: ServicoPublico[], profissionais: ProfissionalDaLista[]): Escolha {
  const { servicoId, profissionalId } = escolha
  const servicoMantido =
    servicoId &&
    servicos.some((servico) => servico.id === servicoId) &&
    profissionais.some((profissional) => prestaOServico(profissional, servicoId))
  if (!servicoMantido) return {}

  const profissionalMantido = profissionais.some(
    (profissional) => profissional.id === profissionalId && prestaOServico(profissional, servicoId),
  )
  return profissionalMantido ? escolha : { servicoId }
}

function BotaoFavoritoCabecalho({ id, nome }: { id: string; nome: string }) {
  const { ativo, ehFavorito, alternar } = useFavoritos()
  const escala = useSharedValue(1)
  const animado = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }))
  if (!ativo) return null
  const marcado = ehFavorito(id)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={marcado ? `Remover ${nome} dos favoritos` : `Favoritar ${nome}`}
      accessibilityState={{ selected: marcado }}
      hitSlop={10}
      style={{ marginRight: 12 }}
      onPress={() => {
        escala.set(withSequence(withSpring(1.35, { damping: 6 }), withSpring(1)))
        alternar(id)
      }}
    >
      <Animated.View style={animado}>
        <Icone nome="coracao" cor={marcado ? '#f4705f' : '#ffffff'} preenchido={marcado} />
      </Animated.View>
    </Pressable>
  )
}

export function DetalhesEstabelecimento() {
  const styles = useEstilos()
  const cores = useCores()
  const { id } = useLocalSearchParams<{ id: string }>()
  const [estabelecimento, setEstabelecimento] = useState<EstabelecimentoDetalhe>()
  const [servicos, setServicos] = useState<ServicoPublico[]>([])
  const [profissionais, setProfissionais] = useState<ProfissionalDaLista[]>([])
  const [galeria, setGaleria] = useState<FotoGaleria[]>([])
  const [escolha, setEscolha] = useState<Escolha>({})
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState<string>()
  const [erroAtualizacao, setErroAtualizacao] = useState<string>()
  const [tentativa, setTentativa] = useState(0)
  const tipoDaCarga = useRef<'carga' | 'atualizacao'>('carga')
  const { servicoId, profissionalId } = escolha

  useEffect(() => {
    let ativo = true
    if (!id) return

    Promise.all([buscarEstabelecimento(id), listarServicosPublicos(id), listarProfissionaisPublicos(id)])
      .then(([dadosEstabelecimento, dadosServicos, dadosProfissionais]) => {
        if (!ativo) return
        setEstabelecimento(dadosEstabelecimento)
        setServicos(dadosServicos)
        setProfissionais(dadosProfissionais)
        setErroAtualizacao(undefined)
        setEscolha((atual) => escolhaValida(atual, dadosServicos, dadosProfissionais))
      })
      .catch(() => {
        if (!ativo) return
        if (tipoDaCarga.current === 'atualizacao') {
          setErroAtualizacao('Não foi possível atualizar os detalhes do estabelecimento.')
        } else {
          setErro('Não foi possível carregar os detalhes do estabelecimento.')
        }
      })
      .finally(() => {
        if (!ativo) return
        setCarregando(false)
        setAtualizando(false)
      })

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  useEffect(() => {
    let ativo = true
    if (!id) return

    listarFotosGaleria(id)
      .then((fotos) => {
        if (ativo) setGaleria(fotos)
      })
      .catch(() => {})

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  function tentarDeNovo() {
    tipoDaCarga.current = 'carga'
    setErro(undefined)
    setCarregando(true)
    setTentativa((atual) => atual + 1)
  }

  function atualizar() {
    tipoDaCarga.current = 'atualizacao'
    setAtualizando(true)
    setTentativa((atual) => atual + 1)
  }

  const servicoDisponivel = (servico: ServicoPublico) =>
    profissionais.some((profissional) => prestaOServico(profissional, servico.id))

  const nenhumDisponivel = !servicos.some(servicoDisponivel)

  const profissionaisDoServico = servicoId
    ? profissionais.filter((profissional) => prestaOServico(profissional, servicoId))
    : []

  function fotosDoCarrossel(detalhe: EstabelecimentoDetalhe): FotoCarrossel[] {
    const principal = urlFotoEstabelecimento(detalhe.id, detalhe.fotoAtualizadaEm)
    const daGaleria = galeria.map((foto) => ({ chave: foto.id, uri: urlFotoGaleria(detalhe.id, foto.id) }))
    return principal ? [{ chave: 'principal', uri: principal }, ...daGaleria] : daGaleria
  }

  function agendarHorario() {
    const servico = servicos.find((item) => item.id === servicoId)
    const profissional = profissionais.find((item) => item.id === profissionalId)
    if (!servico || !profissional) return

    router.push({
      pathname: '/cliente/horarios',
      params: {
        estabelecimentoId: id,
        servicoId: servico.id,
        profissionalId: profissional.id,
        servicoNome: servico.nome,
        profissionalNome: `${profissional.nome} ${profissional.sobrenome}`,
        duracao: String(servico.duracao),
      },
    })
  }

  function escolherServico(novoServicoId: string) {
    setEscolha((atual) => {
      const selecionado = profissionais.find((profissional) => profissional.id === atual.profissionalId)
      const mantemProfissional = selecionado && prestaOServico(selecionado, novoServicoId)
      return { servicoId: novoServicoId, profissionalId: mantemProfissional ? atual.profissionalId : undefined }
    })
  }

  function escolherProfissional(novoProfissionalId: string) {
    setEscolha((atual) => ({ ...atual, profissionalId: novoProfissionalId }))
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: estabelecimento?.nome ?? 'Detalhes',
          headerRight: () => (estabelecimento ? <BotaoFavoritoCabecalho id={estabelecimento.id} nome={estabelecimento.nome} /> : null),
        }}
      />
      <ScrollView
        testID="detalhes-estabelecimento"
        contentContainerStyle={styles.conteudo}
        refreshControl={
          <RefreshControl refreshing={atualizando} onRefresh={erro ? tentarDeNovo : atualizar} colors={[cores.coral]} tintColor={cores.coral} />
        }
      >
        {carregando && (
          <View>
            <View style={styles.carregando}>
              <ActivityIndicator color={cores.texto} />
              <Text style={styles.texto}>Carregando detalhes…</Text>
            </View>
            <Esqueleto variante="detalhe" quantidade={2} rotulo="Carregando detalhes" />
          </View>
        )}
        {erro && (
          <>
            <Alerta variante="erro">{erro}</Alerta>
            <Botao variante="secundario" larguraTotal onPress={tentarDeNovo}>
              Tentar novamente
            </Botao>
          </>
        )}
        {!carregando && !erro && estabelecimento && (
          <>
            {erroAtualizacao ? <Alerta variante="erro">{erroAtualizacao}</Alerta> : null}
            <CarrosselFotos fotos={fotosDoCarrossel(estabelecimento)} nome={estabelecimento.nome} />
            {estabelecimento.descricao ? <Text style={styles.descricao}>{estabelecimento.descricao}</Text> : null}
            <View style={styles.cartao}>
              <LinhaInfo icone="local" rotulo="Endereço" valor={estabelecimento.endereco} />
              {estabelecimento.horarioAbertura && estabelecimento.horarioFechamento ? (
                <LinhaInfo
                  icone="relogio"
                  rotulo="Horário de funcionamento"
                  valor={`${horaCurta(estabelecimento.horarioAbertura)} às ${horaCurta(estabelecimento.horarioFechamento)}`}
                />
              ) : null}
              {estabelecimento.telefone ? (
                <LinhaInfo icone="telefone" rotulo="Telefone" valor={mascararTelefone(estabelecimento.telefone)} />
              ) : null}
            </View>
            {estabelecimento.fidelidade ? (
              <View style={styles.fidelidade}>
                <SeloFidelidade />
                <View style={styles.fidelidadeTextos}>
                  <Text style={styles.fidelidadeTitulo}>Programa de fidelidade</Text>
                  <Text style={styles.fidelidadeDescricao}>
                    Ganhe pontos a cada atendimento concluído e troque por prêmios.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() =>
                      router.push({
                        pathname: '/cliente/fidelidade/[id]',
                        params: { id: estabelecimento.id, nome: estabelecimento.nome },
                      })
                    }
                    style={({ pressed }) => [styles.verPremios, pressed && styles.pressionado]}
                  >
                    <Text style={styles.verPremiosTexto}>Ver prêmios</Text>
                    <Icone nome="seta-direita" tamanho={16} cor={cores.ouroEscuro} />
                  </Pressable>
                </View>
              </View>
            ) : null}

            {nenhumDisponivel ? (
              <EstadoVazio
                icone="tesoura"
                titulo="Nenhum serviço disponível no momento"
                descricao="Este estabelecimento ainda não tem horários para agendamento."
              />
            ) : (
              <>
                <ListaOpcoes
                  rotulo="Escolha um serviço"
                  opcoes={servicos.map((servico) => {
                    const disponivel = servicoDisponivel(servico)
                    return {
                      valor: servico.id,
                      rotulo: servico.nome,
                      detalhe: `${formatarPreco(servico.preco)} · ${servico.duracao} min`,
                      desabilitada: !disponivel,
                      aviso: disponivel ? undefined : 'Indisponível no momento',
                    }
                  })}
                  valor={servicoId}
                  aoAlterar={escolherServico}
                />

                {servicoId ? (
                  <ListaOpcoes
                    rotulo="Escolha um profissional"
                    opcoes={profissionaisDoServico.map((profissional) => ({
                      valor: profissional.id,
                      rotulo: `${profissional.nome} ${profissional.sobrenome}`,
                      imagem: profissional.foto,
                    }))}
                    valor={profissionalId}
                    aoAlterar={escolherProfissional}
                  />
                ) : (
                  <Text style={styles.texto}>Escolha um serviço para ver os profissionais disponíveis.</Text>
                )}

                <Botao larguraTotal desabilitado={!servicoId || !profissionalId} onPress={agendarHorario}>
                  Agendar horário
                </Botao>
              </>
            )}

            <Text accessibilityRole="header" style={styles.tituloAvaliacoes}>Avaliações</Text>
            <ListaAvaliacoes estabelecimentoId={estabelecimento.id} />
          </>
        )}
      </ScrollView>
    </>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  tituloAvaliacoes: { marginTop: espacos.lg, fontFamily: fontes.negrito, fontSize: tamanhosFonte.secao, color: cores.texto },
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  texto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.normal, color: cores.texto },
  cartao: {
    gap: espacos.sm,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  carregando: { alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.xl },
  fidelidade: { flexDirection: 'row', gap: espacos.md, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  fidelidadeTextos: { flex: 1, gap: espacos.xs },
  fidelidadeTitulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  fidelidadeDescricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  verPremios: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 2, marginTop: espacos.xs },
  verPremiosTexto: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.coralEscuro },
  pressionado: { opacity: 0.7 },
}))
