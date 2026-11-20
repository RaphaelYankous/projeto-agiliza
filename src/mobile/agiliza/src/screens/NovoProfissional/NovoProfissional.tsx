import { router, useLocalSearchParams } from 'expo-router'
import { FormularioProfissional, type ValoresProfissional } from '@/components/FormularioProfissional/FormularioProfissional'
import { cadastrarProfissional, enviarFotoProfissional } from '@/services/profissionaisService'

function avisoDoCadastro(nome: string, fotoSalva: boolean): string {
  const sucesso = `Profissional ${nome} cadastrado com sucesso`
  return fotoSalva ? `${sucesso}.` : `${sucesso}, mas a foto não foi salva. Envie a foto pela edição do profissional.`
}

export function NovoProfissional() {
  const { estabelecimentoId } = useLocalSearchParams<{ estabelecimentoId: string }>()

  async function cadastrar(valores: ValoresProfissional) {
    const id = await cadastrarProfissional(estabelecimentoId, valores)
    let fotoSalva = true
    if (valores.foto) {
      fotoSalva = await enviarFotoProfissional(estabelecimentoId, id, valores.foto).then(
        () => true,
        () => false,
      )
    }
    const nome = `${valores.nome.trim()} ${valores.sobrenome.trim()}`
    router.dismissTo({ pathname: '/gestor/profissionais', params: { aviso: avisoDoCadastro(nome, fotoSalva) } })
  }

  return (
    <FormularioProfissional
      modo="cadastro"
      estabelecimentoId={estabelecimentoId}
      textoEnviar="Cadastrar profissional"
      textoEnviando="Cadastrando…"
      aoEnviar={cadastrar}
    />
  )
}
