import { Text, View } from 'react-native'
import { useTema, type PreferenciaTema } from '@/contexts/TemaContext'
import { criarEstilos } from '@/styles/criarEstilos'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { Icone } from '../Icone/Icone'
import { SeletorSegmentado } from '../SeletorSegmentado/SeletorSegmentado'

const OPCOES: { valor: PreferenciaTema; rotulo: string }[] = [
  { valor: 'claro', rotulo: 'Claro' },
  { valor: 'escuro', rotulo: 'Escuro' },
  { valor: 'sistema', rotulo: 'Sistema' },
]

/** Escolha de tema (claro, escuro ou seguir o sistema), usada nas telas de perfil. */
export function SeletorAparencia() {
  const styles = useEstilos()
  const { preferencia, definirPreferencia, escuro, cores } = useTema()
  return (
    <View style={styles.cartao}>
      <View style={styles.cabecalho}>
        <View style={styles.circulo}>
          <Icone nome={escuro ? 'lua' : 'sol'} cor={cores.texto} />
        </View>
        <View style={styles.textos}>
          <Text style={styles.titulo}>Aparência</Text>
          <Text style={styles.descricao}>Escolha o tema do aplicativo</Text>
        </View>
      </View>
      <SeletorSegmentado rotulo="Tema do aplicativo" opcoes={OPCOES} valor={preferencia} aoAlterar={definirPreferencia} />
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    gap: espacos.md,
    padding: espacos.md,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
    ...sombras.leve,
  },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espacos.md },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: raios.pilula,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.navySuave,
  },
  textos: { flex: 1, gap: 2 },
  titulo: { fontFamily: fontes.seminegrito, fontSize: tamanhosFonte.normal, color: cores.texto },
  descricao: { fontFamily: fontes.regular, fontSize: tamanhosFonte.pequeno, color: cores.textoSuave },
}))
