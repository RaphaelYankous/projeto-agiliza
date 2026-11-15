import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { enderecoApi, verificarConexao, type ResultadoConexao } from '@/services/conexaoService'

type Estado = 'verificando' | ResultadoConexao

const MENSAGENS: Record<ResultadoConexao, string> = {
  conectado: 'Servidor conectado',
  'endereco-incorreto':
    'O servidor respondeu, mas a rota não foi encontrada. Confira o endereço no .env (ele deve terminar em /api).',
  'sem-conexao': 'Não foi possível conectar ao servidor.',
}

export function ConexaoApi() {
  const [estado, setEstado] = useState<Estado>('verificando')

  useEffect(() => {
    let ativo = true
    verificarConexao().then((resultado) => {
      if (ativo) setEstado(resultado)
    })
    return () => {
      ativo = false
    }
  }, [])

  const tentarNovamente = async () => {
    setEstado('verificando')
    setEstado(await verificarConexao())
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Teste de conexão (provisório)</Text>
      <Text style={styles.rotulo}>Endereço da API</Text>
      <Text style={styles.endereco}>{enderecoApi}</Text>

      {estado === 'verificando' ? (
        <View style={styles.verificando}>
          <ActivityIndicator />
          <Text style={styles.mensagem}>Verificando conexão…</Text>
        </View>
      ) : (
        <Text style={styles.mensagem}>{MENSAGENS[estado]}</Text>
      )}

      {estado === 'sem-conexao' && (
        <Pressable accessibilityRole="button" onPress={tentarNovamente} style={styles.botao}>
          <Text style={styles.textoBotao}>Tentar novamente</Text>
        </Pressable>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 12,
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
  },
  rotulo: {
    fontSize: 14,
    color: '#555555',
  },
  endereco: {
    fontSize: 16,
  },
  verificando: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mensagem: {
    fontSize: 16,
  },
  botao: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#222222',
  },
  textoBotao: {
    color: '#ffffff',
    fontWeight: '600',
  },
})
