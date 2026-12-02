import { Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import { Botao } from '@/components/Botao/Botao'
import type { ServicoDaLista } from '@/services/servicosService'
import { formatarPreco } from '@/utils/formatacao'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type ServiceCardProps = {
  servico: ServicoDaLista
  aoEditar: (id: string) => void
  aoExcluir: (id: string) => void
}

export function ServiceCard({ servico, aoEditar, aoExcluir }: ServiceCardProps) {
  const styles = useEstilos()
  const cores = useCores()
  const unidade = servico.duracao === 1 ? 'minuto' : 'minutos'
  const detalhes = `${formatarPreco(servico.preco)} • ${servico.duracao} ${unidade}`

  return (
    <View style={styles.cartao}>
      <View style={styles.icone}>
        <Icone nome="tesoura" tamanho={24} cor={cores.textoSuave} />
      </View>

      <Text style={styles.nome}>{servico.nome}</Text>
      <Text style={styles.detalhes}>{detalhes}</Text>

      <View style={styles.acoes}>
        <View style={styles.botaoWrapper}>
          <Botao
            variante="contorno"
            compacto
            rotuloAcessivel={`Editar ${servico.nome}`}
            onPress={() => aoEditar(servico.id)}
          >
            Editar
          </Botao>
        </View>
        <View style={styles.botaoWrapper}>
          <Botao
            variante="perigoContorno"
            compacto
            rotuloAcessivel={`Excluir ${servico.nome}`}
            onPress={() => aoExcluir(servico.id)}
          >
            Excluir
          </Botao>
        </View>
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    padding: espacos.md,
    alignItems: 'center',
    marginBottom: espacos.sm,
    ...sombras.leve,
  },
  icone: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: cores.neutro,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espacos.sm,
  },
  nome: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
    textAlign: 'center',
    marginBottom: espacos.xs,
  },
  detalhes: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: espacos.md,
  },
  acoes: {
    flexDirection: 'row',
    gap: espacos.sm,
    width: '100%',
  },
  botaoWrapper: {
    flex: 1,
  },
}))
