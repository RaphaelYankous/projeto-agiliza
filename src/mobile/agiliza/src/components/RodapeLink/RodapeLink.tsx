import { Link, type Href } from 'expo-router'
import { Text } from 'react-native'
import { fontes, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'

type RodapeLinkProps = {
  texto: string
  rotuloLink: string
  href: Href
  dismissTo?: boolean
}

export function RodapeLink({ texto, rotuloLink, href, dismissTo = false }: RodapeLinkProps) {
  const styles = useEstilos()
  return (
    <Text style={styles.rodape}>
      {texto}{' '}
      <Link href={href} dismissTo={dismissTo} accessibilityRole="link" style={styles.link}>
        {rotuloLink}
      </Link>
    </Text>
  )
}

const useEstilos = criarEstilos((cores) => ({
  rodape: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  link: {
    fontFamily: fontes.seminegrito,
    color: cores.coralEscuro,
  },
}))
