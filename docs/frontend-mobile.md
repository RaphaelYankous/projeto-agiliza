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
| **H38b** | `T4.3` | `ATV4.1` | Wireframes do fluxo de fidelidade no app (issue #265) — lista de estabelecimentos com saldo, prêmios com **Resgatar** e **Faltam X pts**, confirmação do resgate em bottom sheet e comprovante na tela, além da lista de prêmios do gestor, do formulário de criar e editar e da confirmação de exclusão, incluindo os estados vazio, programa pausado, fidelidade desligada e ausência de serviços | Pedro Ivo | `PedroD98` | `✔️ Entregue` | [Seção 2.1](#wireframes-do-fluxo-de-fidelidade) | [x] |

---

# 1. Escopo e Diretrizes da Interface Móvel

O aplicativo móvel do Agiliza é desenvolvido em **React Native com Expo (SDK 58)**, em TypeScript, e fica em [src/mobile/agiliza/](../src/mobile/agiliza/). O grupo testa o app pelo **Expo Go**, que abre o projeto no celular (iOS e Android) a partir do servidor de desenvolvimento, sem gerar um build nativo. O app também abre no navegador, como apoio ao desenvolvimento.

A navegação usa o **Expo Router**, em que cada arquivo de `src/app/` é uma tela. As rotas ficam em dois grupos: `(publico)`, para as telas sem login, e `(logado)`, para as telas que exigem login. A área logada fica protegida por `Stack.Protected` e, enquanto o login não existe, não pode ser aberta.

O app se comunica com a mesma API REST do backend usada pelo front web, por meio de um cliente **axios** (`src/services/api.ts`). O endereço da API vem da variável `EXPO_PUBLIC_API_URL`, definida no `.env` com o IP da máquina que roda o backend, já que no celular `localhost` aponta para o próprio aparelho. Hoje a tela inicial é provisória e só testa a conexão com a API.

As instruções de instalação, execução e testes estão no [README do app](../src/mobile/agiliza/README.md).

---

# 2. Desenvolvimento de Telas e Sensores Móveis

*(Esta seção atende diretamente à rubrica **H38b**)*

Abaixo detalhe como as interfaces visuais e os comportamentos nativos físicos foram implementados nos diretórios de código em [src/mobile/](src/mobile/).

## 2.1. Telas Desenvolvidas e Fluxos de Gestos

Descreva as telas desenvolvidas e como o encadeamento de fluxo de gestos foi construído na prática.

*   **Página 1: Login / Autenticação Móvel**: [Explique o funcionamento da tela, indicando os campos de controle e o que ocorre quando há a submissão de dados.]
*   **Página 2: Visualizador Operacional com Mapa / GPS**: ...

*Insira ou anexe Screenshots funcionais do aplicativo rodando em um emulador ou aparelho real:*
```
[Insira aqui fotos/capturas do app móvel para evidência física de telas e transições]
```

### Wireframes do fluxo de fidelidade

Wireframes das telas de fidelidade do app (issue [#265](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/265)), em tela de celular de 375px. Eles servem de base para as issues de implementação do app e cobrem as mesmas funcionalidades do web: o cliente vê o saldo em cada estabelecimento e resgata prêmios, e o gestor cadastra, edita e exclui os prêmios do seu estabelecimento (regras nas issues [#262](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/262) e [#263](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/263)).

As cores seguem o tema do app, que reproduz os tokens do `global.css` do web: azul-marinho no cabeçalho, coral nas ações principais e dourado em tudo que é fidelidade. As telas não mostram barra de abas nem menu lateral, porque o tipo de navegação do app ainda está em aberto; cada tela tem só o cabeçalho com título e, quando abre em pilha, a seta de voltar.

**Telas do cliente:**

<details>
<summary><strong>Celular — cliente (3 partes)</strong></summary>

<img width="700" alt="Wireframe da lista de estabelecimentos com o saldo de pontos de cada um, incluindo um programa pausado, e do estado vazio" src="img/fidelidade-app-cliente-1.png" />

<img width="700" alt="Wireframe dos prêmios de um estabelecimento com saldo de 320 pts, dois prêmios com Resgatar e dois com Faltam 80 pts e Faltam 280 pts, e da tela de um programa pausado" src="img/fidelidade-app-cliente-2.png" />

<img width="700" alt="Wireframe da confirmação do resgate em bottom sheet e da tela de prêmios com o comprovante do resgate e o saldo atualizado" src="img/fidelidade-app-cliente-3.png" />

</details>

**Telas do gestor:**

<details>
<summary><strong>Celular — gestor (2 partes)</strong></summary>

<img width="900" alt="Wireframe da lista de prêmios do gestor com editar e excluir, do aviso de fidelidade desligada e do Novo prêmio desabilitado sem serviços" src="img/fidelidade-app-gestor-1.png" />

<img width="900" alt="Wireframe das telas de novo prêmio com mensagens de validação, de edição do prêmio e da confirmação de exclusão em bottom sheet" src="img/fidelidade-app-gestor-2.png" />

</details>

| Imagem | Nº | Tela | Conteúdo |
| :--- | :---: | :--- | :--- |
| `fidelidade-app-cliente-1.png` | 1 | Fidelidade | Estabelecimentos com vínculo, cada um com foto, nome e saldo, inclusive com **0 pts**. Um deles tem o selo **Programa pausado**. Não há total geral, porque os pontos só valem onde foram ganhos |
| | 2 | Fidelidade (vazia) | **Nenhum ponto ainda**, com a explicação de que os pontos aparecem depois do primeiro atendimento concluído num estabelecimento com fidelidade |
| `fidelidade-app-cliente-2.png` | 3 | Prêmios do estabelecimento | Saldo no topo (**320 pts**). Os prêmios de **150** e **200 pts** têm **Resgatar**; os de **400** e **600 pts** aparecem desabilitados, com **Faltam 80 pts** e **Faltam 280 pts** |
| | 4 | Prêmios (programa pausado) | Saldo guardado e o aviso de que o programa está pausado. Os prêmios não aparecem |
| `fidelidade-app-cliente-3.png` | 5 | Confirmação do resgate | Bottom sheet com estabelecimento, serviço, desconto, pontos gastos e saldo depois do resgate, e os botões **Confirmar resgate** e **Cancelar** |
| | 6 | Resgate confirmado | O cliente continua nos prêmios. No topo fica o comprovante (estabelecimento, serviço, desconto, pontos usados, data e hora) com **Apresente este comprovante no balcão**, até ele fechar o cartão. O saldo cai para **120 pts** e os prêmios são recalculados |
| `fidelidade-app-gestor-1.png` | 7 | Fidelidade (gestor) | Prêmios com serviço, desconto e pontos, os botões de editar e excluir e a ação **Novo prêmio** |
| | 8 | Fidelidade desligada | Aviso no topo de que os clientes não veem os prêmios, com o link **Editar estabelecimento**. A lista e os botões continuam funcionando |
| | 9 | Sem serviços | **Novo prêmio** desabilitado e o aviso para cadastrar um serviço antes, com o link **Ir para Serviços** |
| `fidelidade-app-gestor-2.png` | 10 | Novo prêmio | Tela em pilha com a escolha do serviço, o desconto (%) e os pontos para resgate, mostrando as mensagens de validação embaixo dos campos e o botão **Salvar prêmio** fixo na base |
| | 11 | Editar prêmio | A mesma tela com os dados do prêmio preenchidos e o botão **Salvar alterações** |
| | 12 | Excluir prêmio | Bottom sheet com os dados do prêmio e os botões **Excluir prêmio** e **Cancelar** |

**Padrões de interação:**

*   **Confirmações em bottom sheet:** o resgate e a exclusão abrem um painel que sobe da base, com os dados em linhas e os botões ao alcance do polegar. O painel pode ser feito com o `Modal` do React Native (`transparent` e `animationType="slide"`), que funciona no Expo Go e no navegador e fecha por **Cancelar**, por toque no fundo e pelo botão voltar do Android.
*   **Formulário do prêmio em tela cheia:** criar e editar abrem uma tela em pilha, como a de Dados do Estabelecimento (Tela 14 da Etapa 1). Desconto e pontos abrem o teclado numérico, e o botão de salvar fica fixo na base, acima do teclado.
*   **Comprovante na própria tela:** os dados do resgate ficam visíveis na tela de prêmios, para o cliente mostrar no balcão mesmo que o e-mail do comprovante não chegue.
*   Os dados são fictícios (Barbearia Agiliza, prêmios de 150 a 600 pts), e as fotos dos estabelecimentos aparecem como blocos tracejados.

## 2.2. Integração de Hardware e Recursos Nativos

[Descreva de forma detalhada de que maneira o aplicativo faz uso ou integra componentes físicos do smartphone. Explique a lógica de códigos para ler dados de: Geolocalização/GPS (como rastreio em tempo real), Câmera/Leitor de código de barras, Armazenamento local leve para modo offline (AsyncStorage, SQLite) ou notificações push.]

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

[Descreva como o serviço de chamada à API web trata as oscilações de conectividade de rede características dos dispositivos celulares (re-tentativas automáticas, timeout, ou interceptador de requisições de JWT).]

---

# 4. Estratégia e Relatório de Testes Móveis

*(Esta seção atende diretamente à rubrica **H38c**)*

[Explique a abordagem de testes focados na usabilidade móvel. Se houveram testes automatizados de componentes ou testes dinâmicos de renderização física, detalhe localmente.]

## 4.1. Suíte de Testes Mobile

- **Ferramenta de Teste Utilizada**: (Ex: `Jest`, `React Native Testing Library`, `Maestro`, `Appium`).
- **Comando de Execução**: `npm run test` ou correspondente.

### Tabela de Cobertura de Testes Mobile:

| Tela / Módulo Móvel | Tipo de Teste (Unitário/Instumentado) | Comportamento Validado | Status da Suíte |
| :--- | :--- | :--- | :---: |
| **Sincronizador Offline** | Unitário | Gravação em cache local e leitura com dados mocado | ✔️ Passou |
| **Tela de Login** | Automatizado de Componente | Renderização de inputs na tela e clique do botão | ✔️ Passou |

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

