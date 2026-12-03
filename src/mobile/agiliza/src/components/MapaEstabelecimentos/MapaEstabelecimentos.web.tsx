import { Text, View } from 'react-native'
import { Icone } from '@/components/Icone/Icone'
import type { Posicao } from '@/hooks/useLocalizacao'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type Props = {
  estabelecimentos: EstabelecimentoBusca[]
  cliente?: Posicao | null
}

export function MapaEstabelecimentos({ estabelecimentos }: Props) {
  const styles = useEstilos()
  const cores = useCores()
  return (
    <View accessible accessibilityLabel="Mapa dos estabelecimentos" style={styles.mapa}>
      <View style={styles.linhaMapa} />
      <View style={styles.linhaMapaVertical} />
      {estabelecimentos.slice(0, 8).map((estabelecimento, indice) => (
        <View
          key={estabelecimento.id}
          style={[styles.marcador, [styles.marcadorUm, styles.marcadorDois, styles.marcadorTres][indice % 3]]}
        >
          <Icone nome="local" tamanho={22} cor={cores.coral} />
        </View>
      ))}
      <View style={styles.mapaLegenda}>
        <Icone nome="local" tamanho={16} cor={cores.coral} />
        <Text style={styles.mapaTexto}>Estabelecimentos próximos</Text>
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores) => ({
  mapa: { height: 190, marginTop: espacos.sm, overflow: 'hidden', borderRadius: raios.cartao, backgroundColor: '#dce9e4' },
  linhaMapa: { position: 'absolute', top: 82, left: -30, width: '130%', height: 22, transform: [{ rotate: '-12deg' }], backgroundColor: '#f7f3dd' },
  linhaMapaVertical: { position: 'absolute', top: -20, left: '55%', width: 18, height: 240, transform: [{ rotate: '22deg' }], backgroundColor: '#f7f3dd' },
  mapaLegenda: { position: 'absolute', right: espacos.sm, bottom: espacos.sm, flexDirection: 'row', alignItems: 'center', gap: 4, padding: espacos.sm, borderRadius: raios.padrao, backgroundColor: 'rgba(255,255,255,0.9)' },
  mapaTexto: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.texto },
  marcador: { position: 'absolute' },
  marcadorUm: { top: 45, left: '25%' },
  marcadorDois: { top: 105, left: '67%' },
  marcadorTres: { top: 70, left: '82%' },
}))
