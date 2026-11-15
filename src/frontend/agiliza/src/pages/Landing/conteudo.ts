import type { NomeIcone } from '../../components/Icone'
import type { PerfilCadastro } from '../../services/cadastroService'

type Recurso = { icone: NomeIcone; titulo: string; texto: string }
type Passo = { titulo: string; texto: string }
type Pergunta = { pergunta: string; resposta: string }
type AntesDepois = { antes: string; depois: string }
type Plano = { selo: string; nome: string; preco: string; descricao: string; itens: string[] }

export type ConteudoPerfil = {
  rotulo: string
  titulo: string
  destaque: string
  chamada: string
  garantias: string[]
  antesDepois: AntesDepois[]
  tituloRecursos: string
  recursoPrincipal: Recurso
  recursos: Recurso[]
  passos: Passo[]
  plano?: Plano
  perguntas: Pergunta[]
  chamadaFinal: { titulo: string; texto: string }
}

export const OPCOES_PERFIL_LANDING: { value: PerfilCadastro; label: string }[] = [
  { value: 'cliente', label: 'Sou cliente' },
  { value: 'gestor', label: 'Tenho um estabelecimento' },
]

// Conteúdo fixo de cada perfil: o seletor da landing só troca a fonte.
export const CONTEUDO_LANDING: Record<PerfilCadastro, ConteudoPerfil> = {
  cliente: {
    rotulo: 'Para clientes',
    titulo: 'Seu próximo horário,',
    destaque: 'sem ligar para ninguém',
    chamada:
      'Encontre salões, barbearias, esmalterias e espaços de estética perto de você, veja quem está livre agora e agende em poucos toques. Sem esperar resposta no WhatsApp.',
    garantias: ['Grátis para clientes', 'Confirmação por e-mail', 'Cancele quando precisar'],
    antesDepois: [
      {
        antes: 'Ligar ou mandar mensagem e esperar a recepção responder com os horários.',
        depois: 'Ver na hora os horários livres de cada profissional e escolher o seu.',
      },
      {
        antes: 'Saber que o estabelecimento existe, mas não quem atende nem quando.',
        depois: 'Comparar estabelecimentos perto de você pela nota, pela distância e pelos serviços.',
      },
      {
        antes: 'Dar viagem perdida porque ninguém avisou do cancelamento.',
        depois: 'Receber um e-mail quando o agendamento é criado e quando é cancelado.',
      },
    ],
    tituloRecursos: 'Tudo o que você precisa para agendar sem complicação',
    recursoPrincipal: {
      icone: 'relogio',
      titulo: 'Só horários realmente livres',
      texto: 'A agenda mostra apenas o que está disponível para o profissional e o serviço que você escolheu. Escolheu, confirmou, está marcado.',
    },
    recursos: [
      {
        icone: 'local',
        titulo: 'Perto de você',
        texto: 'Veja no mapa quem atende na sua região ou busque pelo nome.',
      },
      {
        icone: 'estrela',
        titulo: 'Avaliações reais',
        texto: 'Notas dadas por quem foi atendido, para você escolher com confiança.',
      },
      {
        icone: 'presente',
        titulo: 'Pontos de fidelidade',
        texto: 'Junte pontos nos estabelecimentos que participam do programa.',
      },
    ],
    passos: [
      { titulo: 'Crie sua conta', texto: 'Leva menos de um minuto e é gratuito.' },
      { titulo: 'Escolha o horário', texto: 'Estabelecimento, serviço, profissional e o horário livre que for melhor para você.' },
      { titulo: 'Compareça e avalie', texto: 'Depois do atendimento, conte como foi e acompanhe seus pontos.' },
    ],
    perguntas: [
      {
        pergunta: 'Usar o Agiliza tem algum custo para o cliente?',
        resposta: 'Não. Criar a conta, buscar estabelecimentos e agendar é gratuito. O pagamento do serviço é feito direto no estabelecimento.',
      },
      {
        pergunta: 'Preciso de conta para buscar estabelecimentos?',
        resposta: 'Sim. A busca e o agendamento ficam disponíveis depois que você cria a conta e entra no Agiliza.',
      },
      {
        pergunta: 'Como cancelo um agendamento?',
        resposta: 'Em "Meus agendamentos", use o botão de cancelar do agendamento. Dá para cancelar enquanto o atendimento não foi concluído, e o horário volta a ficar livre.',
      },
      {
        pergunta: 'Como funcionam os pontos de fidelidade?',
        resposta: 'Nos estabelecimentos que participam do programa, cada serviço concluído soma pontos para você naquele estabelecimento. O saldo aparece no seu perfil.',
      },
      {
        pergunta: 'Posso avaliar qualquer atendimento?',
        resposta: 'Você pode avaliar os atendimentos concluídos, com nota de 1 a 5 estrelas e um comentário.',
      },
    ],
    chamadaFinal: {
      titulo: 'Seu próximo horário está a poucos toques',
      texto: 'Crie sua conta grátis e encontre quem está livre perto de você.',
    },
  },
  gestor: {
    rotulo: 'Para negócios de beleza',
    titulo: 'Sua agenda organizada,',
    destaque: 'sem caderno nem WhatsApp',
    chamada:
      'Cadastre sua equipe e seus serviços, deixe o cliente agendar sozinho a qualquer hora e acompanhe tudo em um painel feito para o dia a dia do seu estabelecimento.',
    garantias: ['Sem mensalidade', 'Equipe e serviços ilimitados', 'Pronto em minutos'],
    antesDepois: [
      {
        antes: 'Agenda no caderno, em planilha ou espalhada em conversas de WhatsApp.',
        depois: 'Uma agenda única por profissional, atualizada a cada agendamento.',
      },
      {
        antes: 'Dois clientes marcados no mesmo horário com o mesmo profissional.',
        depois: 'O horário ocupado sai da lista na hora. Não existe encaixe duplicado.',
      },
      {
        antes: 'Folgas e faltas da equipe descobertas em cima da hora.',
        depois: 'Bloqueios e folgas registrados no sistema e visíveis na agenda da equipe.',
      },
      {
        antes: 'Fechar o mês sem saber quanto a casa faturou.',
        depois: 'Agendamentos do dia, serviços concluídos e faturamento estimado no painel.',
      },
    ],
    tituloRecursos: 'Feito para quem toca o estabelecimento',
    recursoPrincipal: {
      icone: 'grafico',
      titulo: 'Painel com o que importa',
      texto: 'Abra o painel e veja os agendamentos de hoje, os serviços concluídos e o faturamento estimado do mês. Sem cruzar planilha no fim do mês.',
    },
    recursos: [
      {
        icone: 'equipe',
        titulo: 'Equipe e serviços',
        texto: 'Cadastre profissionais, serviços, preços e os horários de trabalho de cada um.',
      },
      {
        icone: 'agenda',
        titulo: 'Agenda da equipe',
        texto: 'Veja o dia de cada profissional, com atendimentos, horários livres e bloqueios.',
      },
      {
        icone: 'presente',
        titulo: 'Fidelidade',
        texto: 'Defina quantos pontos cada serviço vale e traga o cliente de volta.',
      },
    ],
    passos: [
      { titulo: 'Crie sua conta de gestor', texto: 'Depois, cadastre os dados e as fotos do seu estabelecimento.' },
      { titulo: 'Monte sua equipe', texto: 'Cadastre profissionais, serviços e os horários de trabalho de cada um.' },
      { titulo: 'Receba agendamentos', texto: 'Os clientes agendam pelo Agiliza e você acompanha tudo no painel.' },
    ],
    plano: {
      selo: 'Plano de lançamento',
      nome: 'Gratuito',
      preco: 'R$ 0',
      descricao: 'Tudo o que o Agiliza oferece, sem mensalidade e sem cartão de crédito.',
      itens: [
        'Página do estabelecimento com fotos',
        'Profissionais e serviços ilimitados',
        'Agenda da equipe e painel com métricas',
        'Programa de fidelidade por pontos',
        'E-mails de agendamento para os clientes',
      ],
    },
    perguntas: [
      {
        pergunta: 'Quanto custa usar o Agiliza?',
        resposta: 'Nada. Hoje o Agiliza tem um único plano, gratuito, com todos os recursos liberados.',
      },
      {
        pergunta: 'Como meus profissionais acessam o Agiliza?',
        resposta: 'Você cadastra cada profissional com e-mail e senha. Ele entra com essa conta para ver a própria agenda, a disponibilidade e os bloqueios.',
      },
      {
        pergunta: 'Como ficam as folgas e os bloqueios da equipe?',
        resposta: 'Você define os horários de trabalho de cada profissional, e ele registra os próprios bloqueios e folgas. Esses horários deixam de aparecer para os clientes e ficam visíveis na agenda da equipe.',
      },
      {
        pergunta: 'Como funciona o programa de fidelidade?',
        resposta: 'Ative a fidelidade no cadastro do estabelecimento e informe quantos pontos cada serviço vale. Quando o atendimento é concluído, os pontos vão para o cliente.',
      },
      {
        pergunta: 'Meus clientes recebem confirmação do agendamento?',
        resposta: 'Sim. O cliente recebe um e-mail quando o agendamento é criado e outro quando ele é cancelado, sem você precisar avisar ninguém.',
      },
    ],
    chamadaFinal: {
      titulo: 'Leve seu estabelecimento para o Agiliza',
      texto: 'Crie sua conta de gestor grátis e comece a receber agendamentos ainda hoje.',
    },
  },
}

// "Sobre nós" da empresa: igual para os dois perfis.
export const SOBRE_NOS = {
  titulo: 'Tecnologia simples para quem vive de agenda cheia',
  paragrafos: [
    'O Agiliza nasceu de uma cena comum em salões, barbearias e espaços de estética: a agenda anotada no caderno, o cliente esperando resposta no WhatsApp e o horário marcado duas vezes. Do outro lado, quem procura um atendimento até descobre que o lugar existe, mas não sabe quem está livre, em qual horário e para qual serviço.',
    'Por isso juntamos as duas pontas em um só lugar: o estabelecimento organiza equipe, serviços e agenda, e o cliente encontra e agenda o horário certo, perto de onde está.',
  ],
  missao: 'Fazer o horário certo encontrar o cliente certo, sem ligação, sem espera e sem confusão.',
  valores: [
    { icone: 'raio', titulo: 'Simplicidade', texto: 'Se precisa de manual, ainda não está pronto.' },
    { icone: 'escudo', titulo: 'Transparência', texto: 'Horário livre é horário livre. Sem surpresa na hora de chegar.' },
    { icone: 'coracao', titulo: 'Perto de você', texto: 'Feito para o pequeno negócio e para o bairro.' },
  ] satisfies Recurso[],
}

// Números de mercado (não do Agiliza), com a fonte citada na página.
export const NUMEROS_SETOR = {
  itens: [
    { valor: '1,3 mi', texto: 'empresas de beleza ativas no Brasil' },
    { valor: '27 por hora', texto: 'novos negócios de beleza abertos em 2025' },
    { valor: '+18,5%', texto: 'de crescimento no faturamento do setor em 2025' },
  ],
  fonte: 'Fonte: Sebrae, 2025.',
}
