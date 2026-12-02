import { Text, View } from 'react-native'
import { BotaoIcone } from '@/components/BotaoIcone/BotaoIcone'
import { Icone } from '@/components/Icone/Icone'
import { TabelaDetalhes } from '@/components/TabelaDetalhes/TabelaDetalhes'
import type { ComprovanteResgate as Comprovante } from '@/services/fidelidadeService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarDataHoraCompleta } from '@/utils/formatacao'
import { pontos } from '@/utils/formatoPremio'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type ComprovanteResgateProps = {
  comprovante: Comprovante
  aoFechar: () => void
}

export function ComprovanteResgate({ comprovante, aoFechar }: ComprovanteResgateProps) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View style={styles.cartao} testID="comprovante-resgate">
      <View style={styles.cabecalho}>
        <View style={styles.titulo}>
          <Icone nome="confirmar" cor={cores.sucesso} tamanho={22} />
          <Text accessibilityRole="header" style={styles.textoTitulo}>
            Resgate confirmado
          </Text>
        </View>
        <BotaoIcone icone="fechar" rotulo="Fechar comprovante" onPress={aoFechar} />
      </View>
      <TabelaDetalhes
        detalhes={[
          { rotulo: 'Estabelecimento', valor: comprovante.estabelecimento.nome },
          { rotulo: 'Serviço', valor: comprovante.servico.nome },
          { rotulo: 'Desconto', valor: `${comprovante.desconto}%` },
          { rotulo: 'Pontos usados', valor: pontos(comprovante.pontosGastos) },
          { rotulo: 'Data e hora', valor: formatarDataHoraCompleta(comprovante.dataHora) },
        ]}
      />
      <View style={styles.rodape}>
        <Text style={styles.balcao}>Apresente este comprovante no balcão.</Text>
        <Text style={styles.email}>Uma cópia também é enviada para o seu e-mail.</Text>
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  cartao: {
    gap: espacos.md,
    padding: espacos.md,
    borderWidth: 2,
    borderColor: cores.sucesso,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacos.sm,
  },
  titulo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
  },
  textoTitulo: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.normal,
    color: cores.sucesso,
  },
  rodape: {
    gap: espacos.xs,
  },
  balcao: {
    fontFamily: fontes.negrito,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
  email: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
}))
