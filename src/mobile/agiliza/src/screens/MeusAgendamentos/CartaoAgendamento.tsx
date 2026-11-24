import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import {
  STATUS_AGENDAMENTO,
  type AgendamentoDoCliente,
  type StatusAgendamento,
} from '@/services/agendamentosService'
import { cores, espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarDataHora } from '@/utils/formatacao'

const ROTULO_STATUS: Record<StatusAgendamento, string> = {
  [STATUS_AGENDAMENTO.PENDENTE]: 'pendente',
  [STATUS_AGENDAMENTO.CONCLUIDO]: 'concluído',
  [STATUS_AGENDAMENTO.CANCELADO]: 'cancelado',
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: 'não compareceu',
}

const CORES_STATUS: Record<StatusAgendamento, { fundo: string; texto: string }> = {
  [STATUS_AGENDAMENTO.PENDENTE]: { fundo: cores.informacaoFundo, texto: cores.navy },
  [STATUS_AGENDAMENTO.CONCLUIDO]: { fundo: cores.sucessoFundo, texto: cores.sucesso },
  [STATUS_AGENDAMENTO.CANCELADO]: { fundo: cores.perigoFundo, texto: cores.perigo },
  [STATUS_AGENDAMENTO.NAO_COMPARECEU]: { fundo: cores.neutro, texto: cores.textoSuave },
}

type CartaoAgendamentoProps = {
  agendamento: AgendamentoDoCliente
  cancelavel: boolean
  aoCancelar: (agendamento: AgendamentoDoCliente) => void
  notaAvaliacao?: number
  avaliavel?: boolean
  aoAvaliar?: (agendamento: AgendamentoDoCliente) => void
  agora?: Date
}

export function CartaoAgendamento({
  agendamento,
  cancelavel,
  aoCancelar,
  notaAvaliacao,
  avaliavel = false,
  aoAvaliar,
  agora,
}: CartaoAgendamentoProps) {
  const { estabelecimento, servico, profissional, status, dataHoraInicio } = agendamento
  const nomeProfissional = `${profissional.nome} ${profissional.sobrenome}`.trim()
  const estiloStatus = CORES_STATUS[status]
  const mostrarAvaliar = avaliavel && notaAvaliacao === undefined && !!aoAvaliar
  const mostrarAcoes = cancelavel || notaAvaliacao !== undefined || mostrarAvaliar

  return (
    <View style={styles.cartao}>
      <View style={styles.cabecalho}>
        <Text style={styles.estabelecimento}>{estabelecimento.nome}</Text>
        <View style={[styles.badge, { backgroundColor: estiloStatus.fundo }]}>
          <Text style={[styles.textoBadge, { color: estiloStatus.texto }]}>
            {ROTULO_STATUS[status]}
          </Text>
        </View>
      </View>

      <View style={styles.linhaData}>
        <Icone nome="relogio" tamanho={16} cor={cores.coral} />
        <Text style={styles.detalhe}>{formatarDataHora(dataHoraInicio, agora)}</Text>
      </View>

      <Text style={styles.detalhe}>{servico.nome}</Text>
      <Text style={styles.detalhe}>Profissional: {nomeProfissional}</Text>

      {mostrarAcoes && (
        <View style={styles.acoes}>
          {cancelavel && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Cancelar agendamento de ${servico.nome} em ${estabelecimento.nome}`}
              onPress={() => aoCancelar(agendamento)}
              style={({ pressed }) => [styles.botaoCancelar, pressed && styles.botaoCancelarPressionado]}
            >
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </Pressable>
          )}

          {notaAvaliacao !== undefined && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ver avaliação de ${servico.nome} com ${nomeProfissional} em ${estabelecimento.nome}: nota ${notaAvaliacao} de 5`}
              onPress={() => aoAvaliar?.(agendamento)}
              style={({ pressed }) => [styles.botaoAvaliado, pressed && styles.botaoAvaliadoPressionado]}
            >
              <Icone nome="estrela" tamanho={14} cor={cores.ouro} preenchido />
              <Text style={styles.textoAvaliado}>Avaliado {notaAvaliacao}</Text>
            </Pressable>
          )}

          {mostrarAvaliar && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Avaliar atendimento de ${servico.nome} com ${nomeProfissional} em ${estabelecimento.nome}`}
              onPress={() => aoAvaliar(agendamento)}
              style={({ pressed }) => [styles.botaoAvaliar, pressed && styles.botaoAvaliarPressionado]}
            >
              <Text style={styles.textoAvaliar}>Avaliar</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  cartao: {
    gap: 6,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raios.cartao,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: espacos.sm,
  },
  estabelecimento: {
    flex: 1,
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.navy,
  },
  badge: {
    paddingVertical: espacos.xs,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  textoBadge: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.pequeno,
  },
  linhaData: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detalhe: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  acoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: espacos.xs,
  },
  botaoCancelar: {
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: espacos.sm,
    borderRadius: raios.padrao,
  },
  botaoCancelarPressionado: {
    backgroundColor: cores.coralClaro,
  },
  textoCancelar: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.medio,
    color: cores.coral,
  },
  botaoAvaliar: {
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: espacos.md,
    borderWidth: 1,
    borderColor: cores.navy,
    borderRadius: raios.padrao,
    backgroundColor: cores.superficie,
  },
  botaoAvaliarPressionado: {
    backgroundColor: cores.informacaoFundo,
  },
  textoAvaliar: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.navy,
  },
  botaoAvaliado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.xs,
    minHeight: 36,
    paddingHorizontal: espacos.sm,
    borderRadius: raios.padrao,
  },
  botaoAvaliadoPressionado: {
    backgroundColor: cores.informacaoFundo,
  },
  textoAvaliado: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.pequeno,
    color: cores.navy,
  },
})
