# 📱 Etapa 4: Interface Móvel Integrada (Front-end Móvel)

Este documento serve como diretriz mestre de interface e repositório de evidências para a **Etapa 4: Desenvolvimento do Front-end Móvel**. Ele foi estruturado para orientar o desenvolvimento prático do aplicativo móvel híbrido ou nativo e permitir o acompanhamento e a auto-gestão das atividades pelos alunos.

---

## 🎯 Rubricas de Avaliação desta Etapa

Ao final desta Etapa, cada aluno será avaliado individualmente nestas 6 competências (incluindo oportunidades de desenvolvimento e reavaliação):

1. **H21c-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da aplicação móbile.**: Gerenciar e documentar serviços de TI, de forma clara e objetiva (Reavaliação teórica e prática a partir do gerenciamento de serviços no frontend móvel em [src/mobile/](src/mobile/)).
2. **H23e-ADS-CST - Implementar o projeto de interface e o fluxo de telas do sistema de uma aplicação móbile.**: Desenvolver uma arquitetura de aplicação distribuída (Integração dinâmica do aplicativo móvel com as APIs do backend distribuído desenvolvidas na Etapa 2, medido no código em [src/mobile/](src/mobile/) e na seção [Conectividade e Integração de Dados Móveis](#3-conectividade-e-integracao-de-dados-moveis)).
3. **H24d-ADS-CST - Elaborar e documentar o projeto de interface e o fluxo de telas do sistema de uma aplicação móbile.**: Gerenciar uma arquitetura de aplicação distribuída, testando, implantando e avaliando a solução (Processo de modelagem de empacotamento, automação teórica de builds nativos e emulação local, medido na seção [Instruções de Implantação e DevOps Móvel](#5-instrucoes-de-implantacao-e-devops-movel)).
4. **H27c-ADS-CST - Desenvolver testes de sistema.**: Gerenciar uma aplicação móvel, testando, implantando e avaliando a solução (Escrita de suítes de testes unitários móveis, testes de interface móvel ou evidências instrumentadas de emulação bem-sucedida, medido na seção [Estratégia e Relatório de Testes Móveis](#4-estrategia-e-relatorio-de-testes-moveis)).

---

## 📅 QUADRO DE CONTRIBUIÇÃO REAL (ETAPA 4)

**Atenção alunos:** Preencham esta tabela para atualizar o andamento das tarefas e quem foi o responsável técnico pela construção do Front-end Móvel. Os nomes, usuários e links de evidências devem corresponder aos entregáveis em [src/mobile/](src/mobile/).

- **Status admitidos**: `⌛ Não Iniciado` | `📝 Em Progresso` | `✔️ Entregue`
- **Autoria Git**: Indica se há commits desse estudante nos arquivos da tarefa.

**Atividades Semanais desta Etapa** (ver [Cronograma do Semestre](contexto.md#-cronograma-do-semestre-semana--periodo)):
- `ATV4.1` — Desenvolvimento de Funcionalidades - Mobile (Semanas 14 a 16)
- `ATV4.2` — Testes - Front-End Mobile (Semana 17)

| Rubrica Curricular | ID Tarefa | Atividade Semanal | Descrição Detalhada da Tarefa | Estudante Responsável | GitHub Username | Status de Entrega | Evidência/Seção Temática | Autoria Git |
| :---: | :---: | :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| **H38b** | `T4.1` | `ATV4.1` | Configuração Inicial e Estrutura do App (Expo, Flutter CLI, etc.) | Pedro Ivo | `PedroD98` | `✔️ Entregue` | [Instalação/README](../src/mobile/README.md) | [ ] |
| **H38b** | `T4.2` | `ATV4.1` | Desenvolvimento da Navegação Nativa (Tabs, Drawer, Stack) | [Nome do Aluno 2] | `username2` | `⌛ Não Iniciado` | [Seção 2.1](#21-telas-desenvolvidas-e-fluxos-de-gestos) | [ ] |
| **H38b** | `T4.3` | `ATV4.1` | Implementação das Interfaces de Usuário Principais do App | [Nome do Aluno 3] | `username3` | `⌛ Não Iniciado` | [Seção 2.1](#21-telas-desenvolvidas-e-fluxos-de-gestos) | [ ] |
| **H38b** | `T4.4` | `ATV4.1` | Integração com Recursos Físicos (GPS, Câmera, Local Storage) | [Nome do Aluno 4] | `username4` | `⌛ Não Iniciado` | [Seção 2.2](#22-integracao-de-hardware-e-recursos-nativos) | [ ] |
| **H35b** | `T4.5` | `ATV4.1` | Sincronismo Remoto das Rota de APIs no Mobile (Axios, Offline-First)| [Nome do Aluno 5] | `username5` | `⌛ Não Iniciado` | [Seção 3.2](#32-servico-de-integracao-de-rede) | [ ] |
| **H38c** | `T4.6` | `ATV4.2` | Desenvolvimento de Testes Móveis de Componentes ou Usabilidade | [Nome do Aluno 6] | `username6` | `⌛ Não Iniciado` | [Seção 4.1](#41-suite-de-testes-mobile) | [ ] |
| **H35c** | `T4.7` | `ATV4.1` | Proposta de Pipeline de Build Móvel e Provisionamento | [Nome do Aluno 1] | `username1` | `⌛ Não Iniciado` | [Seção 5.1](#51-proposta-de-pipeline-de-build-e-empacotamento-nativo) | [ ] |
| **H38c** | `T4.8` | `ATV4.2` | Roteiro de Emulação e Instruções de Execução Local do App | [Nome do Aluno 5] | `username5` | `⌛ Não Iniciado` | [Seção 5.2](#52-disponibilizacao-de-ambiente-de-teste-e-emulacao-local) | [ ] |
| **H38b** | `T4.3` | `ATV4.1` | Wireframes do fluxo de fidelidade no app | Pedro Ivo | `PedroD98` | `✔️ Entregue` | [Contexto, seção 7.2](contexto.md#72-wireframes-móveis) | [x] |
| **H38b** | `T4.3` | `ATV4.1` | Tela de fidelidade do gestor no app | Pedro Ivo | `PedroD98` | `✔️ Entregue` | [Seção 2.1](#21-telas-desenvolvidas-e-fluxos-de-gestos) | [x] |
| **H38b** | `T4.3` | `ATV4.1` | Wireframes da gestão de profissionais no app | Pedro Ivo | `PedroD98` | `✔️ Entregue` | [Contexto, seção 7.2](contexto.md#72-wireframes-móveis) | [x] |

---

# 1. Escopo e Diretrizes da Interface Móvel

O aplicativo móvel do Agiliza é desenvolvido em **React Native com Expo (SDK 58)**, em TypeScript, e fica em [src/mobile/agiliza/](../src/mobile/agiliza/). O grupo testa o app pelo **Expo Go**, que abre o projeto no celular (iOS e Android) a partir do servidor de desenvolvimento, sem gerar um build nativo. O app também abre no navegador, como apoio ao desenvolvimento.

A navegação usa o **Expo Router**, em que cada arquivo de `src/app/` é uma tela. As rotas ficam em dois grupos: `(publico)`, para as telas sem login, e `(logado)`, para as telas que exigem login. Dentro do `(logado)`, cada perfil tem a sua pasta (`cliente/`, `profissional/` e `gestor/`), e as URLs começam pelo perfil, como `/gestor/perfil`. O `_layout.tsx` da raiz protege as telas públicas e a pasta de cada perfil com um `Stack.Protected` ligado à sessão: as telas públicas só existem para quem não está logado, e a pasta de um perfil só para quem entrou com ele. Quando a sessão muda, o Expo Router troca de tela sozinho e tira do histórico a tela que deixou de existir, então o botão voltar do Android não leva de volta ao login depois de entrar, nem à área logada depois de sair, e quem sai e entra com outro perfil vê só as abas do novo perfil.

Depois de entrar, o usuário vê uma barra de abas fixa na base, com cinco abas por perfil:

| Perfil | Abas, da esquerda para a direita |
| :--- | :--- |
| Cliente | Início, Busca, Agenda, Fidelidade, Perfil |
| Profissional | Início, Agenda, Horários, Bloqueios, Perfil |
| Gestor | Painel, Agenda, Serviços, Fidelidade, Perfil |

A pasta de cada perfil tem um `Stack` (`src/navigation/LayoutStacks.tsx`) com o grupo `(tabs)` por baixo, e o grupo `(tabs)` tem o `Tabs` do Expo Router (`src/navigation/LayoutTabs.tsx`). As telas das abas ficam em `(tabs)/` e mostram um cabeçalho navy com o título da aba. As telas abertas a partir de uma aba, como um detalhe ou um formulário, ficam fora do `(tabs)/`, direto na pasta do perfil: elas entram no `Stack`, cobrem a barra de abas e mostram o voltar no cabeçalho. As abas de cada perfil (rota, rótulo, ícone e se está habilitada) ficam numa lista em `src/navigation/tabs.ts`. O app abre na primeira aba habilitada da lista, e o voltar do Android em outra aba volta para ela; nela, o voltar fecha o app. Hoje estão habilitadas a aba Perfil, nos três perfis, e a aba Fidelidade do gestor. As outras aparecem esmaecidas, não respondem ao toque e o leitor de tela as anuncia como indisponíveis. O arquivo de cada uma já existe em `(tabs)/` e devolve uma tela vazia. A issue de cada tela habilita a sua aba em dois passos: troca o conteúdo do arquivo da aba pela tela nova e muda o `habilitada` dela para `true` no `tabs.ts`.

O app se comunica com a mesma API REST do backend usada pelo front web, por meio de um cliente **axios** (`src/services/api.ts`). O endereço da API vem da variável `EXPO_PUBLIC_API_URL`, definida no `.env` com o IP da máquina que roda o backend, já que no celular `localhost` aponta para o próprio aparelho. A primeira tela é a de login. Depois de um login certo, o app lê o e-mail e o perfil do token JWT devolvido pela API, com a biblioteca `jwt-decode` (`src/services/sessao.ts`), e guarda o usuário num contexto do React (`src/contexts/AuthProvider.tsx`), que as telas leem pelo hook `useAuth`. O token fica guardado no aparelho, então quem fecha e reabre o app continua logado até o token vencer. Enquanto o app lê o token guardado, a tela de abertura continua visível, e a primeira tela já é a certa: a de login ou a primeira aba habilitada do perfil.

O visual segue o do front web. As cores, os tamanhos de fonte, os espaçamentos e os raios de borda ficam em `src/styles/tema.ts`, com os valores do `global.css` do web. A fonte é a Inter, carregada pelo `@expo-google-fonts/inter`, e os ícones vêm do `lucide-react-native`, a versão para React Native da biblioteca usada no web. As telas são montadas com componentes reutilizáveis de `src/components/`: `CampoTexto`, `Botao` (com ícone opcional e as variantes primária, secundária e vermelha, para ações destrutivas), `BotaoIcone`, `Alerta` (erro, sucesso, atenção e informação), `EstadoVazio`, `ListaOpcoes` (lista de opções de escolha única, com um detalhe à direita de cada uma), `Icone` e `LayoutAutenticacao`. O `CampoTexto` aceita um sufixo dentro da caixa, como "%" ou "pts". Nos formulários com o botão fixo na base, o teclado é tratado pelo `react-native-keyboard-controller`, configurado uma vez no `_layout.tsx` (`KeyboardProvider`): a rolagem leva o campo focado para cima do teclado, e o botão sobe junto com ele. Os painéis que sobem da parte de baixo da tela usam o `@gorhom/bottom-sheet`, configurado uma vez no `_layout.tsx` e usado por três componentes: o `PainelInferior`, base de qualquer painel, com fundo escurecido, arrastar para baixo e botão voltar do Android para fechar, que podem ser bloqueados enquanto uma ação não termina; o `MenuInferior`, uma lista de opções com "Cancelar" por último; e o `PainelConfirmacao`, que pede a confirmação de uma ação com título, descrição, uma tabela com os dados do item e os botões de confirmar e "Cancelar" empilhados na base.

As instruções de instalação, execução e testes estão no [README do app](../src/mobile/agiliza/README.md).

---

# 2. Desenvolvimento de Telas e Sensores Móveis

*(Esta seção atende diretamente à rubrica **H38b**)*

Abaixo detalhe como as interfaces visuais e os comportamentos nativos físicos foram implementados nos diretórios de código em [src/mobile/](src/mobile/).

## 2.1. Telas Desenvolvidas e Fluxos de Gestos

Descreva as telas desenvolvidas e como o encadeamento de fluxo de gestos foi construído na prática.

*   **Página 1: Login / Autenticação Móvel**: a tela "Entrar" é a primeira de quem não está logado. Ela tem os campos e-mail, que abre o teclado de e-mail, e senha, com o texto oculto e um botão de olho para mostrá-lo. A tecla de ação do teclado passa do e-mail para a senha e, na senha, envia o formulário. Ao tocar em "Entrar", o app confere os campos com as mesmas regras do web ("Campo obrigatório." e "Informe um e-mail válido.") e mostra o erro embaixo de cada um. O erro some quando o campo é editado. Com os campos válidos, o botão mostra "Entrando…", fica desabilitado e o app envia e-mail e senha para `POST /api/auth/login`. Se o servidor recusar o login, não responder ou devolver outro erro, a mensagem aparece num alerta no topo do formulário e a senha é apagada. O link "Esqueceu a senha?" aparece desabilitado. Quem chega depois de criar a conta vê o aviso "Conta criada com sucesso! Entre com seu e-mail e senha.", que some quando uma tentativa de entrar falha no servidor ou quando o usuário sai da tela. Ir ao cadastro e voltar sem criar outra conta não traz o aviso de volta. Abaixo do botão, depois do separador "ou", o link "Novo por aqui? Criar conta" abre a tela de cadastro. O conteúdo fica numa área rolável que se ajusta ao teclado, para ele não cobrir o campo em edição. Com o login certo, o app abre a barra de abas do perfil. Quando a sessão expira, a tela mostra o alerta "Sua sessão expirou. Entre novamente.", que continua ali até uma tentativa de entrar falhar no servidor. A partir daí aparece só a mensagem desse erro, e os dois alertas nunca aparecem juntos. Errar a senha mostra só "E-mail ou senha inválidos.".
*   **Criar conta**: aberta pelo link da tela "Entrar", só para quem não está logado. No topo, um seletor em pílulas escolhe o perfil, "Cliente" (inicial) ou "Gestor de estabelecimento", e a troca não apaga o que já foi digitado. Abaixo vêm o campo de foto opcional, um círculo com o ícone de pessoa e um botão de editar, e os campos nome, sobrenome, e-mail, CPF, telefone, senha e confirmação da senha, em uma coluna. O e-mail abre o teclado de e-mail, e o CPF e o telefone abrem o teclado numérico, com as máscaras `000.000.000-00` e `(00) 00000-0000` (ou `(00) 0000-0000`) aplicadas enquanto o usuário digita. As duas senhas ocultam o texto e cada uma tem o próprio botão de olho. A tecla de ação do teclado leva de um campo ao seguinte e, na confirmação, confere o formulário. Ao tocar em "Criar conta", o app aplica as mesmas regras do web e mostra o erro embaixo de cada campo: "Campo obrigatório.", "Informe um e-mail válido.", "Informe um CPF válido." (dígito verificador errado ou todos os dígitos iguais), "Informe um telefone completo com DDD.", "A senha deve ter pelo menos 6 caracteres." e "As senhas não coincidem.". O erro some quando o campo é editado. Com o formulário válido, o botão mostra "Criando conta…", fica desabilitado e o app envia os dados como `multipart/form-data` para `POST /api/clientes` ou `POST /api/gestores`, conforme o perfil, com nome, sobrenome e e-mail sem espaços nas pontas e CPF e telefone só com dígitos. Os erros do servidor aparecem num alerta abaixo do seletor de perfil, e a tela rola até o topo para o alerta ficar visível: "Este e-mail já está cadastrado.", "Este CPF já está cadastrado.", o motivo informado pelo servidor quando ele recusa os dados (ou "Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente." sem motivo), "Não foi possível concluir o cadastro. Verifique sua conexão e tente novamente." sem conexão e "Não foi possível concluir o cadastro agora. Tente novamente em instantes." nos outros erros. Com a conta criada, o app volta para a tela "Entrar" com o aviso de sucesso, e o botão voltar do Android ali fecha o app em vez de reabrir o cadastro. Abaixo do botão, o link "Já tem uma conta? Realizar login" volta para a tela "Entrar", assim como o botão voltar do Android, e alternar entre as duas telas não acumula telas no histórico. Tocar no círculo da foto ou no botão de editar abre um menu que sobe da parte de baixo da tela, com "Tirar foto" (só no celular), "Escolher da galeria", "Remover foto" (em vermelho, só com uma foto escolhida) e "Cancelar". O menu também fecha pelo toque no fundo escurecido, pelo arrasto para baixo e pelo botão voltar do Android, sem mudar a foto. Depois de tirar ou escolher a foto, o usuário ajusta um recorte quadrado, e o círculo passa a mostrar a prévia, com o botão agora chamado "Trocar foto". Escolher outra foto substitui a anterior, e desistir da câmera, da galeria ou do recorte mantém a foto que já estava escolhida. Se o app não conseguir ajustar a foto, aparece "Não foi possível usar esta foto. Escolha outra." embaixo do campo, e nenhuma foto fica escolhida. A foto vai junto no mesmo `multipart/form-data`. Se o servidor recusá-la ("A foto deve ser um arquivo JPG, PNG ou WebP válido." ou "A foto deve ter no máximo 2 MB."), a mensagem aparece embaixo do campo da foto, e não no alerta do topo, a foto é removida e os outros campos continuam preenchidos. O erro da foto não impede de criar a conta sem foto. Trocar de perfil mantém a foto. Sair da tela e abrir de novo mostra o formulário vazio.
*   **Barra de abas**: fica na base de todas as telas logadas, com as cinco abas do perfil, cada uma com ícone e rótulo. A aba aberta fica em navy e as outras em cinza. As abas sem tela ainda aparecem esmaecidas e não abrem nada ao toque. Quem está logado abre o app na primeira aba habilitada do perfil: Perfil para o cliente e o profissional e Fidelidade para o gestor.
*   **Perfil (provisória)**: aba habilitada nos três perfis, com o título "Perfil" no cabeçalho. Mostra o perfil do usuário ("Cliente", "Profissional" ou "Gestor") e o botão "Sair", que volta para a tela "Entrar" sem pedir confirmação. Nela, o botão voltar do Android fecha o app para o cliente e o profissional, que abrem o app direto nesta aba, e volta para a aba Fidelidade para o gestor. A sessão termina, com volta para a tela "Entrar" e o aviso de sessão expirada, em três casos: ao abrir o app com o token vencido ou ilegível, ao voltar do segundo plano depois do vencimento do token e quando a API responde `401` a uma chamada autenticada. O conteúdo será substituído pela tela de Perfil de cada perfil.
*   **Fidelidade do gestor**: aba Fidelidade do gestor, com o título "Fidelidade" no cabeçalho, aberta só para gestores. Na primeira carga, a tela mostra só um indicador de carregamento enquanto busca o estabelecimento do gestor (`GET /api/estabelecimentos/meu`) e, em seguida, ao mesmo tempo, os prêmios (`GET /api/estabelecimentos/meu/premios`) e os serviços (`GET /api/estabelecimentos/:id/servicos`). O gestor sem estabelecimento vê só "Você ainda não possui um estabelecimento cadastrado.". Os prêmios aparecem em cards, na ordem da API, cada um com uma estrela, o desconto ("30% de desconto"), o nome do serviço, os pontos para resgate ("150 pts") e os botões de ícone de editar e de excluir, anunciados pelos leitores de tela com o prêmio ("Editar prêmio 30% de desconto, Corte Clássico"). Acima da lista fica o botão "Novo prêmio", em largura total. Sem prêmios, a tela mostra "Nenhum prêmio cadastrado.". Com a fidelidade desligada, um aviso amarelo acima do botão mostra "**Fidelidade desligada.** Os clientes não veem estes prêmios. Ligue o programa nos dados do estabelecimento.", e a lista continua igual. Sem serviços, um aviso azul mostra "Cadastre um serviço antes de criar um prêmio. Cada prêmio é um desconto num serviço do estabelecimento.", e "Novo prêmio" fica desabilitado. Os dois avisos ainda não têm link. A lista recarrega quando o gestor a puxa para baixo (*pull-to-refresh*) e sempre que ele volta para a aba vindo de outra. Se a carga falhar, aparece o alerta "Não foi possível carregar os prêmios agora. Tente novamente em instantes.", o que já estava na tela continua ali, e o gestor tenta de novo puxando a lista. O alerta some ao puxar a lista ou ao sair da aba. "Novo prêmio" e o botão de editar de um card abrem o formulário do prêmio. Depois de salvar no formulário, o app volta à lista, que recarrega, com a mensagem verde "Prêmio cadastrado." ou "Prêmio atualizado.". O botão de excluir de um card abre um painel na base da tela, sobre a lista escurecida, com "Excluir prêmio?", "O prêmio deixa de aparecer para os clientes." e uma tabela com o serviço, o desconto ("50%") e os pontos para resgate ("200 pts"), e os botões "Excluir prêmio", em vermelho, e "Cancelar". "Cancelar", o toque no fundo escurecido, arrastar o painel para baixo e o voltar do Android fecham o painel sem excluir. Ao confirmar, o app pede a exclusão (`DELETE /api/estabelecimentos/meu/premios/:id`), o botão mostra "Excluindo…", e o painel fica aberto e não pode ser fechado até a resposta. Depois de excluir, o prêmio sai da lista e aparece a mensagem verde "Prêmio excluído.". Se a exclusão falhar, o painel fecha, o prêmio continua na lista e aparece o alerta "Não foi possível excluir o prêmio agora. Tente novamente em instantes.". As mensagens somem ao puxar a lista, ao sair da aba ou numa nova ação de salvar ou excluir.
*   **Novo prêmio e Editar prêmio**: formulário em pilha sobre as abas (`gestor/premios/novo` e `gestor/premios/[id]`), com o título "Novo prêmio" ou "Editar prêmio" e o voltar no cabeçalho. A lista passa o estabelecimento e, na edição, o serviço, o desconto e os pontos do prêmio pela rota, já que a API não tem a consulta de um prêmio só. Enquanto busca os serviços do estabelecimento (`GET /api/estabelecimentos/:id/servicos`), a tela mostra só um indicador; se a busca falhar, aparece o alerta "Não foi possível carregar os serviços agora. Tente novamente em instantes." e o botão de salvar fica desabilitado. O serviço é escolhido numa lista com o preço ao lado ("R$ 45,00"), e o desconto (sufixo "%") e os pontos para resgate (sufixo "pts") abrem o teclado numérico e aceitam só dígitos. Na edição, os três campos vêm preenchidos, e o serviço pode ser trocado. O botão "Salvar prêmio" (ou "Salvar alterações") fica fixo na base e sobe com o teclado. Ao salvar, o app confere os campos com as regras da API e mostra embaixo de cada um "Escolha um serviço.", "Informe um desconto de 1 a 100%." ou "Informe pelo menos 1 ponto.", sem enviar nada. Durante o envio (`POST /api/estabelecimentos/meu/premios` ou `PATCH /api/estabelecimentos/meu/premios/:id`), o botão mostra "Salvando…" e fica desabilitado. Um prêmio repetido (`409`) mostra "Já existe um prêmio com este desconto para este serviço." embaixo do desconto; outros erros mostram o alerta "Não foi possível salvar o prêmio agora. Tente novamente em instantes." no topo. Nos dois casos, o que foi digitado continua no formulário. Voltar pelo cabeçalho ou pelo voltar do Android descarta o formulário sem pedir confirmação.
*   **Página 2: Visualizador Operacional com Mapa / GPS**: ...

*Insira ou anexe Screenshots funcionais do aplicativo rodando em um emulador ou aparelho real:*
```
[Insira aqui fotos/capturas do app móvel para evidência física de telas e transições]
```

## 2.2. Integração de Hardware e Recursos Nativos

*   **Armazenamento seguro do token**: no celular, o token JWT fica no armazenamento seguro do sistema (Keychain no iOS e Keystore no Android), pela biblioteca `expo-secure-store`, e não em texto puro como no `AsyncStorage`. No navegador, onde esse armazenamento não existe, o token fica no `localStorage`, como no front web. A escolha é feita pelos arquivos por plataforma do Metro: `src/services/armazenamentoToken.ts` para o celular e `armazenamentoToken.web.ts` para o navegador, com as mesmas funções `lerToken`, `salvarToken` e `removerToken`. O token é salvo no login, lido ao abrir o app e apagado ao sair ou quando a sessão expira.
*   **Tela de abertura**: o `expo-splash-screen` mantém a tela de abertura visível até as fontes carregarem e o token guardado ser lido, para a tela "Entrar" não piscar antes da tela logada.
*   **Câmera e galeria**: a foto do cadastro vem da câmera ou da galeria, pelo `expo-image-picker`, com o recorte quadrado do próprio sistema. Só a câmera pede permissão; a galeria abre o seletor do sistema, que não precisa dela. Se o usuário negar a câmera, aparece o alerta "Acesso à câmera negado", com os botões "Agora não" e "Abrir ajustes", que abre os ajustes do app no aparelho, e o cadastro continua possível sem foto. Depois do recorte, o `expo-image-manipulator` reduz a imagem para 800 px de largura, quando ela é maior, e a salva em JPEG com qualidade 0,8, o que deixa a foto bem abaixo do limite de 2 MB do servidor e converte o HEIC do iPhone, que o servidor não aceita. Esse trabalho fica em `src/services/fotoAparelho.ts`. No navegador, o menu não oferece a câmera, e "Escolher da galeria" abre o seletor de arquivos. A foto entra no formulário pelo `src/services/fotoParaEnvio.ts`, no formato `{ uri, name, type }` que o `FormData` do React Native aceita, ou pelo `fotoParaEnvio.web.ts`, que transforma a imagem num `File` no navegador.
*   **Ciclo de vida do app**: com o app em segundo plano, o sistema pausa o JavaScript. Quando o app volta a ficar ativo, o `AppState` do React Native avisa, e o app confere se o token venceu nesse meio-tempo. No navegador, o mesmo aviso vem quando a aba volta a ficar visível.

---

# 3. Conectividade e Integração de Dados Móveis

*(Esta seção atende diretamente à rubrica **H35b**)*

## 3.1. Arquitetura de Comunicação Síncrona / Assíncrona

```mermaid
sequenceDiagram
    participant Mobile as App Mobile (Celular)
    participant localDB as SQLite / AsyncStorage
    participant Backend as API Gateway (Backend)
    
    Mobile->>localDB: Consulta dados salvos offline
    Mobile->>Backend: Envia requisição com dados locais (POST /api/v1/sync)
    alt Sem Conexão de Rede
        Backend--xMobile: Falha de Rede (Timeout)
        Mobile->>localDB: Armazena requisição na fila offline
    else Conexão Ativa
        Backend-->>Mobile: Retorna Sucesso (201 Sincronizado)
        Mobile->>localDB: Limpa fila local de sincronismo
    end
```

## 3.2. Serviço de Integração de Rede

O cliente axios (`src/services/api.ts`) tem tempo limite de 15 segundos. Sem resposta nesse tempo, ou sem conexão, a tela mostra "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.", e o usuário tenta de novo pelo próprio botão. Não há novas tentativas automáticas.

O mesmo arquivo registra dois interceptadores do axios assim que o módulo é carregado, antes de qualquer tela existir:
*   **Requisição:** quando há sessão, põe o cabeçalho `Authorization: Bearer <token>` em toda chamada.
*   **Resposta:** quando uma chamada que levou o token recebe `401`, avisa o `AuthProvider`, que apaga o token e leva para a tela "Entrar" com o aviso de sessão expirada. O `401` do próprio login (senha errada) não conta.

Como os interceptadores existem desde a carga do módulo, até a primeira chamada da primeira tela passa por eles. O `AuthProvider` só informa o token atual (`definirToken`) e a função que recebe o aviso (`aoSessaoExpirar`).

---

# 4. Estratégia e Relatório de Testes Móveis

*(Esta seção atende diretamente à rubrica **H38c**)*

[Explique a abordagem de testes focados na usabilidade móvel. Se houveram testes automatizados de componentes ou testes dinâmicos de renderização física, detalhe localmente.]

## 4.1. Suíte de Testes Mobile

- **Ferramenta de Teste Utilizada**: `Jest` (preset `jest-expo`) e `React Native Testing Library`. A API é simulada com `jest.mock`.
- **Comando de Execução**: `npm test`, na pasta `src/mobile/agiliza`.

### Tabela de Cobertura de Testes Mobile:

| Tela / Módulo Móvel | Tipo de Teste (Unitário/Instumentado) | Comportamento Validado | Status da Suíte |
| :--- | :--- | :--- | :---: |
| **Componentes base** (`CampoTexto`, `Botao`, `BotaoIcone`, `Alerta`, `EstadoVazio`, `Icone`, `LayoutAutenticacao`, `SeletorSegmentado`, `ListaOpcoes`, `CampoFoto`, `RodapeLink`, `PainelInferior`, `MenuInferior`, `PainelConfirmacao`) | Automatizado de Componente | Rótulo e erro do campo, botão de olho da senha, estado de carregamento e ícone do botão, botão vermelho, botão de ícone anunciado pelo rótulo, com a variante vermelha e desabilitado, papel de alerta, avisos de atenção e informação com ícone e trecho em negrito, ícone e título do estado vazio, ícone preenchido, logo e área rolável que se ajusta ao teclado e é entregue pelo `ref`, texto e link do rodapé, opção marcada e troca de opção no seletor, ícone, legenda e botão do campo de foto, menu da foto com as opções certas no celular e no navegador, prévia, remoção, desistência, alerta de câmera negada com "Abrir ajustes" e erro embaixo do campo, painel que abre e fecha com a propriedade `visivel` e fecha pelo voltar do Android, pelo fundo e pelo arrasto, painel bloqueado que não fecha por nenhum deles, confirmação com título, descrição, detalhes, botão de confirmar acima de "Cancelar" e os dois desabilitados enquanto carrega, menu que fecha antes de chamar a opção tocada, sufixo dentro do campo de texto, e opções com detalhe, só a selecionada marcada, troca de opção e erro embaixo da lista | ✔️ Passou |
| **Validação** (`utils/validacao.ts`) | Unitário | Campo obrigatório, formato do e-mail, dígitos verificadores do CPF, telefone com 10 ou 11 dígitos, tamanho mínimo da senha e confirmação igual à senha | ✔️ Passou |
| **Máscaras** (`utils/mascaras.ts`) | Unitário | CPF e telefone (fixo e celular) formatados enquanto o usuário digita, parciais e cortados em 11 dígitos | ✔️ Passou |
| **Serviço de login** (`services/authService.ts`) | Unitário | Envio de e-mail e senha, token devolvido e mensagens de `401`, falta de conexão e outros erros | ✔️ Passou |
| **Serviço de cadastro** (`services/cadastroService.ts`) | Unitário | Endereço por perfil (`/clientes` ou `/gestores`), formulário multipart com textos sem espaços nas pontas e CPF e telefone só com dígitos, e mensagens de e-mail e CPF já cadastrados, dados recusados com e sem motivo, `409`, falta de conexão e outros erros, foto acrescentada ao formulário só quando existe e recusa da foto marcada como erro do campo da foto | ✔️ Passou |
| **Foto do aparelho** (`services/fotoAparelho.ts`) | Unitário | Permissão pedida só para a câmera, câmera não aberta com a permissão negada, recorte quadrado, desistência, redução para 800 px só da foto maior, JPEG com qualidade 0,8 e falha do seletor ou do ajuste | ✔️ Passou |
| **Foto para envio** (`services/fotoParaEnvio.ts` e `.web.ts`) | Unitário | Foto no formato `{ uri, name, type }` no celular e como `File` JPEG no navegador | ✔️ Passou |
| **Serviço do estabelecimento** (`services/estabelecimentoService.ts`) | Unitário | Estabelecimento do gestor com o id e a fidelidade, `null` no `404` de gestor sem estabelecimento, outros erros repassados e serviços com id, nome e preço | ✔️ Passou |
| **Serviço de prêmios** (`services/premiosService.ts`) | Unitário | Lista dos prêmios do estabelecimento do gestor, cadastro (`POST`) e edição (`PATCH`) com o corpo certo, exclusão (`DELETE`) pelo id, `409` transformado em erro de prêmio repetido e outros erros repassados | ✔️ Passou |
| **Formatação** (`utils/formatacao.ts`) | Unitário | Preço em centavos formatado em reais ("R$ 45,00") | ✔️ Passou |
| **Formato do prêmio** (`screens/FidelidadeGestor/formatoPremio.ts`) | Unitário | Desconto por extenso ("20% de desconto") e pontos abreviados ("150 pts") | ✔️ Passou |
| **Armazenamento do token** (`services/armazenamentoToken.ts` e `.web.ts`) | Unitário | Salvar, ler e apagar o token no armazenamento seguro e no `localStorage`, e falhas de leitura e do `localStorage` bloqueado | ✔️ Passou |
| **Cliente da API** (`services/api.ts`) | Unitário | Cabeçalho com o token e aviso de sessão expirada só no `401` de uma chamada com token, fora do login | ✔️ Passou |
| **Sessão** (`services/sessao.ts`, `contexts/AuthProvider.tsx`) | Unitário | Leitura do e-mail, do perfil e da validade do token, recusa de token ilegível, entrar e sair salvando e apagando o token, sessão restaurada ao abrir e sessão expirada ao abrir, ao voltar do segundo plano e num `401` | ✔️ Passou |
| **Tela de Login** | Automatizado de Componente | Teclados, validações, tecla de ação, "Entrando…" sem envio duplicado, alertas de erro com a senha apagada, início da sessão com o token recebido, aviso de sessão expirada que só sai depois de um erro do servidor, sem dois alertas juntos, link "Esqueceu a senha?" desabilitado, link "Criar conta" depois do separador "ou" e aviso de conta criada que sai com um erro do servidor | ✔️ Passou |
| **Tela de cadastro** | Automatizado de Componente | Perfil "Cliente" no início e troca de perfil sem perder os dados, campos e campo de foto, teclados, máscaras de CPF e telefone, olho próprio em cada senha, tecla de ação de campo a campo, mensagens de cada validação, erro apagado só no campo editado, "Criando conta…" sem envio duplicado, envio com o perfil e os campos digitados, volta para a tela "Entrar" com o aviso, alerta de erro do servidor com rolagem até o topo, nenhum envio com o formulário inválido, link "Realizar login", prévia, troca e remoção da foto, foto enviada com o cadastro e mantida na troca de perfil, erro da foto embaixo do campo sem bloquear o envio, cadastro sem foto com a câmera negada e recusa da foto pelo servidor sem perder os outros campos | ✔️ Passou |
| **Tela de Perfil** | Automatizado de Componente | Perfil do usuário e botão "Sair" | ✔️ Passou |
| **Fidelidade do gestor** | Automatizado de Componente | Só o indicador na primeira carga, cards na ordem da API com desconto, serviço, pontos e os botões de editar e excluir, "Novo prêmio" antes do primeiro card, estado vazio, aviso de fidelidade desligada, nenhum aviso com a fidelidade ligada, "Novo prêmio" desabilitado e aviso sem serviços, os dois avisos antes do botão, mensagem do gestor sem estabelecimento, recarga ao puxar a lista e ao voltar de outra aba, alerta de erro na falha mantendo o que já estava na tela, alerta que some ao puxar a lista e ao trocar de aba, resposta de uma carga antiga ignorada, "Novo prêmio" e editar abrindo o formulário em pilha com o título certo, volta à lista recarregada com "Prêmio cadastrado." ou "Prêmio atualizado." e sem o formulário no histórico, mensagem de sucesso que some ao trocar de aba e voltar pelo cabeçalho sem enviar, confirmação da exclusão com o serviço, o desconto e os pontos, fechamento sem excluir por "Cancelar" e pelo painel, painel aberto e bloqueado com "Excluindo…" durante a exclusão, prêmio fora da lista com "Prêmio excluído.", painel fechado com o prêmio mantido e o alerta na falha, e mensagem anterior apagada numa nova exclusão | ✔️ Passou |
| **Formulário do prêmio** | Automatizado de Componente | Só o indicador enquanto os serviços carregam, alerta e salvar desabilitado na falha, todos os serviços com o preço, botão de salvar fixo na base, teclado numérico e só dígitos no desconto e nos pontos, mensagens de serviço, desconto (vazio, 0 e 101) e pontos (vazio e 0) sem envio, erro apagado só no campo alterado, "Salvando…" desabilitado durante o envio, prêmio repetido embaixo do desconto e alerta genérico sem perder o que foi digitado, alerta que some numa nova tentativa, edição preenchida com "Salvar alterações", troca do serviço na edição e volta para a lista com o aviso de cadastrado ou atualizado | ✔️ Passou |
| **Abas por perfil** (`navigation/tabs.ts`) | Unitário | Ordem e rótulos das abas dos três perfis, abas habilitadas (Perfil nos três e Fidelidade no gestor) e primeira aba habilitada na ordem da barra | ✔️ Passou |
| **Navegação por abas** | Automatizado de Navegação | Abas de cada perfil na ordem, com ícone e rótulo, abertura na primeira aba habilitada (Perfil no cliente e no profissional e Fidelidade no gestor) destacada e sem histórico, abas sem tela anunciadas como indisponíveis e sem efeito ao toque, cabeçalho "Fidelidade" na abertura do gestor, troca das abas ao sair como gestor e entrar como cliente e abas de outro perfil fechadas por link direto. Com rotas em memória: abertura na primeira aba habilitada, voltar de outra aba para ela, tela em pilha cobrindo a barra e voltar para a aba de origem | ✔️ Passou |
| **Rotas** | Automatizado de Navegação | O endereço do Expo Go abre o login, a aba Perfil não abre sem login nem por link direto, o cliente e o profissional entram na aba Perfil e o gestor na aba Fidelidade, a fidelidade do gestor fica fechada para o cliente e o profissional, inclusive por link direto, "Sair" volta ao login e nenhuma das duas telas fica no histórico da outra. Tela de abertura segura durante a leitura do token, reabertura logada e depois de sair, aviso de sessão expirada com o token vencido ou ilegível, na volta do segundo plano e num `401`, e o login fechado para quem está logado. O link "Criar conta" abre o cadastro, e voltar e abrir de novo mostra o formulário vazio. Criar a conta leva à tela "Entrar" com o aviso e sem histórico, o aviso não volta depois de ir ao cadastro e retornar e sai com um erro do servidor, o link "Realizar login" e o voltar levam ao login sem acumular telas, inclusive com o cadastro aberto por link direto, o cadastro fica fechado para quem está logado, e o formulário de prêmio do gestor fica fechado para o cliente e o profissional, inclusive por link direto | ✔️ Passou |

---

# 5. Instruções de Implantação e DevOps Móvel

*(Esta seção atende diretamente à rubrica **H35c**)*

Abaixo detalhe conceitualmente como o aplicativo móvel é empacotado e disponibilizado para testes locais. **Nota:** Não há cobrança de envio do aplicativo móvel para lojas reais (App Store / Google Play); a avaliação baseia-se na proposta teórica de automação de builds e nas instruções de execução local/emulação.

## 5.1. Proposta de Pipeline de Build e Empacotamento Nativo

[Instruções teóricas de como configurar o empacotamento automatizado do app. Explique como seria planejado o pipeline de automação para gerar artefatos de teste (.apk, .ipa) ou usar canais modernos de nuvem para compilação.]

- **Modelo de Pipeline de Build Móvel**: (Ex: Configuração de build utilizando `Expo Application Services (EAS Build)`, `Fastlane` ou workflows do `GitHub Actions` compilando com Gradle locais/nuvem).

---

## 5.2. Disponibilização de Ambiente de Teste e Emulação Local

- **Canal de Execução de Teste**: (Ex: Como rodar localmente com `Expo Go QR Code` ou gerando builds de desenvolvimento locais).
- **Instruções de Emulação**: Descreva o passo a passo necessário para que um desenvolvedor consiga clonar o projeto a partir de `[src/mobile/](src/mobile/)`, configurar as variáveis de backend no emulador local e testar o app em dispositivos ou emuladores locais (Android Studio / iOS Simulator).

---

# 6. Referências Acadêmicas e de Engenharia

[Registre os livros, manuais ou diretrizes de design móvel utilizados (ex: Material Design da Google ou Human Interface Guidelines da Apple).]

1. **GOOGLE**. *Material Design Guidelines*. Disponível em: <https://m3.material.io/>.
2. **APPLE**. *Human Interface Guidelines*. Disponível em: <https://developer.apple.com/design/human-interface-guidelines/>.
3. [Adicione referências de manuais e documentações oficiais das tecnologias híbridas ou nativas aplicadas].

