import { StyleSheet } from 'react-native'
import { useTema } from '@/contexts/TemaContext'
import { coresClaras, coresEscuras, sombrasClaras, sombrasEscuras, type Cores, type Sombras } from './tema'

// Mesmo tipo aceito por StyleSheet.create (o RN não exporta um nome público para ele).
type EstilosNomeados = Parameters<typeof StyleSheet.create>[0]

/**
 * Cria um hook de estilos que acompanha o tema (claro/escuro).
 * Cada conjunto é gerado uma única vez, sob demanda, e reutilizado.
 *
 *   const useEstilos = criarEstilos((cores, sombras) => ({ caixa: { backgroundColor: cores.superficie } }))
 *   function Componente() { const styles = useEstilos(); ... }
 */
export function criarEstilos<S extends EstilosNomeados>(fabrica: (cores: Cores, sombras: Sombras) => S & EstilosNomeados) {
  let claro: Readonly<S> | undefined
  let escuro: Readonly<S> | undefined
  return function useEstilos(): Readonly<S> {
    const { escuro: ehEscuro } = useTema()
    if (ehEscuro) return (escuro ??= StyleSheet.create<S>(fabrica(coresEscuras, sombrasEscuras)))
    return (claro ??= StyleSheet.create<S>(fabrica(coresClaras, sombrasClaras)))
  }
}
