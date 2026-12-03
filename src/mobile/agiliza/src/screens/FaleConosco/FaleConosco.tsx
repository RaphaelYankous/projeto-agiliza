import { useState } from 'react'
import { Linking, ScrollView, Text } from 'react-native'
import { Alerta } from '@/components/Alerta/Alerta'
import { CartaoContato } from '@/components/CartaoContato/CartaoContato'
import { espacos, fontes, tamanhosFonte } from '@/styles/tema'
import { EMAIL_SUPORTE, WHATSAPP_SUPORTE_EXIBICAO, linkEmail, linkWhatsApp } from '@/utils/contatoSuporte'
import { criarEstilos } from '@/styles/criarEstilos'

export const ERRO_EMAIL = `Não foi possível abrir o app de e-mail. Escreva para ${EMAIL_SUPORTE}.`
export const ERRO_WHATSAPP = `Não foi possível abrir o WhatsApp. Fale com a gente pelo número ${WHATSAPP_SUPORTE_EXIBICAO}.`

export function FaleConosco() {
  const styles = useEstilos()
  const [erro, setErro] = useState<string>()

  // Sem canOpenURL: no iPhone ele exige declarar o "mailto" no app.json. Se o
  // aparelho não tiver um app para o link, o openURL falha e mostramos o aviso.
  async function abrir(link: string, mensagemErro: string) {
    setErro(undefined)
    try {
      await Linking.openURL(link)
    } catch {
      setErro(mensagemErro)
    }
  }

  return (
    <ScrollView testID="fale-conosco" style={styles.pagina} contentContainerStyle={styles.conteudo}>
      <Text style={styles.instrucao}>
        Tem alguma dúvida, sugestão ou problema? Escolha um canal e fale com a equipe do Agiliza.
      </Text>
      {erro ? <Alerta variante="erro">{erro}</Alerta> : null}
      <CartaoContato
        icone="email"
        titulo="E-mail"
        valor={EMAIL_SUPORTE}
        descricao="Abre o seu app de e-mail com o assunto já preenchido."
        rotuloAcao="Enviar e-mail"
        aoAcionar={() => void abrir(linkEmail(), ERRO_EMAIL)}
      />
      <CartaoContato
        icone="whatsapp"
        titulo="WhatsApp"
        valor={WHATSAPP_SUPORTE_EXIBICAO}
        descricao="Abre uma conversa com a equipe com a mensagem já escrita."
        rotuloAcao="Conversar no WhatsApp"
        aoAcionar={() => void abrir(linkWhatsApp(), ERRO_WHATSAPP)}
      />
    </ScrollView>
  )
}

const useEstilos = criarEstilos((cores) => ({
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: {
    gap: espacos.md,
    padding: espacos.md,
    paddingBottom: espacos.xl,
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
  },
  instrucao: {
    fontFamily: fontes.regular,
    fontSize: tamanhosFonte.normal,
    color: cores.textoSuave,
    textAlign: 'center',
  },
}))
