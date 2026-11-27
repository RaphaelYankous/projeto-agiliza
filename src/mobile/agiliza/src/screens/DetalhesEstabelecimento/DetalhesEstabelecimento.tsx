import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Botao } from '@/components/Botao/Botao'
import { ListaOpcoes } from '@/components/ListaOpcoes/ListaOpcoes'
import {
  buscarEstabelecimento,
  listarServicosPublicos,
  type EstabelecimentoDetalhe,
  type Servico,
} from '@/services/estabelecimentoService'
import { listarProfissionaisPublicos, type ProfissionalDaLista } from '@/services/profissionaisService'
import { cores, espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'

export function DetalhesEstabelecimento() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [estabelecimento, setEstabelecimento] = useState<EstabelecimentoDetalhe>()
  const [servicos, setServicos] = useState<Servico[]>([])
  const [profissionais, setProfissionais] = useState<ProfissionalDaLista[]>([])
  const [servicoId, setServicoId] = useState<string>()
  const [profissionalId, setProfissionalId] = useState<string>()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string>()

  useEffect(() => {
    let ativo = true
    if (!id) return

    Promise.all([buscarEstabelecimento(id), listarServicosPublicos(id), listarProfissionaisPublicos(id)])
      .then(([dadosEstabelecimento, dadosServicos, dadosProfissionais]) => {
        if (!ativo) return
        setEstabelecimento(dadosEstabelecimento)
        setServicos(dadosServicos)
        setProfissionais(dadosProfissionais)
      })
      .catch(() => {
        if (ativo) setErro('Não foi possível carregar os detalhes do estabelecimento.')
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [id])

  const prestaOServico = (profissional: ProfissionalDaLista, servicoSelecionado: string) =>
    profissional.temHorarios && profissional.servicos.some((servico) => servico.id === servicoSelecionado)

  const profissionaisDoServico = servicoId
    ? profissionais.filter((profissional) => prestaOServico(profissional, servicoId))
    : []

  function escolherServico(novoServicoId: string) {
    setServicoId(novoServicoId)
    const selecionado = profissionais.find((profissional) => profissional.id === profissionalId)
    if (!selecionado || !prestaOServico(selecionado, novoServicoId)) setProfissionalId(undefined)
  }

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      {carregando && (
        <View style={styles.carregando}>
          <ActivityIndicator color={cores.coral} />
          <Text style={styles.texto}>Carregando detalhes…</Text>
        </View>
      )}
      {erro && <Text accessibilityRole="alert" style={styles.erro}>{erro}</Text>}
      {!carregando && !erro && estabelecimento && (
        <>
          <Text accessibilityRole="header" style={styles.titulo}>{estabelecimento.nome}</Text>
          <Text style={styles.texto}>{estabelecimento.endereco}</Text>
          {estabelecimento.descricao && <Text style={styles.descricao}>{estabelecimento.descricao}</Text>}

          <ListaOpcoes
            rotulo="Escolha um serviço"
            opcoes={servicos.map((servico) => ({
              valor: servico.id,
              rotulo: servico.nome,
              detalhe: formatarPreco(servico.preco),
            }))}
            valor={servicoId}
            aoAlterar={escolherServico}
          />

          {!servicoId && (
            <Text style={styles.texto}>Escolha um serviço para ver os profissionais disponíveis.</Text>
          )}
          {servicoId && profissionaisDoServico.length === 0 && (
            <Text style={styles.texto}>Nenhum profissional disponível para este serviço.</Text>
          )}
          {servicoId && profissionaisDoServico.length > 0 && (
            <ListaOpcoes
              rotulo="Escolha um profissional"
              opcoes={profissionaisDoServico.map((profissional) => ({
                valor: profissional.id,
                rotulo: `${profissional.nome} ${profissional.sobrenome}`,
                imagem: profissional.foto,
              }))}
              valor={profissionalId}
              aoAlterar={setProfissionalId}
            />
          )}

          <Botao larguraTotal desabilitado={!servicoId || !profissionalId} onPress={() => undefined}>
            Agendar horário
          </Botao>
          <Text style={styles.rodape}>A escolha da data e do horário será adicionada depois.</Text>
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  titulo: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.titulo, color: cores.texto },
  texto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.texto },
  carregando: { alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.xl },
  erro: { padding: espacos.md, fontFamily: fontes.media, color: cores.perigo, backgroundColor: cores.perigoFundo },
  rodape: { textAlign: 'center', fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
})
