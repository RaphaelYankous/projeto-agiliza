import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { Image } from 'expo-image'
import { Botao } from '@/components/Botao/Botao'
import { EstadoVazio } from '@/components/EstadoVazio/EstadoVazio'
import { Icone } from '@/components/Icone/Icone'
import { ItemAtalho } from '@/components/ItemAtalho/ItemAtalho'
import { SeletorAparencia } from '@/components/SeletorAparencia/SeletorAparencia'
import { useAuth } from '@/contexts/AuthContext'
import { buscarMeuEstabelecimento, type MeuEstabelecimento } from '@/services/estabelecimentoService'
import { consultarFotoPerfil, consultarPerfilGestor, type PerfilGestor as DadosPerfilGestor } from '@/services/perfilGestorService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

export function PerfilGestor() {
  const styles = useEstilos()
  const cores = useCores()
  const { sair } = useAuth()
  const [perfil, setPerfil] = useState<DadosPerfilGestor | null>(null)
  const [estabelecimento, setEstabelecimento] = useState<MeuEstabelecimento | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let cancelado = false

    Promise.allSettled([consultarPerfilGestor(), buscarMeuEstabelecimento(), consultarFotoPerfil()])
      .then(([resultadoPerfil, resultadoEstabelecimento, resultadoFoto]) => {
        if (cancelado) return
        if (resultadoPerfil.status === 'rejected') {
          setErro(true)
          return
        }
        setPerfil(resultadoPerfil.value)
        if (resultadoEstabelecimento.status === 'fulfilled') setEstabelecimento(resultadoEstabelecimento.value)
        if (resultadoFoto.status === 'fulfilled') setFoto(resultadoFoto.value)
      })
      .catch(() => {
        if (!cancelado) setErro(true)
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={cores.texto} accessibilityLabel="Carregando perfil" />
        <Botao variante="secundario" onPress={sair}>
          Sair
        </Botao>
      </View>
    )
  }

  if (erro || !perfil) {
    return (
      <View style={styles.centro}>
        <EstadoVazio
          icone="pessoa"
          titulo="Perfil indisponível"
          descricao="Não foi possível carregar seus dados. Tente novamente em instantes."
        />
        <Botao variante="secundario" onPress={sair}>
          Sair
        </Botao>
      </View>
    )
  }

  return (
    <ScrollView style={styles.pagina} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Perfil</Text>

      <View style={styles.cartao}>
        {foto ? (
          <Image
            source={{ uri: foto }}
            contentFit="cover"
            accessibilityRole="image"
            accessibilityLabel="Sua foto de perfil"
            testID="foto-perfil"
            style={styles.foto}
          />
        ) : (
          <View style={styles.fotoSemImagem} accessibilityLabel="Sem foto de perfil">
            <Icone nome="pessoa" tamanho={38} cor={cores.textoSuave} />
          </View>
        )}
        <View style={styles.dados}>
          <Text style={styles.nome}>{perfil.nome} {perfil.sobrenome}</Text>
          <Text style={styles.email}>{perfil.email}</Text>
          <Text style={styles.estabelecimento}>
            {estabelecimento?.nome ?? 'Nenhum estabelecimento cadastrado'}
          </Text>
        </View>
      </View>

      <View style={styles.menu}>
        <Text style={styles.menuTitulo}>Configurações da conta</Text>
        <ItemAtalho
          icone="pessoa"
          rotulo="Meus dados"
          descricao="Nome, e-mail, CPF e telefone"
          onPress={() => router.push('/gestor/meus-dados')}
        />
        <ItemAtalho
          icone="ajuda"
          rotulo="Ajuda"
          descricao="Fale com o suporte por e-mail ou WhatsApp"
          onPress={() => router.push('/gestor/fale-conosco')}
        />
        <SeletorAparencia />
        <ItemAtalho icone="sair" rotulo="Sair" descricao="Encerrar sessão" onPress={sair} />
      </View>
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.lg,
    backgroundColor: cores.fundo,
  },
  pagina: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    gap: espacos.lg,
    padding: espacos.md,
  },
  titulo: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.titulo,
    color: cores.texto,
    textAlign: 'center',
  },
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  foto: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  fotoSemImagem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: cores.neutro,
  },
  dados: {
    flex: 1,
    gap: espacos.xs,
  },
  nome: {
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.normal,
    color: cores.texto,
  },
  email: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.medio,
    color: cores.textoSuave,
  },
  estabelecimento: {
    fontFamily: fontes.media,
    fontSize: tamanhosFonte.pequeno,
    color: cores.textoSuave,
  },
  menu: {
    gap: espacos.sm,
  },
  menuTitulo: {
    marginBottom: espacos.xs,
    fontFamily: fontes.seminegrito,
    fontSize: tamanhosFonte.medio,
    color: cores.texto,
  },
}))
