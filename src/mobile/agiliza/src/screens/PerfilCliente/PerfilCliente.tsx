import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Avatar, iniciaisDe } from '@/components/Avatar/Avatar'
import { Botao } from '@/components/Botao/Botao'
import { ItemAtalho } from '@/components/ItemAtalho/ItemAtalho'
import { SeletorAparencia } from '@/components/SeletorAparencia/SeletorAparencia'
import { useAuth } from '@/contexts/AuthContext'
import { consultarFoto, consultarPerfil, type PerfilCliente as DadosPerfil } from '@/services/perfilClienteService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

const ERRO_CARGA = 'Não foi possível carregar seu perfil. Verifique sua conexão e tente novamente.'

export function PerfilCliente() {
  const styles = useEstilos()
  const cores = useCores()
  const { sair } = useAuth()
  const { aviso } = useLocalSearchParams<{ aviso?: string }>()
  const [perfil, setPerfil] = useState<DadosPerfil | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState(false)
  const [sucesso, setSucesso] = useState<string>()
  const [avisoAnterior, setAvisoAnterior] = useState<string>()
  const ultimaCarga = useRef(0)

  if (aviso !== avisoAnterior) {
    setAvisoAnterior(aviso)
    if (aviso) setSucesso(aviso)
  }

  useEffect(() => {
    if (aviso) router.setParams({ aviso: undefined })
  }, [aviso])

  const carregar = useCallback(async () => {
    const carga = ++ultimaCarga.current
    const [resultadoPerfil, resultadoFoto] = await Promise.allSettled([consultarPerfil(), consultarFoto()])
    if (carga !== ultimaCarga.current) return

    if (resultadoPerfil.status === 'fulfilled') {
      setPerfil(resultadoPerfil.value)
      setErro(false)
    } else {
      setErro(true)
    }
    // Sem a foto, o perfil continua utilizável com as iniciais.
    if (resultadoFoto.status === 'fulfilled') setFoto(resultadoFoto.value)
    setCarregando(false)
    setAtualizando(false)
  }, [])

  useFocusEffect(
    useCallback(() => {
      void carregar()
      return () => {
        ultimaCarga.current++
        setSucesso(undefined)
      }
    }, [carregar]),
  )

  function atualizar() {
    setAtualizando(true)
    void carregar()
  }

  function tentarNovamente() {
    setErro(false)
    setCarregando(true)
    void carregar()
  }

  return (
    <ScrollView
      testID="perfil-cliente"
      style={styles.pagina}
      contentContainerStyle={styles.conteudo}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} colors={[cores.coral]} tintColor={cores.coral} />}
    >
      {sucesso ? <Alerta variante="sucesso">{sucesso}</Alerta> : null}
      {carregando && <ActivityIndicator color={cores.texto} accessibilityLabel="Carregando perfil" />}
      {erro && !carregando ? <Alerta variante="erro">{ERRO_CARGA}</Alerta> : null}
      {erro && !carregando && !perfil && (
        <Botao variante="secundario" onPress={tentarNovamente}>
          Tentar novamente
        </Botao>
      )}

      {perfil && (
        <>
          <View style={styles.resumo}>
            <Avatar foto={foto} iniciais={iniciaisDe(perfil.nome, perfil.sobrenome)} />
            <Text style={styles.nome}>
              {perfil.nome} {perfil.sobrenome}
            </Text>
            <Text style={styles.email}>{perfil.email}</Text>
          </View>

          <Text accessibilityRole="header" style={styles.tituloSecao}>
            Configurações da conta
          </Text>
          <ItemAtalho
            icone="pessoa"
            rotulo="Meus dados"
            descricao="Nome, e-mail, telefone e foto"
            onPress={() => router.push('/cliente/meus-dados')}
          />
        </>
      )}

      <ItemAtalho
        icone="ajuda"
        rotulo="Ajuda"
        descricao="Fale com o suporte por e-mail ou WhatsApp"
        onPress={() => router.push('/cliente/fale-conosco')}
      />
      <SeletorAparencia />
      <ItemAtalho icone="sair" rotulo="Sair" descricao="Encerrar sessão" onPress={sair} />
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: {
    gap: espacos.md,
    padding: espacos.md,
    paddingBottom: espacos.xl,
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
  },
  resumo: {
    alignItems: 'center',
    gap: espacos.sm,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  nome: { fontFamily: fontes.negrito, fontSize: 20, color: cores.texto, textAlign: 'center' },
  email: { fontFamily: fontes.regular, fontSize: tamanhosFonte.medio, color: cores.textoSuave, textAlign: 'center' },
  tituloSecao: { fontFamily: fontes.negrito, fontSize: tamanhosFonte.normal, color: cores.texto, marginTop: espacos.sm },
}))
