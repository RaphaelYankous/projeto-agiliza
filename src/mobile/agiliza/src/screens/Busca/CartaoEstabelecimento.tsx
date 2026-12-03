import { Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import { FotoEstabelecimento } from '@/components/FotoEstabelecimento/FotoEstabelecimento'
import { SeloFidelidade } from '@/components/SeloFidelidade/SeloFidelidade'
import type { EstabelecimentoBusca } from '@/services/estabelecimentoService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { formatarPreco } from '@/utils/formatacao'
import { criarEstilos } from '@/styles/criarEstilos'

function decimal(valor: number): string {
  return valor.toFixed(1).replace('.', ',')
}

function distancia(valor: number | null): string | null {
  if (valor === null) return null
  return valor < 1 ? `${Math.round(valor * 1000)} m` : `${decimal(valor)} km`
}

function nota(media: number | null, total: number): string {
  return media === null ? 'Sem avaliações' : `★ ${decimal(media)} (${total})`
}

function precoInicial(valor: number | null | undefined): string | null {
  return valor === null || valor === undefined ? null : `A partir de ${formatarPreco(valor)}`
}

function rotuloDoCartao(estabelecimento: EstabelecimentoBusca): string {
  const { avaliacaoMedia, totalAvaliacoes } = estabelecimento
  const avaliacoes =
    avaliacaoMedia === null
      ? 'sem avaliações'
      : `nota ${decimal(avaliacaoMedia)} de 5, ${totalAvaliacoes} ${totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'}`
  const textoDistancia = distancia(estabelecimento.distanciaKm)
  const { precoMinimo } = estabelecimento
  return [
    estabelecimento.nome,
    estabelecimento.endereco,
    avaliacoes,
    textoDistancia && `a ${textoDistancia}`,
    precoMinimo !== null && precoMinimo !== undefined && `a partir de ${formatarPreco(precoMinimo)}`,
    estabelecimento.fidelidade && 'tem programa de fidelidade',
  ]
    .filter(Boolean)
    .join(', ')
}

type CartaoEstabelecimentoProps = {
  estabelecimento: EstabelecimentoBusca
}

export function CartaoEstabelecimento({ estabelecimento }: CartaoEstabelecimentoProps) {
  const styles = useEstilos()
  const textoDistancia = distancia(estabelecimento.distanciaKm)
  const textoPreco = precoInicial(estabelecimento.precoMinimo)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloDoCartao(estabelecimento)}
      onPress={() => router.push({ pathname: '/cliente/estabelecimento/[id]', params: { id: estabelecimento.id } })}
      style={({ pressed }) => [styles.cartao, pressed && styles.pressionado]}
    >
      <View>
        <FotoEstabelecimento
          id={estabelecimento.id}
          nome={estabelecimento.nome}
          fotoAtualizadaEm={estabelecimento.fotoAtualizadaEm}
          decorativa
        />
        {estabelecimento.fidelidade ? <SeloFidelidade style={styles.seloFidelidade} /> : null}
      </View>
      <View style={styles.dados}>
        <Text style={styles.nome}>{estabelecimento.nome}</Text>
        <Text style={styles.endereco} numberOfLines={2}>{estabelecimento.endereco}</Text>
        <View style={styles.metricas}>
          <Text style={styles.metrica}>{nota(estabelecimento.avaliacaoMedia, estabelecimento.totalAvaliacoes)}</Text>
          {textoDistancia ? <Text style={styles.metrica}>{textoDistancia}</Text> : null}
          {textoPreco ? <Text style={styles.metrica}>{textoPreco}</Text> : null}
        </View>
      </View>
    </Pressable>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: { flexDirection: 'row', gap: espacos.md, padding: espacos.md, borderWidth: 1, borderColor: cores.linhaSuave, borderRadius: raios.cartao, backgroundColor: cores.superficie, ...sombras.leve },
  pressionado: { opacity: 0.7 },
  dados: { flex: 1, gap: 4 },
  seloFidelidade: { position: 'absolute', top: -8, right: -8 },
  nome: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  endereco: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave },
  metricas: { flexDirection: 'row', flexWrap: 'wrap', columnGap: espacos.md, rowGap: 2 },
  metrica: { fontFamily: fontes.media, fontSize: tamanhosFonte.pequeno, color: cores.texto },
}))
