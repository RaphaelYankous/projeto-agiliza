import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { LinhaInfo } from '@/components/LinhaInfo/LinhaInfo'
import { ListaOpcoes } from '@/components/ListaOpcoes/ListaOpcoes'
import {
  buscarEstabelecimento,
  listarServicosPublicos,
  type EstabelecimentoDetalhe,
  type ServicoPublico,
} from '@/services/estabelecimentoService'
import { listarProfissionaisPublicos, type ProfissionalDaLista } from '@/services/profissionaisService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { horaCurta } from '@/utils/horarios'
import { mascararTelefone } from '@/utils/mascaras'

export function DetalhesEstabelecimento() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [estabelecimento, setEstabelecimento] = useState<EstabelecimentoDetalhe>()
  const [servicos, setServicos] = useState<ServicoPublico[]>([])
  const [profissionais, setProfissionais] = useState<ProfissionalDaLista[]>([])
  const [servicoId, setServicoId] = useState<string>()
  const [profissionalId, setProfissionalId] = useState<string>()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string>()
  const [tentativa, setTentativa] = useState(0)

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
  }, [id, tentativa])

  function tentarDeNovo() {
    setErro(undefined)
    setCarregando(true)
    setTentativa((atual) => atual + 1)
  }

  const prestaOServico = (profissional: ProfissionalDaLista, servicoSelecionado: string) =>
    profissional.temHorarios && profissional.servicos.some((servico) => servico.id === servicoSelecionado)

  const servicoDisponivel = (servico: ServicoPublico) =>
    profissionais.some((profissional) => prestaOServico(profissional, servico.id))

  const nenhumDisponivel = !servicos.some(servicoDisponivel)

  const profissionaisDoServico = servicoId
    ? profissionais.filter((profissional) => prestaOServico(profissional, servicoId))
    : []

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
    setServicoId(novoServicoId)
    const selecionado = profissionais.find((profissional) => profissional.id === profissionalId)
    if (!selecionado || !prestaOServico(selecionado, novoServicoId)) setProfissionalId(undefined)
  }

  return (
    <>
      <Stack.Screen options={{ title: estabelecimento?.nome ?? 'Detalhes' }} />
      <ScrollView contentContainerStyle={styles.conteudo}>
        {carregando && (
          <View style={styles.carregando}>
            <ActivityIndicator color={cores.coral} />
            <Text style={styles.texto}>Carregando detalhes…</Text>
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
                    aoAlterar={setProfissionalId}
                  />
                ) : (
                  <Text style={styles.texto}>Escolha um serviço para ver os profissionais disponíveis.</Text>
                )}

                <Botao larguraTotal desabilitado={!servicoId || !profissionalId} onPress={agendarHorario}>
                  Agendar horário
                </Botao>
              </>
            )}
          </>
        )}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  conteudo: { padding: espacos.md, gap: espacos.sm, backgroundColor: cores.fundo },
  texto: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.normal, color: cores.texto },
  cartao: {
    gap: espacos.sm,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  carregando: { alignItems: 'center', gap: espacos.sm, paddingVertical: espacos.xl },
})
