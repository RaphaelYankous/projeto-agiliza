import { ScrollView, Text } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Esqueleto } from '@/components/Esqueleto/Esqueleto'
import { ListaAvaliacoes } from '@/components/ListaAvaliacoes/ListaAvaliacoes'
import { useCargaDaTela } from '@/hooks/useCargaDaTela'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'

const ERRO = 'Não foi possível carregar o seu estabelecimento.'

/** O gestor lê as avaliações e responde publicamente. */
export function AvaliacoesGestor() {
  const styles = useEstilos()
  const { carregando, semEstabelecimento, estabelecimento } = useCargaDaTela(async () => null, ERRO)

  let conteudo
  if (carregando) conteudo = <Esqueleto variante="lista" quantidade={4} rotulo="Carregando avaliações" />
  else if (semEstabelecimento) conteudo = <EstadoVazio icone="loja" titulo="Cadastre seu estabelecimento" descricao="As avaliações aparecem depois dos primeiros atendimentos." />
  else if (!estabelecimento) conteudo = <Alerta variante="erro">{ERRO}</Alerta>
  else conteudo = <ListaAvaliacoes estabelecimentoId={estabelecimento.id} gestor />

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={styles.descricao}>As respostas aparecem para todos na página do estabelecimento.</Text>
      {conteudo}
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores) => ({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacos.md, gap: espacos.md, paddingBottom: espacos.xxl },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
}))
