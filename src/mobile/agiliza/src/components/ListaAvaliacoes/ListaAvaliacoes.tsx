import { useEffect, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Bloco } from '@/components/Esqueleto/Esqueleto'
import { Icone } from '@/components/Icone/Icone'
import { useCores } from '@/contexts/TemaContext'
import { useToast } from '@/contexts/ToastContext'
import { listarAvaliacoes, responderAvaliacao, tempoRelativo, type AvaliacaoPublica, type PaginaAvaliacoes } from '@/services/novidadesService'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'

const POR_PAGINA = 5

function Estrelas({ nota, tamanho = 14 }: { nota: number; tamanho?: number }) {
  const cores = useCores()
  return (
    <View style={{ flexDirection: 'row', gap: 1 }} accessibilityLabel={`${nota} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((posicao) => (
        <Icone key={posicao} nome="estrela" tamanho={tamanho} preenchido cor={posicao <= Math.round(nota) ? cores.ouro : cores.borda} />
      ))}
    </View>
  )
}

function Item({ avaliacao, gestor, aoAtualizar }: { avaliacao: AvaliacaoPublica; gestor: boolean; aoAtualizar: (item: AvaliacaoPublica) => void }) {
  const styles = useEstilos()
  const cores = useCores()
  const { mostrar } = useToast()
  const [respondendo, setRespondendo] = useState(false)
  const [texto, setTexto] = useState(avaliacao.resposta ?? '')
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (!texto.trim()) return
    setEnviando(true)
    try {
      aoAtualizar(await responderAvaliacao(avaliacao.id, texto.trim()))
      mostrar('Resposta publicada')
      setRespondendo(false)
    } catch {
      mostrar('Não foi possível publicar a resposta.', 'erro')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <View style={styles.item}>
      <View style={styles.itemTopo}>
        <View style={styles.avatar}><Text style={styles.avatarTexto}>{avaliacao.cliente.charAt(0)}</Text></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cliente}>{avaliacao.cliente}</Text>
          <View style={styles.linha}>
            <Estrelas nota={avaliacao.nota} tamanho={12} />
            <Text style={styles.quando}>{tempoRelativo(avaliacao.createdAt)}</Text>
          </View>
        </View>
      </View>
      {!!avaliacao.comentario && <Text style={styles.comentario}>{avaliacao.comentario}</Text>}
      {(avaliacao.servico || avaliacao.profissional) && (
        <Text style={styles.detalhe}>{[avaliacao.servico, avaliacao.profissional && `com ${avaliacao.profissional}`].filter(Boolean).join(' ')}</Text>
      )}
      {!!avaliacao.resposta && !respondendo && (
        <View style={styles.resposta}>
          <Text style={styles.respostaTitulo}>Resposta do estabelecimento</Text>
          <Text style={styles.respostaTexto}>{avaliacao.resposta}</Text>
        </View>
      )}
      {gestor && !respondendo && (
        <Pressable accessibilityRole="button" onPress={() => setRespondendo(true)} style={styles.botaoResponder} hitSlop={6}>
          <Icone nome={avaliacao.resposta ? 'lapis' : 'email'} tamanho={14} cor={cores.textoSuave} />
          <Text style={styles.botaoResponderTexto}>{avaliacao.resposta ? 'Editar resposta' : 'Responder'}</Text>
        </Pressable>
      )}
      {respondendo && (
        <View style={styles.formulario}>
          <TextInput
            accessibilityLabel="Sua resposta pública"
            value={texto}
            onChangeText={setTexto}
            multiline
            maxLength={500}
            placeholder="Agradeça pela visita…"
            placeholderTextColor={cores.textoSuave}
            style={styles.campo}
            autoFocus
          />
          <View style={styles.linha}>
            <View style={{ flex: 1 }}><Botao variante="contorno" compacto onPress={() => setRespondendo(false)}>Cancelar</Botao></View>
            <View style={{ flex: 1 }}><Botao compacto carregando={enviando} textoCarregando="Publicando…" desabilitado={!texto.trim()} onPress={() => void enviar()}>Publicar</Botao></View>
          </View>
        </View>
      )}
    </View>
  )
}

/** Resumo das notas + lista de avaliações. Com `gestor`, permite responder. */
export function ListaAvaliacoes({ estabelecimentoId, gestor = false }: { estabelecimentoId: string; gestor?: boolean }) {
  const styles = useEstilos()
  const [pagina, setPagina] = useState<PaginaAvaliacoes | null>(null)
  const [itens, setItens] = useState<AvaliacaoPublica[]>([])
  const [erro, setErro] = useState(false)
  const [carregandoMais, setCarregandoMais] = useState(false)

  useEffect(() => {
    let ativo = true
    listarAvaliacoes(estabelecimentoId, 1, POR_PAGINA)
      .then((resposta) => { if (ativo) { setPagina(resposta); setItens(resposta.itens) } })
      .catch(() => { if (ativo) setErro(true) })
    return () => { ativo = false }
  }, [estabelecimentoId])

  if (erro) return <EstadoVazio icone="estrela" titulo="Avaliações indisponíveis no momento" />
  if (!pagina) {
    return (
      <View style={{ gap: espacos.sm }} accessibilityLabel="Carregando avaliações">
        <Bloco altura={90} />
        <Bloco largura="70%" />
      </View>
    )
  }
  if (pagina.total === 0) {
    return <EstadoVazio icone="estrela" titulo="Ainda sem avaliações" descricao={gestor ? 'As notas dos clientes aparecem aqui.' : 'Seja o primeiro a avaliar depois do atendimento.'} />
  }

  async function carregarMais() {
    setCarregandoMais(true)
    try {
      const proxima = await listarAvaliacoes(estabelecimentoId, Math.floor(itens.length / POR_PAGINA) + 1, POR_PAGINA)
      setItens((atuais) => [...atuais, ...proxima.itens.filter((novo) => !atuais.some((item) => item.id === novo.id))])
    } finally {
      setCarregandoMais(false)
    }
  }

  return (
    <View style={styles.lista}>
      <View style={styles.resumo}>
        <View style={styles.media}>
          <Text style={styles.mediaValor}>{pagina.media?.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) ?? '—'}</Text>
          <Estrelas nota={pagina.media ?? 0} />
          <Text style={styles.total}>{pagina.total} avaliações</Text>
        </View>
        <View style={styles.distribuicao}>
          {(['5', '4', '3', '2', '1'] as const).map((nota) => {
            const quantidade = pagina.distribuicao[nota] ?? 0
            return (
              <View key={nota} style={styles.linhaDistribuicao}>
                <Text style={styles.notaRotulo}>{nota}</Text>
                <View style={styles.barra}>
                  <View style={[styles.barraCheia, { width: `${pagina.total ? (quantidade / pagina.total) * 100 : 0}%` }]} />
                </View>
              </View>
            )
          })}
        </View>
      </View>
      {itens.map((avaliacao, indice) => (
        <Animated.View key={avaliacao.id} entering={FadeInDown.delay(Math.min(indice, 5) * 50)}>
          <Item avaliacao={avaliacao} gestor={gestor} aoAtualizar={(nova) => setItens((atuais) => atuais.map((item) => (item.id === nova.id ? nova : item)))} />
        </Animated.View>
      ))}
      {itens.length < pagina.total && (
        <Botao variante="contorno" carregando={carregandoMais} textoCarregando="Carregando…" onPress={() => void carregarMais()}>
          Ver mais avaliações
        </Botao>
      )}
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  lista: { gap: espacos.md },
  resumo: { flexDirection: 'row', alignItems: 'center', gap: espacos.lg, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.navySuave },
  media: { alignItems: 'center', gap: 4 },
  mediaValor: { fontFamily: fontes.negrito, fontSize: 40, color: cores.texto },
  total: { fontFamily: fontes.regular, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  distribuicao: { flex: 1, gap: 6 },
  linhaDistribuicao: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  notaRotulo: { width: 10, fontFamily: fontes.media, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  barra: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: cores.neutro },
  barraCheia: { height: '100%', borderRadius: 3, backgroundColor: cores.ouro },
  item: { gap: espacos.sm, padding: espacos.md, borderRadius: raios.cartao, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.linhaSuave },
  itemTopo: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.neutro },
  avatarTexto: { fontFamily: fontes.seminegrito, color: cores.textoSuave },
  cliente: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacos.sm },
  quando: { fontFamily: fontes.regular, fontSize: tamanhosFonte.minimo, color: cores.textoSuave },
  comentario: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.texto, lineHeight: 20 },
  detalhe: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  resposta: { gap: 2, marginLeft: espacos.md, paddingLeft: espacos.sm, borderLeftWidth: 2, borderLeftColor: cores.borda },
  respostaTitulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  respostaTexto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  botaoResponder: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  botaoResponderTexto: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.coralEscuro },
  formulario: { gap: espacos.sm },
  campo: { minHeight: 80, padding: espacos.sm, borderRadius: raios.padrao, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo, color: cores.texto, fontFamily: fontes.regular, textAlignVertical: 'top' },
}))
