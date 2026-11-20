import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { buscarMeuEstabelecimento, type MeuEstabelecimento } from '@/services/estabelecimentoService'

export type Mensagem = {
  variante: 'erro' | 'sucesso'
  texto: string
}

export function useCargaDaTela<T>(buscar: (estabelecimento: MeuEstabelecimento) => Promise<T>, erroCarga: string) {
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [semEstabelecimento, setSemEstabelecimento] = useState(false)
  const [estabelecimento, setEstabelecimento] = useState<MeuEstabelecimento | null>(null)
  const [dados, setDados] = useState<T | null>(null)
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const ultimaCarga = useRef(0)

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const atual = () => carga === ultimaCarga.current
    try {
      const encontrado = await buscarMeuEstabelecimento()
      if (!encontrado) {
        if (atual()) setSemEstabelecimento(true)
        return
      }
      const novosDados = await buscar(encontrado)
      if (!atual()) return
      setSemEstabelecimento(false)
      setEstabelecimento(encontrado)
      setDados(novosDados)
    } catch {
      if (atual()) setMensagem({ variante: 'erro', texto: erroCarga })
    } finally {
      if (atual()) {
        setCarregando(false)
        setAtualizando(false)
      }
    }
  }, [buscar, erroCarga])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => setMensagem(null)
    }, [carregar]),
  )

  function atualizar() {
    setMensagem(null)
    setAtualizando(true)
    void carregar()
  }

  return { carregando, atualizando, semEstabelecimento, estabelecimento, dados, setDados, mensagem, setMensagem, atualizar }
}
