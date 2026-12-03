import { router, useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { iniciaisDe } from '@/components/Avatar/Avatar'
import { Botao } from '@/components/Botao/Botao'
import { CampoFoto } from '@/components/CampoFoto/CampoFoto'
import { EditorNome } from '@/components/EditorNome/EditorNome'
import { Icone } from '@/components/Icone/Icone'
import { ItemAtalho } from '@/components/ItemAtalho/ItemAtalho'
import { SeletorAparencia } from '@/components/SeletorAparencia/SeletorAparencia'
import { PainelConfirmacao } from '@/components/PainelConfirmacao/PainelConfirmacao'
import { useAuth } from '@/contexts/AuthContext'
import type { FotoEscolhida } from '@/services/fotoAparelho'
import {
  atualizarFoto, atualizarNome, consultarAvaliacoes, consultarPerfil, mensagemDeErroDoPerfil, removerFoto,
  type AvaliacoesProfissional, type MeuPerfilProfissional,
} from '@/services/perfilProfissionalService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type EstadoAvaliacoes =
  | { status: 'carregando' }
  | { status: 'erro' }
  | { status: 'pronto'; dados: AvaliacoesProfissional }

export function PerfilProfissional() {
  const styles = useEstilos()
  const cores = useCores()
  const { sair } = useAuth()
  const [perfil, setPerfil] = useState<MeuPerfilProfissional | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState('')
  const [avaliacoes, setAvaliacoes] = useState<EstadoAvaliacoes>({ status: 'carregando' })
  const [secao, setSecao] = useState<'servicos' | 'avaliacoes' | null>(null)
  const [editandoNome, setEditandoNome] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const [removendoFoto, setRemovendoFoto] = useState(false)
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false)
  const [erroFoto, setErroFoto] = useState('')
  const ultimaCarga = useRef(0)
  const revisaoPerfil = useRef(0)
  const fotoOcupada = enviandoFoto || removendoFoto

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const revisao = revisaoPerfil.current
    const atual = () => carga === ultimaCarga.current
    const buscarPerfil = async () => {
      try {
        const dados = await consultarPerfil()
        if (atual() && revisao === revisaoPerfil.current) { setPerfil(dados); setErro('') }
      } catch (falha) {
        if (atual() && revisao === revisaoPerfil.current) setErro(mensagemDeErroDoPerfil(falha))
      } finally {
        if (atual()) setCarregando(false)
      }
    }
    const buscarAvaliacoes = async () => {
      try {
        const dados = await consultarAvaliacoes()
        if (atual()) setAvaliacoes({ status: 'pronto', dados })
      } catch {
        if (atual()) setAvaliacoes({ status: 'erro' })
      }
    }
    await Promise.all([buscarPerfil(), buscarAvaliacoes()])
    if (atual()) setAtualizando(false)
  }, [])

  useFocusEffect(useCallback(() => {
    void carregar()
    return () => { ultimaCarga.current++ }
  }, [carregar]))

  function atualizar() {
    if (fotoOcupada || editandoNome) return
    setAtualizando(true)
    void carregar()
  }

  async function salvarNome(nome: string, sobrenome: string) {
    // Uma carga anterior não deve substituir a edição recém-salva.
    revisaoPerfil.current++
    const atualizado = await atualizarNome(nome, sobrenome)
    setPerfil((atual) => atual ? { ...atual, ...atualizado } : atual)
  }

  async function enviarFoto(foto: FotoEscolhida) {
    if (fotoOcupada) return
    revisaoPerfil.current++
    setErroFoto('')
    setEnviandoFoto(true)
    try {
      const atualizado = await atualizarFoto(foto)
      setPerfil((atual) => atual ? { ...atual, ...atualizado } : atual)
    } catch {
      setErroFoto('Não foi possível salvar a foto. Confira o formato e tente novamente.')
    } finally {
      setEnviandoFoto(false)
    }
  }

  async function excluirFoto() {
    if (fotoOcupada) return
    revisaoPerfil.current++
    setErroFoto('')
    setRemovendoFoto(true)
    try {
      const atualizado = await removerFoto()
      setPerfil((atual) => atual ? { ...atual, ...atualizado } : atual)
      setConfirmandoRemocao(false)
    } catch {
      setErroFoto('Não foi possível remover a foto. Tente novamente.')
    } finally {
      setRemovendoFoto(false)
    }
  }

  return (
    <ScrollView
      testID="perfil-profissional"
      style={styles.pagina}
      contentContainerStyle={styles.conteudo}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
    >
      <Text accessibilityRole="header" style={styles.titulo}>Perfil profissional</Text>
      {carregando && <ActivityIndicator color={cores.texto} accessibilityLabel="Carregando perfil" />}
      {erro ? <Alerta variante="erro">{erro}</Alerta> : null}
      {!carregando && !perfil && <Botao variante="secundario" onPress={atualizar}>Tentar novamente</Botao>}
      {perfil && (
        <>
          <View style={styles.resumo}>
            <CampoFoto
              rotulo={perfil.foto ? 'Alterar foto' : 'Adicionar foto'}
              fotoAtual={perfil.foto}
              iniciais={iniciaisDe(perfil.nome, perfil.sobrenome)}
              legenda=""
              desabilitado={fotoOcupada}
              permitirRemoverFotoAtual
              aoEscolher={(foto) => void enviarFoto(foto)}
              aoRemover={() => { setErroFoto(''); setConfirmandoRemocao(true) }}
              aoFalhar={setErroFoto}
            />
            {enviandoFoto && <Text accessibilityLiveRegion="polite" style={styles.descricao}>Enviando foto…</Text>}
            <Text style={styles.nome}>{perfil.nome} {perfil.sobrenome}</Text>
            <Botao variante="contorno" onPress={() => setEditandoNome(true)}>Editar nome</Botao>
            <Text style={styles.descricao}>{perfil.funcao} · {perfil.estabelecimento}</Text>
            {avaliacoes.status === 'carregando' ? <Text style={styles.descricao}>Carregando avaliações…</Text> :
              avaliacoes.status === 'erro' ? <Text style={styles.descricao}>Avaliações indisponíveis no momento</Text> :
                <View style={styles.nota}>
                  <Icone nome="estrela" cor={cores.ouroEscuro} tamanho={18} preenchido />
                  <Text style={styles.textoNota}>
                    {avaliacoes.dados.media === null ? 'Sem nota' : avaliacoes.dados.media.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} ({avaliacoes.dados.quantidade} {avaliacoes.dados.quantidade === 1 ? 'avaliação' : 'avaliações'})
                  </Text>
                </View>}
          </View>
          {erroFoto && !confirmandoRemocao ? <Alerta variante="erro">{erroFoto}</Alerta> : null}
          <Text accessibilityRole="header" style={styles.tituloSecao}>Conta profissional</Text>
          <ItemAtalho
            icone="tesoura" rotulo="Meus serviços"
            descricao="Consulte serviços, preços e duração do estabelecimento"
            expandido={secao === 'servicos'}
            onPress={() => setSecao(secao === 'servicos' ? null : 'servicos')}
          />
          {secao === 'servicos' && (
            <View style={styles.painel}>
              <Text style={styles.descricao}>Serviços oferecidos por {perfil.estabelecimento}. A edição é feita pelo gestor.</Text>
              {perfil.servicos.length === 0 ? <Text style={styles.texto}>Nenhum serviço cadastrado neste estabelecimento.</Text> :
                perfil.servicos.map((servico) => (
                  <View key={servico.id} style={styles.item}>
                    <Text style={styles.rotulo}>{servico.nome}</Text>
                    <Text style={styles.descricao}>{(servico.preco / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} · {servico.duracao} min</Text>
                  </View>
                ))}
            </View>
          )}
          <ItemAtalho
            icone="estrela" rotulo="Avaliações recebidas" descricao="Veja os comentários dos clientes"
            expandido={secao === 'avaliacoes'}
            onPress={() => setSecao(secao === 'avaliacoes' ? null : 'avaliacoes')}
          />
          {secao === 'avaliacoes' && (
            <View style={styles.painel}>
              {avaliacoes.status === 'carregando' ? <Text style={styles.descricao}>Carregando avaliações…</Text> :
                avaliacoes.status === 'erro' ? <Alerta variante="erro">Não foi possível carregar as avaliações.</Alerta> :
                  avaliacoes.dados.quantidade === 0 ? <Text style={styles.texto}>Nenhuma avaliação recebida ainda.</Text> :
                    avaliacoes.dados.avaliacoes.map((avaliacao) => (
                      <View key={avaliacao.id} style={styles.item}>
                        <View style={styles.nota}>
                          <Icone nome="estrela" cor={cores.ouroEscuro} tamanho={18} preenchido />
                          <Text style={styles.rotulo}>{avaliacao.nota}/5</Text>
                        </View>
                        <Text style={styles.texto}>{avaliacao.comentario || 'Sem comentário'}</Text>
                      </View>
                    ))}
            </View>
          )}
        </>
      )}
      <ItemAtalho
        icone="ajuda"
        rotulo="Ajuda"
        descricao="Fale com o suporte por e-mail ou WhatsApp"
        onPress={() => router.push('/profissional/fale-conosco')}
      />
      <SeletorAparencia />
      <ItemAtalho icone="sair" rotulo="Sair" descricao="Encerrar sessão" onPress={sair} />
      {perfil && editandoNome && (
        <EditorNome nome={perfil.nome} sobrenome={perfil.sobrenome} aoSalvar={salvarNome} aoFechar={() => setEditandoNome(false)} />
      )}
      <PainelConfirmacao
        visivel={confirmandoRemocao}
        titulo="Remover foto"
        descricao="Deseja remover sua foto de perfil? As iniciais voltam a aparecer no lugar."
        detalhes={[]}
        erro={erroFoto}
        rotuloConfirmar="Remover foto"
        varianteConfirmar="perigo"
        carregando={removendoFoto}
        textoCarregando="Removendo…"
        aoConfirmar={() => void excluirFoto()}
        aoFechar={() => setConfirmandoRemocao(false)}
      />
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, paddingBottom: espacos.xl, gap: espacos.md, width: '100%', maxWidth: 820, alignSelf: 'center' },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto, textAlign: 'center' },
  resumo: { alignItems: 'center', gap: espacos.sm, padding: espacos.md, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.linhaSuave, borderRadius: raios.cartao, ...sombras.leve },
  nome: { fontFamily: fontes.negrito, fontSize: 20, color: cores.texto, textAlign: 'center' },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
  texto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.texto },
  rotulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.medio, color: cores.texto },
  tituloSecao: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.normal, color: cores.texto, marginTop: espacos.sm },
  nota: { flexDirection: 'row', alignItems: 'center', gap: espacos.xs },
  textoNota: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.pequeno, color: cores.ouroEscuro },
  painel: { gap: espacos.md, padding: espacos.md, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, borderRadius: raios.padrao },
  item: { gap: espacos.xs, paddingBottom: espacos.sm, borderBottomWidth: 1, borderBottomColor: cores.borda },
}))
