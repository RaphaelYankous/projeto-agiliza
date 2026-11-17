import { Link, type Href } from 'expo-router'
import { StyleSheet, Text } from 'react-native'
import { cores, fontes, tamanhosFonte } from '@/styles/tema'

type RodapeLinkProps = {
  texto: string
  rotuloLink: string
  href: Href
  dismissTo?: boolean
}

export function RodapeLink({ texto, rotuloLink, href, dismissTo = false }: RodapeLinkProps) {
  return (
    <Text style={styles.rodape}>
      {texto}{' '}
      <Link href={href} dismissTo={dismissTo} accessibilityRole="link" style={styles.link}>
        {rotuloLink}
      </Link>
    </Text>
  )
}

const styles = StyleSheet.create({
  rodape: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
    textAlign: 'center',
  },
  link: {
    fontFamily: fontes.seminegrito,
    color: cores.coral,
  },
})
