import { Image } from 'expo-image'
import { Text, View } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { Botao } from '@/components/Botao/Botao'
import { Etiqueta } from '@/components/Etiqueta/Etiqueta'
import { Icone } from '@/components/Icone/Icone'
import type { ProfissionalDaLista } from '@/services/profissionaisService'
import { espacos, fontes, raios, tamanhosFonte } from '@/styles/tema'
import { servicosVisiveis } from './formatoProfissional'
import { criarEstilos } from '@/styles/criarEstilos'
import { useCores } from '@/contexts/TemaContext'

type CartaoProfissionalProps = {
  profissional: ProfissionalDaLista
  aoAbrirHorarios: (profissional: ProfissionalDaLista) => void
  aoEditar: (profissional: ProfissionalDaLista) => void
  aoExcluir: (profissional: ProfissionalDaLista) => void
}

export function CartaoProfissional({ profissional, aoAbrirHorarios, aoEditar, aoExcluir }: CartaoProfissionalProps) {
  const styles = useEstilos()
  const cores = useCores()
  const nomeCompleto = `${profissional.nome} ${profissional.sobrenome}`
  const { visiveis, restantes } = servicosVisiveis(profissional.servicos)

  return (
    <View style={styles.cartao}>
      <View style={styles.identificacao}>
        {profissional.foto ? (
          <Image
            source={{ uri: profissional.foto }}
            style={styles.foto}
            accessible
            accessibilityLabel={`Foto de ${nomeCompleto}`}
          />
        ) : (
          <View style={[styles.foto, styles.semFoto]} testID="profissional-sem-foto">
            <Icone nome="pessoa" cor={cores.textoSuave} tamanho={28} />
          </View>
        )}
        <View style={styles.textos}>
          <Text style={styles.nome}>{nomeCompleto}</Text>
          <Text style={styles.email}>{profissional.email}</Text>
        </View>
      </View>
      {!profissional.temHorarios && (
        <Alerta variante="atencao" icone="relogio">
          <Text style={styles.negrito}>Sem horários cadastrados.</Text> Enquanto não tiver horário, este profissional
          não aparece para os clientes.
        </Alerta>
      )}
      {visiveis.length > 0 && (
        <View style={styles.servicos}>
          {visiveis.map((servico) => (
            <Etiqueta key={servico.id}>{servico.nome}</Etiqueta>
          ))}
          {restantes > 0 && (
            <Etiqueta rotulo={`Mais ${restantes} ${restantes === 1 ? 'serviço' : 'serviços'}`}>{`+${restantes}`}</Etiqueta>
          )}
        </View>
      )}
      <View style={styles.acoes}>
        <View style={styles.acao}>
          <Botao
            variante="contorno"
            larguraTotal
            compacto
            rotuloAcessivel={`Horários de ${nomeCompleto}`}
            onPress={() => aoAbrirHorarios(profissional)}
          >
            Horários
          </Botao>
        </View>
        <View style={styles.acao}>
          <Botao
            variante="contorno"
            larguraTotal
            compacto
            rotuloAcessivel={`Editar ${nomeCompleto}`}
            onPress={() => aoEditar(profissional)}
          >
            Editar
          </Botao>
        </View>
        <View style={styles.acao}>
          <Botao
            variante="perigoContorno"
            larguraTotal
            compacto
            rotuloAcessivel={`Excluir ${nomeCompleto}`}
            onPress={() => aoExcluir(profissional)}
          >
            Excluir
          </Botao>
        </View>
      </View>
    </View>
  )
}

const useEstilos = criarEstilos((cores, sombras) => ({
  cartao: {
    gap: espacos.md,
    padding: espacos.md,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linhaSuave,
    borderRadius: raios.cartao,
    ...sombras.leve,
  },
  identificacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
  },
  foto: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.neutro,
  },
  textos: {
    flex: 1,
    gap: 2,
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
  negrito: {
    fontFamily: fontes.seminegrito,
  },
  servicos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacos.sm,
  },
  acoes: {
    flexDirection: 'row',
    gap: espacos.sm,
  },
  acao: {
    flex: 1,
  },
}))
