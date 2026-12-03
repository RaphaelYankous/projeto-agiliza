# 💻 Etapa 3: Interface Web Responsiva (Front-end Web)

Este documento serve como diretriz mestre de interface e repositório de evidências para a **Etapa 3: Desenvolvimento do Front-end Web**. Ele foi estruturado para orientar o desenvolvimento prático do cliente web e permitir o acompanhamento e a auto-gestão das atividades pelos alunos.

---

## 🎯 Rubricas de Avaliação desta Etapa

Ao final desta Etapa, cada aluno será avaliado individualmente nestas 6 competências (incluindo oportunidades de desenvolvimento e reavaliação):

1. **H21a-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da API.**: Gerenciar e documentar serviços de TI, de forma clara e objetiva (Reavaliação teórica e prática a partir do gerenciamento de serviços no frontend web em [src/frontend/](../src/frontend/)).
2. **H21b-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da aplicação web.**: Desenvolver uma arquitetura de aplicação distribuída (Integração dinâmica do cliente web com as APIs do backend distribuído desenvolvidas na Etapa 2, medido no código em [src/frontend/](../src/frontend/) e na seção [Fluxo de Dados e Integração com Backend](#3-fluxo-de-dados-e-integração-com-backend)).
3. **H22a-ADS-CST - Utilizar corretamente Framework web MVC.**: Gerenciar uma arquitetura de aplicação distribuída, testando, implantando e avaliando a solução (Processo de empacotamento, otimização de build estático e elaboração da proposta de deploy automatizado do front-end Web, medido na seção [Instruções de Implantação e DevOps Web](#5-instruções-de-implantação-e-devops-web)).
4. **H23c-ADS-CST - Implementar o projeto de interface e o fluxo de telas do sistema de uma aplicação web.**: Planejar e documentar uma aplicação Web, de forma clara e objetiva (Reavaliação/ajustes de planejamento, diagramação e design, medido em [docs/frontend-web.md](frontend-web.md)).
5. **HH24c-ADS-CST - Elaborar e documentar o projeto de interface e o fluxo de telas do sistema de uma aplicação web.**: Desenvolver uma aplicação Web (Construção de telas e componentes funcionais baseados no layout responsivo planejado, consumo de dados assíncronos e controle de estados locais, medido em [src/frontend/](../src/frontend/) e na seção [Desenvolvimento de Páginas e Componentes](#2-desenvolvimento-de-páginas-e-componentes)).
6. **H27b-ADS-CST - Desenvolver testes de integração.**: Gerenciar uma aplicação Web, testando, implantando e avaliando a solução (Escrita de suítes de testes automatizados unitários de componentes ou de interface de ponta a ponta, e auditoria de qualidade/performance no ecossistema web, medido na seção [Estratégia e Relatório de Testes Web](#4-estratégia-e-relatório-de-testes-web)).

---

## 📅 QUADRO DE CONTRIBUIÇÃO REAL (ETAPA 3)

**Atenção alunos:** Preencham esta tabela para atualizar o andamento das tarefas e quem foi o responsável técnico pela construção do Front-end Web. Os nomes, usuários e links de evidências devem corresponder aos entregáveis em [src/frontend/](../src/frontend/).

- **Status admitidos**: `⌛ Não Iniciado` | `📝 Em Progresso` | `✔️ Entregue`
- **Autoria Git**: Indica se há commits desse estudante nos arquivos da tarefa.

**Atividades Semanais desta Etapa** (ver [Cronograma do Semestre](contexto.md#-cronograma-do-semestre-semana--período)):
- `ATV3.1` — Desenvolvimento de Funcionalidades - Web (Semanas 10 a 12)
- `ATV3.2` — Testes - Front-End Web (Semana 13)

| Rubrica Curricular | ID Tarefa | Atividade Semanal | Descrição Detalhada da Tarefa | Estudante Responsável | GitHub Username | Status de Entrega | Evidência/Seção Temática | Autoria Git |
| :---: | :---: | :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| **H37b** | `T3.1` | `ATV3.1` | Configuração do Projeto Web — projeto React com Vite e TypeScript, ESLint e estrutura inicial de pastas (commit `d81a414f`) | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Instalação/README](../src/frontend/README.md) | [x] |
| **H37b** | `T3.2` | `ATV3.1` | Estilização Global — paleta de cores e estilos globais iniciais (`styles/global.css`), layout inicial da Home e componente de botão (commit `d81a414f`) | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 1.1](#11-identidade-visual-da-interface-web) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves – Home do cliente (com vitrine e geolocalização), Perfil/Pontos de Fidelidade do cliente, Perfil/Meus Dados do Gestor e Telas de Recuperação/Redefinição de Senha com ajuste ergonômico no Login | João Pedro Lopes da Silva | `JoaoLopes994` | `✔️ Entregue` | [Seção 2.1 – Telas do cliente, do gestor e de autenticação](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves – busca e detalhe de estabelecimento, Painel do gestor, criação/edição do estabelecimento, geolocalização e navegação de gestão | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 2.1 – Telas do gestor e estabelecimento](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Integração das telas de busca e gestão com a API — `estabelecimentoService.ts` e `gestorService.ts`, incluindo busca por localização, resumo do Painel e dados do estabelecimento | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 3.2](#32-serviços-de-chamada-à-api) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — instância Axios em `api.ts` (`VITE_API_URL`, timeout e JWT no cabeçalho `Authorization`), `authService.ts` e `cadastroService.ts` (PR #171) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 3.2](#32-serviços-de-chamada-à-api) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento da Agenda da equipe (`/gestor/agenda`), com cards dos profissionais e horários livres, agendados e bloqueados, exclusiva para o gestor | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 2.1 – Telas do gestor](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Integração da Agenda da equipe com `agendaProfissionalService.ts` e a rota segura `/agenda-gestor/:profissionalId` | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 3.2](#32-serviços-de-chamada-à-api) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `agendaProfissionalService.ts` (agenda do dia e bloqueios do profissional logado) e `perfilProfissionalService.ts` (perfil, nome, foto e avaliações recebidas) (commit `49c2dc6`) | Vinícius Claret Nunes | `ViniciusClaretNunes` | `✔️ Entregue` | [Seção 3.2](#32-serviços-de-chamada-à-api) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — telas do profissional: Agenda do dia (`/agenda`) com grade de horários e ações de bloqueio, Bloqueios (`/bloqueios`) com cadastro e exclusão, e Perfil do profissional (`/perfil`) com foto, nome, serviços e avaliações recebidas, protegidas por `RotaProfissional` (commit `49c2dc6`) | Vinícius Claret Nunes | `ViniciusClaretNunes` | `✔️ Entregue` | [Seção 2.1 — Telas do profissional](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Telas de Serviços: home com listagem em cards, cadastro, edição e exclusão (issue #173, PRs #194/#198) | Julio de Oliveira Nascimento | `xSC4Rx` | `✔️ Entregue` | [Seção 2.1 — Telas do gestor: Serviços](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — Serviços de integração com a API (`gestorService.ts`, `usuarioService.ts`, `authService.ts`), integração de e-mail transacional via SendGrid e tratamento de DTOs/erros | João Pedro Lopes da Silva | `JoaoLopes994` | `✔️ Entregue` | [Seção 3.2 — Serviços de Chamada à API](#32-serviços-de-chamada-à-api) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `servicosService.ts` (listar, buscar, cadastrar, atualizar e excluir com `ServicoError`) | Julio de Oliveira Nascimento | `xSC4Rx` | `✔️ Entregue` | [Seção 2.1 — Telas do gestor: Serviços](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Meus agendamentos: lista com abas Próximos/Histórico e cancelamento (commits 7b46748 e 2177409) | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 2.1 — Telas do cliente: Meus agendamentos](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Avaliar atendimento: nota, comentário e foto, com bloqueio de avaliação repetida (issue #164) | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 2.1 — Telas do cliente: Avaliar atendimento](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `agendamentosService.ts` (listar os agendamentos do cliente e cancelar, com `AgendamentoError`) e `avaliacoesService.ts` (listar, enviar e buscar a foto, com `AvaliacaoError`) | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 2.1 — Telas do cliente: Avaliar atendimento](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Landing page do web (issue #266) — página de apresentação em `/` para visitantes, com seletor cliente/gestor gravado na URL (`?perfil=`), telas do app recriadas em HTML/CSS, Sobre nós, plano Gratuito e perguntas frequentes por perfil; Cadastro abrindo no perfil da URL; testes em `Landing.spec.tsx` | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 2.1 — Landing page](#landing-page-apresentação-do-agiliza) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Login e Cadastro de conta (cliente e gestor), com validação antes do envio, máscaras e foto de perfil opcional no cadastro (PRs #171 e #200) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Cadastro de conta com foto](#21-telas-implementadas) | [x] |
| **H37b** | `T3.2` | `ATV3.1` | Layout padrão das telas logadas — `AppLayout` com menu lateral por perfil e menu do celular, `MenuUsuario` com a foto do usuário (`FotoPerfilProvider`), avisos de navegação e ícones com `lucide-react` e revisão dos estilos globais em `styles/global.css` (PRs #171, #200 e #209) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Foto do usuário e Ícones](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Profissionais do gestor: lista em cartões, cadastro, edição e exclusão, com foto do profissional (PRs #186, #187 e #189) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Telas do gestor: Profissionais](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `profissionaisService.ts` (listar, buscar, cadastrar, atualizar, enviar foto e excluir, com `ProfissionalError`) e hook `useProfissionaisDoEstabelecimento` | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Telas do gestor: Profissionais](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Fotos do estabelecimento: foto principal no cadastro, na edição e nos cards, galeria gerenciada pelo gestor e galeria com foto ampliada no detalhe (PR #205) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Foto principal e Galeria](#21-telas-implementadas) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `galeriaService.ts` e envio da foto principal em `estabelecimentoService.ts` (com `GaleriaError` e `FotoEstabelecimentoError`) (PR #205) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.1 — Foto principal e Galeria](#21-telas-implementadas) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Agendamento pelo cliente (RF-005) — escolha de serviço e profissional no detalhe do estabelecimento (componente `Cartao`), grade da Escolha de horários pelo funcionamento do estabelecimento e separação das listas públicas das listas do gestor (commits `0337efd`, `cc4a4f4` e `6decf88`, PR #215) | Leticia Beatriz da Silva | `leticiabeatrizs` | `✔️ Entregue` | [Seção 2.1 — Galeria do estabelecimento](#21-telas-implementadas) | [x] |
| **H37b** | `T3.5` | `ATV3.1` | Gerenciamento de Estado Global do Cliente — `AuthProvider` com a sessão JWT em `localStorage` (`sessao.ts`), `RotaProtegida`, `RotaPublica` e `RotaPorPerfil`, menu por perfil e volta ao login quando a API responde `401` (PRs #171 e #186) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 2.2](#22-rotas-e-estado-de-autenticação) | [x] |
| **H37c** | `T3.6` | `ATV3.2` | Desenvolvimento de Testes Modernos – Testes de componentes e integração das telas de Perfil/Meus Dados do Gestor, Recuperar Senha e Redefinir Senha (`PerfilGestor.spec.tsx`, `MeusDadosGestor.spec.tsx`, `RecuperarSenha.spec.tsx` e `RedefinirSenha.spec.tsx`) com Vitest e Testing Library | João Pedro Lopes da Silva | `JoaoLopes994` | `✔️ Entregue` | [Seção 4.1 – Arquivos de Testes](#41-arquivos-de-testes) | [x] |
| **H37c** | `T3.6` | `ATV3.2` | Desenvolvimento de Testes Modernos — Vitest, React Testing Library e MSW: funções utilitárias, componentes compartilhados, rotas e layout e as telas implementadas, com a API simulada (issue #206) | Pedro Dias | `PedroD98` | `✔️ Entregue` | [Seção 4.1](#41-arquivos-de-testes) | [x] |
| **H37c** | `T3.6` | `ATV3.2` | Testes da Agenda da equipe com Vitest, React Testing Library e MSW: carregamento, miniagendas, seleção de profissional, alteração de data e erro (4 testes) | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 4.1](#41-arquivos-de-testes) | [x] |
| **H37c** | `T3.8` | `ATV3.2` | Proposta de Implantação e Pipeline de CI/CD Web — hospedagem estática com *rewrite* para o React Router, pipeline com `npm ci`, lint, testes e build, e `VITE_API_URL` por ambiente (commit `6fb653c`) | Kelven Rodrigues da Silva | `puckelvensilva` | `✔️ Entregue` | [Seção 5.2](#52-proposta-de-infraestrutura-de-deploy-e-automação-de-builds) | [x] |
| **H37b** | `T3.2` | `ATV3.1` | Wireframes da landing page (issue #267) — versões "Sou cliente" e "Tenho um estabelecimento" no computador e no celular, com as seções numeradas, legenda e proposta de textos de cada seção | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 1.2](#12-wireframes-da-landing-page) | [x] |
| **H37b** | `T3.2` | `ATV3.1` | Wireframes do fluxo de fidelidade (issue #264) — lista de estabelecimentos com saldo, tela de prêmios com **Resgatar** e **Faltam X pts**, modal de resgate e comprovante, além do painel `/gestor/fidelidade` com criar, editar e excluir prêmio, incluindo os estados vazio, programa pausado, fidelidade desligada e ausência de serviços | Vinícius Claret Nunes | `ViniciusClaretNunes` | `✔️ Entregue` | [Seção 1.3](#13-wireframes-do-fluxo-de-fidelidade) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Desenvolvimento das Telas Chaves — Fidelidade do cliente (`/cliente/fidelidade` e `/cliente/fidelidade/:estabelecimentoId`), item **Fidelidade** no menu do cliente, lista com último atendimento e programa pausado não clicável, prêmios com **Resgatar** / **Faltam X pts**, modal **Confirmar resgate** e comprovante na própria página | João Pedro Lopes | `JoaoLopes994` | `✔️ Entregue` | [Seção 2.1 — Telas do cliente: Fidelidade](#telas-do-cliente-fidelidade) | [x] |
| **H35b** | `T3.4` | `ATV3.1` | Consumo Assíncrono da API backend — `fidelidadeService.ts` (`GET /api/fidelidade/meus-pontos`, `GET /api/estabelecimentos/:id/premios` e `POST /api/fidelidade/premios/:id/resgatar`, com `ResgateError` para `409`, `404` e falhas de rede) | João Pedro Lopes | `JoaoLopes994` | `✔️ Entregue` | [Seção 2.1 — Telas do cliente: Fidelidade](#telas-do-cliente-fidelidade) | [x] |
| **H37c** | `T3.6` | `ATV3.2` | Desenvolvimento de Testes Modernos — Testes de integração de `FidelidadeCliente.spec.tsx` e `PremiosEstabelecimento.spec.tsx`, proteção de rotas em `App.spec.tsx`, `FotoEstabelecimento.spec.tsx` (`src`) e `formatacao.spec.ts` com Vitest, Testing Library e MSW | João Pedro Lopes | `JoaoLopes994` | `✔️ Entregue` | [Seção 4.1 — Arquivos de Testes](#41-arquivos-de-testes) | [x] |
| **H37b** | `T3.3` | `ATV3.1` | Tela Fale Conosco (`/fale-conosco`, issue #333) — cartões de E-mail (`mailto:` com o assunto preenchido) e WhatsApp (`wa.me` com a mensagem inicial), opção **Ajuda** nos Perfis do cliente, do gestor e do profissional e botão **?** da Home do cliente levando à tela, com testes em `FaleConosco.spec.tsx`, `contato.spec.ts`, nos Perfis, na Home e em `App.spec.tsx` | Raphael Yankous Machado Clemente | `RaphaelYankous` | `✔️ Entregue` | [Seção 2.1 — Fale Conosco](#fale-conosco-suporte) | [x] |

---

# 1. Escopo e Diretrizes da Interface Web

O frontend web entregue é uma SPA em React 19 com Vite e TypeScript. Ele se conecta à API REST NestJS por Axios, usando a URL configurável `VITE_API_URL`, e atende aos perfis cliente, profissional e gestor com rotas protegidas. A interface prioriza responsividade, feedback de carregamento e erro, validação antes do envio, componentes reutilizáveis e acessibilidade por nomes, papéis e estados visíveis.

## 1.1. Identidade Visual da Interface Web

A interface usa React com Vite, CSS Modules e componentes próprios, sem framework visual externo. A identidade combina azul-marinho para títulos e ações principais, coral para ações de destaque, dourado para avaliações e superfícies claras com bordas neutras. Os estilos são responsivos e priorizam cartões, espaçamento consistente, foco visível, rótulos acessíveis e adaptação para telas estreitas.

O visual segue um sistema de design próprio (v2), pensado para parecer uma ferramenta de trabalho, não uma página de demonstração:

*   **Neutros primeiro:** `src/styles/global.css` tem uma escala de cinzas levemente azulada (`--gray-25` a `--gray-900`) para fundo, bordas e textos. O coral fica reservado para a ação principal da tela (`--color-coral-dark`, que dá contraste AA com texto branco), o item selecionado e alertas; o navy é a cor da marca e do texto forte. Links usam `--color-link`, e seleções (chips, horários, segmentos) usam `--color-selecao`.
*   **Superfícies planas:** cartões com borda de 1px e raio de 8 a 12px, sem gradientes, sem brilho colorido e sem bolhas decorativas. Sombra só em camadas que flutuam (menus, modais, toasts e o quadro de capturas da landing).
*   **Tipografia como hierarquia:** Inter com pesos 400, 500 e 600, escala de 12 a 30px e algarismos de largura fixa (`.tnum`, tabelas e valores) para números alinhados. Títulos de uma cor só.
*   **Ícones só onde orientam:** no menu, em botões e em estados vazios; os KPIs e cartões não têm mais o quadradinho com ícone colorido.
*   **Marca vetorial:** o componente `Marca` desenha o símbolo (um "A" com um visto coral) em SVG, nítido em qualquer tamanho e tema; ele substitui o logo ilustrado no menu, no login, na landing e no favicon.
*   **Capa com iniciais:** sem foto, o `FotoEstabelecimento` mostra as iniciais do nome num tom sóbrio fixo por estabelecimento, no lugar do ícone de loja cinza.
*   **Estrutura:** menu lateral claro com a marca no topo e o item ativo marcado por uma barra coral fina; barra superior baixa e translúcida; menu do usuário com avatar de inicial e o item **Ajuda e suporte** (o botão flutuante "?" saiu). O login e o cadastro dividem a página entre um painel navy liso, com os três diferenciais do produto, e o formulário. O `Modal` fecha com Esc, prende o foco enquanto aberto e devolve o foco ao fechar.

### Modo escuro e acabamento

*   **Modo escuro:** `global.css` define os tokens claros em `:root` e os escuros em `:root[data-theme='dark']` (grafite azulado, texto claro, coral mais claro para manter o contraste). Os `.module.css` usam só tokens semânticos (`--color-surface`, `--color-strong`, `--color-brand` etc.), então nenhuma tela tem cor fixa. O `TemaProvider` (`src/contexts/TemaProvider.tsx`) segue o `prefers-color-scheme` do sistema até o usuário escolher no `BotaoTema` (barra superior e landing); a escolha fica em `localStorage` (`agiliza.tema`). Um script no `index.html` aplica o tema antes do React carregar, para a página não piscar clara. Os tiles do mapa (Leaflet) recebem um filtro CSS no modo escuro, e os gráficos leem as cores dos tokens `--color-chart-*`.
*   **Carregamento e feedback:** o componente `Carregando` mostra esqueletos no formato da tela (lista, cartões, indicadores, detalhe, agenda, formulário) com brilho animado, no lugar dos textos "Carregando…". Avisos de sucesso e erro aparecem como toasts (`sonner`), pelo helper `services/aviso.ts`. Confirmações usam o `ConfirmarDialogo` (sem `window.confirm`), e listas vazias usam o `EstadoVazio` com ícone e ação.
*   **Movimento:** com a biblioteca `motion`, as páginas entram com um fade curto, o item ativo do menu lateral desliza entre as opções e as listas aparecem em sequência. Tudo respeita `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`).
*   **Paleta de comandos:** `Ctrl+K` abre a `PaletaComandos`, com as telas do perfil e as ações mais comuns, navegável pelo teclado.

## 1.2. Wireframes da Landing Page

Wireframes da página de apresentação que o visitante vê em `/` sem estar logado (issue [#266](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/266), wireframe na issue [#267](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/267)). Há uma versão para cada opção do seletor, **Sou cliente** e **Tenho um estabelecimento**, no computador (1440px) e no celular (375px). Os wireframes seguem a identidade visual da seção 1.1: azul-marinho nas faixas de destaque, coral nos botões e rótulos, superfícies claras e cartões com bordas neutras. O logo, os ícones e as prévias do app aparecem como blocos tracejados.

**Legenda das seções** (os números aparecem nos círculos coral das imagens):

| Nº | Seção | O que tem |
| :---: | :--- | :--- |
| 1 | Cabeçalho | Logo, atalhos para as seções (só no computador), **Entrar** e **Criar conta** |
| 2 | Destaque | Seletor de perfil, rótulo, título com destaque em coral, chamada, **Criar conta grátis**, **Ver como funciona**, garantias e a prévia do app (celular do cliente ou painel do gestor) |
| 3 | O que muda com o Agiliza | Colunas "Sem o Agiliza" e "Com o Agiliza" |
| 4 | Recursos | Cartão principal com um visual pequeno e três cartões menores |
| 5 | Como funciona | Três passos numerados |
| 6 | Preço | Plano Gratuito — **só no gestor** |
| 7 | Sobre nós | Texto da empresa, missão e valores; os números do setor (Sebrae) aparecem **só no gestor** |
| 8 | Perguntas frequentes | Cartão "É profissional?" e perguntas de cada perfil |
| 9 | Chamada final | Título, texto e **Criar conta** |
| 10 | Rodapé | Logo, atalhos das seções e links de acesso |

Cada página foi dividida em partes por grupo de seções, para as imagens não ficarem compridas demais. Clique em cada item para abrir. Clicando na imagem, o GitHub abre em tamanho real.

<details>
<summary><strong>Computador — Sou cliente</strong> (2 partes)</summary>

<img width="800" alt="Wireframe da landing no computador, Sou cliente, seções 1 a 4" src="img/landing-cliente-computador-1.png" />

<img width="800" alt="Wireframe da landing no computador, Sou cliente, seções 5 a 10" src="img/landing-cliente-computador-2.png" />

</details>

<details>
<summary><strong>Computador — Tenho um estabelecimento</strong> (2 partes)</summary>

<img width="800" alt="Wireframe da landing no computador, Tenho um estabelecimento, seções 1 a 4" src="img/landing-gestor-computador-1.png" />

<img width="800" alt="Wireframe da landing no computador, Tenho um estabelecimento, seções 5 a 10" src="img/landing-gestor-computador-2.png" />

</details>

<details>
<summary><strong>Celular — Sou cliente e Tenho um estabelecimento lado a lado</strong> (5 partes)</summary>

<img width="600" alt="Wireframe da landing no celular, seções 1 e 2: cabeçalho e destaque" src="img/landing-celular-1.png" />

<img width="600" alt="Wireframe da landing no celular, seções 3 e 4: o que muda e recursos" src="img/landing-celular-2.png" />

<img width="600" alt="Wireframe da landing no celular, seções 5 e 6: como funciona e preço" src="img/landing-celular-3.png" />

<img width="600" alt="Wireframe da landing no celular, seção 7: sobre nós" src="img/landing-celular-4.png" />

<img width="600" alt="Wireframe da landing no celular, seções 8 a 10: perguntas, chamada final e rodapé" src="img/landing-celular-5.png" />

</details>

**Proposta de textos de cada seção:**

| Seção | Sou cliente | Tenho um estabelecimento |
| :--- | :--- | :--- |
| Rótulo | Para clientes | Para negócios de beleza |
| Título | Seu próximo horário, **sem ligar para ninguém** | Sua agenda organizada, **sem caderno nem WhatsApp** |
| Chamada | Encontre salões, barbearias, esmalterias e espaços de estética perto de você, veja quem está livre agora e agende em poucos toques. Sem esperar resposta no WhatsApp. | Cadastre sua equipe e seus serviços, deixe o cliente agendar sozinho a qualquer hora e acompanhe tudo em um painel feito para o dia a dia do seu estabelecimento. |
| Garantias | Grátis para clientes · Confirmação por e-mail · Cancele quando precisar | Sem mensalidade · Equipe e serviços ilimitados · Pronto em minutos |
| Recursos (título) | Tudo o que você precisa para agendar sem complicação | Feito para quem toca o estabelecimento |
| Recursos (cartões) | Só horários realmente livres · Perto de você · Avaliações reais · Pontos de fidelidade | Painel com o que importa · Equipe e serviços · Agenda da equipe · Fidelidade |
| Como funciona | 1. Crie sua conta · 2. Escolha o horário · 3. Compareça e avalie | 1. Crie sua conta de gestor · 2. Monte sua equipe · 3. Receba agendamentos |
| Preço | — | Comece sem pagar nada — Plano de lançamento **Gratuito**, R$ 0/mês |
| Chamada final | Seu próximo horário está a poucos toques | Leve seu estabelecimento para o Agiliza |

Textos comuns aos dois perfis:
*   **Sobre nós:** "Tecnologia simples para quem vive de agenda cheia". Missão: "Fazer o horário certo encontrar o cliente certo, sem ligação, sem espera e sem confusão." Valores: Simplicidade, Transparência e Perto de você.
*   **Profissional:** "É profissional? Você não precisa criar conta. O gestor do estabelecimento cadastra o seu acesso: é só entrar com o e-mail e a senha que ele passou." Link: **Entrar como profissional**.

Os textos completos de cada seção, incluindo as colunas "Sem × Com o Agiliza" e as respostas das perguntas frequentes, ficam em `pages/Landing/conteudo.ts`, junto com a implementação da landing (issue #266).

## 1.3. Wireframes do fluxo de fidelidade

Esta seção desenha o fluxo de fidelidade por prêmios da issue [#264](https://github.com/ICEI-PUC-Minas-PMV-ADS/PMV-ADS-2026-2-E4-PROJ-INFRA-T3-G1/issues/264), no computador, em 1920px. As imagens foram capturadas em tamanho real, sem a barra do navegador, e seguem a estrutura do app que já está no ar: menu lateral azul-marinho, barra superior, conteúdo centralizado, cartões, botões e modais, com a identidade visual da seção 1.1.

O caminho do cliente começa no item **Fidelidade** do menu lateral. Ele encontra os estabelecimentos em que já foi atendido, abre os prêmios de um deles, escolhe o que já consegue pagar com os pontos e confirma o resgate. No fim aparece um comprovante, que também seria enviado por e-mail; esse envio é uma proposta e ainda precisa ser validado na implementação.

A ideia é que o cliente acompanhe o saldo que tem em cada estabelecimento e troque por desconto em um serviço, enquanto o gestor cadastra, edita e exclui os prêmios oferecidos. Como prêmios, resgate e comprovante ainda não existem no código, o que está desenhado aqui é uma proposta de interface; os pontos que já funcionam hoje estão reunidos no fim da seção.

### Telas do Cliente

<img width="900" alt="Tela Fidelidade com o menu lateral do app, três estabelecimentos com foto, nome e saldo de 100, 40 e 60 pts e um programa pausado" src="img/fidelidade-cliente-1.png" />

<img width="900" alt="Estado vazio da tela Fidelidade, com a mensagem Nenhum estabelecimento ainda e o botão Buscar estabelecimentos" src="img/fidelidade-cliente-2.png" />

<img width="900" alt="Tela de prêmios da Barbearia 1: saldo de 100 pts no topo, prêmios de 25 e 40 pts com Resgatar e prêmios de 120 e 160 pts com Faltam 20 pts e Faltam 60 pts" src="img/fidelidade-cliente-3.png" />

<img width="900" alt="Modal Confirmar resgate sobre a tela de prêmios, com custo de 40 pts, saldo antes e depois e aviso de envio por e-mail" src="img/fidelidade-cliente-4.png" />

<img width="900" alt="Tela de sucesso com saldo de 60 pts e comprovante do resgate com prêmio, estabelecimento, pontos, data, código e saldo restante" src="img/fidelidade-cliente-5.png" />

### Telas do Gestor

<img width="900" alt="Painel /gestor/fidelidade com programa ativo, botão Novo prêmio e quatro prêmios com Editar e Excluir" src="img/fidelidade-gestor-1.png" />

<img width="900" alt="Painel com o aviso Fidelidade desligada e os prêmios marcados como Pausado para clientes" src="img/fidelidade-gestor-2.png" />

<img width="900" alt="Painel sem serviços: Novo prêmio desabilitado, aviso para cadastrar um serviço e estado vazio com o atalho Ir para Serviços" src="img/fidelidade-gestor-3.png" />

<img width="900" alt="Modal Novo prêmio com serviço, desconto de 10% e 25 pontos necessários" src="img/fidelidade-gestor-4.png" />

<img width="900" alt="Modal Editar prêmio com serviço, desconto de 50% e 40 pontos necessários" src="img/fidelidade-gestor-5.png" />

<img width="900" alt="Modal Excluir prêmio? com o prêmio Barba, 50% de desconto, e as ações Cancelar e Excluir" src="img/fidelidade-gestor-6.png" />

O que aparece em cada tela:

| Imagem | Tela | Conteúdo |
| :--- | :--- | :--- |
| `fidelidade-cliente-1.png` | Fidelidade | Lista com foto, nome e saldo por estabelecimento (100, 40 e 60 pts). O Studio 3 vem com o selo **Programa pausado**, e o resgate fica indisponível mesmo com o saldo visível |
| `fidelidade-cliente-2.png` | Fidelidade, lista vazia | Mensagem **Nenhum estabelecimento ainda** e o atalho **Buscar estabelecimentos** |
| `fidelidade-cliente-3.png` | Prêmios do estabelecimento | Saldo de 100 pts no topo e quatro prêmios: Corte 10% (25 pts) e Barba 50% (40 pts) com **Resgatar**; Corte 100% (120 pts) e Barba 100% (160 pts) com **Faltam 20 pts** e **Faltam 60 pts**, sem ação |
| `fidelidade-cliente-4.png` | Confirmar resgate | Modal com o prêmio Barba 50%, o estabelecimento, custo de 40 pts, saldo atual de 100 pts, saldo de 60 pts após o resgate, aviso de e-mail e as ações **Cancelar** e **Confirmar resgate** |
| `fidelidade-cliente-5.png` | Resgate concluído | Alerta **Prêmio resgatado com sucesso!**, saldo atualizado para 60 pts e comprovante com prêmio, estabelecimento, pontos utilizados, data e hora, código FID-001 e saldo restante |
| `fidelidade-gestor-1.png` | `/gestor/fidelidade` | Programa ativo, ação **Novo prêmio** e quatro prêmios com **Editar** e **Excluir** |
| `fidelidade-gestor-2.png` | `/gestor/fidelidade`, programa desligado | Aviso **Fidelidade desligada** com a orientação para ativar o programa nos dados do estabelecimento, e prêmios marcados como **Pausado para clientes** |
| `fidelidade-gestor-3.png` | `/gestor/fidelidade`, sem serviços | Aviso para cadastrar um serviço, **Novo prêmio** desabilitado e lista vazia com o atalho **Ir para Serviços** |
| `fidelidade-gestor-4.png` | Novo prêmio | Modal com **Serviço**, **Desconto (%)** e **Pontos necessários**; exemplo com Barba, 10% e 25 pts |
| `fidelidade-gestor-5.png` | Editar prêmio | Os mesmos campos preenchidos; exemplo com Barba, 50% e 40 pts |
| `fidelidade-gestor-6.png` | Excluir prêmio | Confirmação **Excluir prêmio?** com o prêmio, o custo em pontos e as ações **Cancelar** e **Excluir** |

Critérios pedidos na issue e onde cada um aparece:

| Critério | Onde aparece |
| :--- | :--- |
| Lista de estabelecimentos com foto, nome e saldo | Imagem 1, com 100, 40 e 60 pts |
| Lista vazia | Imagem 2, com **Nenhum estabelecimento ainda** e **Buscar estabelecimentos** |
| Programa pausado | Imagem 1, no Studio 3: selo e aviso, sem ação de resgate |
| Saldo no topo da tela de prêmios | Imagem 3, em **Seu saldo · 100 pts** |
| Prêmios alcançáveis com **Resgatar** | Imagem 3: Corte 10% (25 pts) e Barba 50% (40 pts) |
| Prêmios não alcançáveis com **Faltam X pts** | Imagem 3: Corte 100% (120 pts, faltam 20) e Barba 100% (160 pts, faltam 60) |
| Modal de confirmação do resgate | Imagem 4, com prêmio, estabelecimento, saldo antes e depois, **Cancelar** e **Confirmar resgate** |
| Mensagem de sucesso com comprovante | Imagem 5, com **Prêmio resgatado com sucesso!** e o comprovante com código |
| Painel `/gestor/fidelidade` com prêmios, editar e excluir | Imagem 6 |
| Aviso de fidelidade desligada | Imagem 7, com **Fidelidade desligada** e a orientação para reativar nos dados do estabelecimento |
| **Novo prêmio** desabilitado sem serviços | Imagem 8, com o botão desabilitado e o aviso **Cadastre um serviço antes de criar um prêmio** |
| Modal de criar e editar prêmio (serviço, desconto, pontos) | Imagens 9 e 10 |
| Confirmação antes de excluir | Imagem 11 |

Textos propostos para cada elemento:

| Elemento | Texto |
| :--- | :--- |
| Título e subtítulo da lista | Fidelidade · "Estabelecimentos onde você já foi." |
| Ação do estabelecimento | Ver prêmios › |
| Estado vazio | Nenhum estabelecimento ainda · "Seus programas de fidelidade aparecem aqui depois do primeiro atendimento em um estabelecimento com fidelidade ativa." · **Buscar estabelecimentos** |
| Programa pausado | Programa pausado · Resgate indisponível · "O saldo é separado por estabelecimento. No programa pausado, o saldo continua visível e o resgate fica indisponível." |
| Saldo na tela de prêmios | Seu saldo · 100 pts · "Pontos disponíveis para resgate" |
| Prêmio alcançável | Resgatar |
| Prêmio não alcançável | Faltam 20 pts · Faltam 60 pts |
| Confirmação do resgate | Confirmar resgate · "Ao confirmar, enviaremos o comprovante e os dados do prêmio para o seu e-mail." · **Confirmar resgate** / **Cancelar** |
| Resgate concluído | Prêmio resgatado com sucesso! · "Enviamos o comprovante para o seu e-mail." · Comprovante do resgate · "Apresente o código no estabelecimento para usar o prêmio." · **Voltar aos prêmios** |
| Título e subtítulo do gestor | Fidelidade · "Gerencie os prêmios que os clientes resgatam com os pontos do estabelecimento." |
| Estado do programa | Programa ativo · Programa desligado |
| Aviso de fidelidade desligada | "Ative o programa nos dados do estabelecimento para disponibilizar os prêmios aos clientes." |
| Sem serviços | "Nenhum serviço cadastrado. Cadastre um serviço antes de criar um prêmio." · "O prêmio é sempre vinculado a um serviço do estabelecimento." · **Ir para Serviços** |
| Formulário do prêmio | Serviço · Desconto (%) · Pontos necessários · "Pontos descontados do saldo do cliente no resgate." · **Salvar prêmio** / **Salvar alterações** |
| Exclusão | Excluir prêmio? · "O prêmio deixará de aparecer para novos resgates." · "Resgates já feitos não são afetados: o comprovante continua valendo." · **Cancelar** / **Excluir** |

O botão **Resgatar** só aparece quando o saldo cobre o prêmio. Nos demais, o próprio botão mostra quanto falta e fica desabilitado, para o cliente não abrir um modal que não vai conseguir confirmar.

---

# 2. Desenvolvimento de Páginas e Componentes

*(Esta seção atende diretamente à rubrica **H37b**)*

Abaixo detalhe como as interfaces visuais foram implementadas nos diretórios de código em [src/frontend/](../src/frontend/).

## 2.1. Telas Implementadas

As telas desenvolvidas são descritas abaixo por fluxo e perfil, com suas rotas, integrações, estados de carregamento/erro e regras de acesso. As evidências visuais funcionais disponíveis estão vinculadas nas subseções específicas de cada fluxo.

### Landing page (apresentação do Agiliza)

*   **Landing** (`/` para quem não está logado — [`pages/Landing/`](../src/frontend/agiliza/src/pages/Landing/)): página de apresentação para o visitante, que antes caía direto no login sem saber o que o Agiliza oferece. Quem está logado continua vendo a Home em `/`.
    *   **Escolha de perfil:** um `SegmentedControl` no topo com **Sou cliente** e **Tenho um estabelecimento**. A página abre em "Sou cliente". A troca muda o conteúdo sem recarregar a página e grava a escolha na URL com `useSearchParams` (`/?perfil=gestor`), então o link com o parâmetro já abre no conteúdo do gestor. Valor ausente ou inválido abre em "Sou cliente".
    *   **Conteúdo de cada perfil:** fica em dados fixos, sem chamar a API, em [`pages/Landing/conteudo.ts`](../src/frontend/agiliza/src/pages/Landing/conteudo.ts). Cada perfil tem rótulo, título com destaque, chamada, garantias, a comparação "Sem o Agiliza × Com o Agiliza", os recursos, 3 passos, perguntas frequentes e chamada final. O seletor só troca a fonte. As dores da comparação vêm das personas da Etapa 1 (agenda no caderno e no WhatsApp, horário duplicado, folgas descobertas em cima da hora, cliente esperando resposta e dando viagem perdida).
    *   **Estrutura, de cima para baixo:**
        1.  Cabeçalho fixo com o logo, as âncoras **Recursos**, **Como funciona**, **Sobre nós** e **Perguntas** (rolagem suave, desligada com `prefers-reduced-motion`), **Entrar** e **Criar conta**.
        2.  Hero em duas colunas: o seletor, o rótulo do perfil, o título (de uma cor só), a chamada, os botões **Criar conta grátis** e **Ver como funciona** e as garantias à esquerda; à direita, uma captura real do app num quadro de navegador (o detalhe do estabelecimento para o cliente e o painel para o gestor, em `src/assets/landing/`).
        3.  "O que muda com o Agiliza": as colunas "Sem o Agiliza" e "Com o Agiliza".
        4.  Recursos em grade "bento": um cartão grande, com um visual pequeno (horários livres para o cliente, gráfico de barras para o gestor), e três cartões menores.
        5.  "Como funciona" em linha do tempo com 3 passos.
        6.  Plano (só gestor).
        7.  Sobre nós.
        8.  Perguntas frequentes em duas colunas, com o cartão "É profissional?", que explica que o profissional não cria conta (o gestor cadastra o acesso dele) e tem o link **Entrar como profissional** para o login.
        9.  Chamada final.
        10. Rodapé com as âncoras e os links **Entrar**, **Conta de cliente** e **Conta de estabelecimento**.
    *   **Telas recriadas** ([`Mockups.tsx`](../src/frontend/agiliza/src/pages/Landing/Mockups.tsx)): o app é mostrado com HTML/CSS e as cores do próprio app, sem imagens.
        *   **Cliente:** um celular com o cartão de um estabelecimento de exemplo, os serviços, os profissionais e a grade de horários (ocupados riscados e um selecionado), com o aviso "Agendamento confirmado".
        *   **Gestor:** uma janela do painel com os indicadores do dia e do mês, a agenda da equipe com um bloqueio e o selo de fidelidade, com o aviso "Novo agendamento".
        *   **Acessibilidade e animação:** cada tela é um `role="img"` com `aria-label` ("Prévia do app para clientes" / "Prévia do painel do gestor"), e o conteúdo interno fica com `aria-hidden`, para os dados de exemplo não serem lidos como dados reais. As animações de entrada respeitam `prefers-reduced-motion`.
    *   **Sobre nós** ([`SobreNos.tsx`](../src/frontend/agiliza/src/pages/Landing/SobreNos.tsx)): igual para os dois perfis, fala da empresa (por que o Agiliza existe, missão e os valores Simplicidade, Transparência e Perto de você), sem nomes da equipe. Só para o gestor, traz também uma faixa com números do setor de beleza tirados da Etapa 1, com a fonte "Sebrae, 2025", porque esses números falam com quem tem um negócio e não com o cliente.
    *   **Sem números inventados:** a página não mostra números de usuários, depoimentos ou avaliações do próprio Agiliza. Os únicos números de verdade são os de mercado, com fonte. Os das telas recriadas são exemplos.
    *   **Plano (só gestor):** um único plano **Gratuito** (R$ 0/mês), com o selo "Plano de lançamento" e todos os recursos. Não há planos pagos, porque o sistema não separa recursos por plano.
    *   **Perguntas frequentes:** diferentes para cada perfil, com `<details>`/`<summary>` nativos (abrem pelo teclado e pelo leitor de tela sem estado extra). As respostas seguem as regras reais do backend: pontos creditados quando o atendimento é concluído em estabelecimento com fidelidade ativa, cancelamento enquanto o atendimento não foi concluído e avaliação só de atendimentos concluídos.
    *   **Botões:** "Criar conta grátis" e todo "Criar conta" levam a `/cadastro?perfil=<perfil escolhido>`, e o Cadastro já abre nesse perfil.
    *   **Responsividade:** usa os tokens do `global.css` e os ícones do `Icone`, sem imagens novas.
        *   **Até 1024px:** as âncoras do cabeçalho somem e o hero, o Sobre nós, o plano e as perguntas viram uma coluna.
        *   **Até 768px:** a comparação, a grade de recursos e os números ficam em uma coluna, e a linha do tempo fica vertical.
        *   **Até 480px:** tudo fica mais compacto, e o painel recriado esconde a barra lateral.

### Acesso: Login, Cadastro e recuperação de senha

*   **Login** (`/login` — [`pages/Login/index.tsx`](../src/frontend/agiliza/src/pages/Login/index.tsx)): formulário de e-mail e senha, com o botão de mostrar e ocultar a senha do `TextField`, o link **Esqueceu a senha?**, alinhado à esquerda logo acima do botão **Entrar**, que leva a `/recuperar-senha`, e o link **Criar conta**, que leva a `/cadastro`.
    *   **Validação no envio:** e-mail válido e senha obrigatória, com as mensagens junto a cada campo. Nada é enviado enquanto houver erro.
    *   **Envio:** `authService.entrar` chama `POST /api/auth/login`. No sucesso, o `AuthProvider` guarda o token e o usuário vai para o Início (`/`). Senha errada mostra "E-mail ou senha inválidos.", e a falta de conexão mostra uma mensagem própria; nos dois casos, o campo de senha é limpo.
    *   **Recados:** depois do cadastro, a tela mostra "Conta criada com sucesso! Entre com seu e-mail e senha."; quando a sessão vence, mostra "Sua sessão expirou. Entre novamente."; depois da redefinição de senha, mostra "Sua senha foi redefinida com sucesso. Faça login com a nova senha.".
    *   **Controle de acesso:** `/login`, `/cadastro`, `/recuperar-senha` e `/redefinir-senha` ficam dentro de `RotaPublica` ([`routes/RotaPublica.tsx`](../src/frontend/agiliza/src/routes/RotaPublica.tsx)), que leva o usuário já logado para o Início.
*   **Cadastro** (`/cadastro` — [`src/frontend/agiliza/src/pages/Cadastro/`](../src/frontend/agiliza/src/pages/Cadastro/)): para conta de cliente ou de gestor, o formulário tem no topo, abaixo do seletor de tipo de conta, o `CampoFoto` com o botão de lápis (**Escolher foto**, que vira **Trocar foto** depois da escolha), a legenda "Foto (opcional)" e, com uma foto escolhida, a lixeira (**Remover foto**). Um arquivo fora da regra mostra o erro no próprio campo e impede o envio.
    *   **Perfil pela URL:** o seletor de tipo de conta abre no perfil indicado em `?perfil=` (`cliente` ou `gestor`), que é como a landing envia o visitante. Sem o parâmetro, ou com valor inválido, abre em "Cliente".
    *   **Envio:** [`services/cadastroService.ts`](../src/frontend/agiliza/src/services/cadastroService.ts) envia `multipart/form-data` para `POST /api/clientes` ou `POST /api/gestores`, com a foto no campo `foto` quando houver. O cadastro é uma etapa só: se a API recusar a foto, a conta não é criada, a mensagem aparece no campo de foto e os demais dados continuam preenchidos. No sucesso, o usuário vai para o login, e a foto aparece no menu do topo depois de entrar.
*   **Recuperar senha** (`/recuperar-senha` — [`src/frontend/agiliza/src/pages/RecuperarSenha/index.tsx`](../src/frontend/agiliza/src/pages/RecuperarSenha/index.tsx)): interface pública de solicitação de recuperação de credenciais de acesso.
    *   **Formulário e Validações:** campo de e-mail com validação de formato e obrigatoriedade, acompanhado de botão de submissão e atalho de retorno para a tela de Login (`/login`).
    *   **Consumo da API:** submete requisição assíncrona para `POST /api/auth/recuperar-senha`.
    *   **Tratamento de feedback e segurança:** exibe mensagem neutra de confirmação para prevenir ataques de enumeração de contas ("Se o e-mail informado estiver cadastrado, enviamos as instruções para redefinir sua senha."), além de tratamento visual de indisponibilidade momentânea da API.
*   **Redefinir senha** (`/redefinir-senha` — [`src/frontend/agiliza/src/pages/RedefinirSenha/index.tsx`](../src/frontend/agiliza/src/pages/RedefinirSenha/index.tsx)): interface de cadastro da nova senha através de token temporário recebido via e-mail transacional.
    *   **Captura de Parâmetros:** extrai automaticamente o token da URL via query parameter (`?token=...`). Sem o token, a tela mostra "Link de recuperação inválido ou incompleto." e o link **Solicitar nova recuperação**, no lugar do formulário.
    *   **Controles de Entrada:** campos para "Nova senha" e "Confirmar nova senha" com botões para alternar visibilidade (mostrar/ocultar senha), validação de tamanho mínimo (6 caracteres) e checagem de divergência entre os dois campos.
    *   **Consumo e Redirecionamento:** submete `POST /api/auth/redefinir-senha`. No sucesso, leva o usuário ao login, que mostra "Sua senha foi redefinida com sucesso. Faça login com a nova senha.". Token expirado ou inválido (400) mostra a mensagem da API, ou "Link inválido ou expirado. Solicite uma nova recuperação.", num alerta acima do formulário.
*   **Chamadas à API:** em [`services/authService.ts`](../src/frontend/agiliza/src/services/authService.ts) (`entrar`, `solicitarRecuperacaoSenha` e `redefinirSenha`), que traduzem os erros em `LoginError`, `RecuperarSenhaError` e `RedefinirSenhaError`.

*Screenshots funcionais de Login, Cadastro e recuperação de senha:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/bf2e0405-cdc3-468e-8926-dc8fd6a95a27" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/fe8b9713-b262-4467-907d-feb051be10f5" />

### Menu do usuário e notificações

*   **Menu do usuário:** o avatar no topo ([`components/MenuUsuario/`](../src/frontend/agiliza/src/components/MenuUsuario/)) mostra a foto de qualquer perfil (cliente, gestor ou profissional) e o ícone padrão quando não há foto. A foto é carregada uma vez pelo `FotoPerfilProvider` ([`contexts/FotoPerfilProvider.tsx`](../src/frontend/agiliza/src/contexts/FotoPerfilProvider.tsx)) em `GET /api/usuarios/me/foto` ([`services/usuarioService.ts`](../src/frontend/agiliza/src/services/usuarioService.ts)). Quando o profissional troca a foto em "Meu perfil", a tela atualiza o contexto com `definirFoto` e o menu muda na hora.
*   **Perfil do cliente** (`/cliente/perfil`): o cabeçalho mostra a mesma foto do menu, lida do contexto com `useFotoPerfil()`, ou o ícone `pessoa` quando o cliente não tem foto.
*   **Notificações** (sino no topo do [`AppLayout`](../src/frontend/agiliza/src/components/AppLayout/AppLayout.tsx)): carrega `GET /api/notificacoes` ao entrar, mostra um ponto quando há notificação não lida e abre um painel com o título e a mensagem de cada uma. Clicar numa não lida chama `PATCH /api/notificacoes/{id}/lida` e a marca como lida na hora. Sem notificações, o painel mostra "Você não tem notificações novas."

*Screenshots funcionais do menu do usuário e das notificações:*

<img width="480" height="310" alt="image" src="https://github.com/user-attachments/assets/96347e17-1d36-449c-8398-83f2ffb90ff4" />
<img width="595" height="450" alt="image" src="https://github.com/user-attachments/assets/4022cfa0-c4cf-4d04-a828-a668f6313fde" />


### Telas do cliente: Home, Perfil e Meus Dados

*   **Home do cliente** (`/` — [`src/frontend/agiliza/src/pages/Home/`](../src/frontend/agiliza/src/pages/Home/)): tela principal do cliente autenticado, contendo vitrine dos estabelecimentos parceiros com cálculo dinâmico de proximidade através de coordenadas de geolocalização do navegador (`navigator.geolocation`).
    *   **Catálogo em cards:** consome `GET /api/estabelecimentos`, renderizando foto principal, endereço formatado e atalhos diretos para agendamento.
    *   **Tratamento de estados:** gerenciamento visual para localização pendente/negada, carregamento com feedback e tratamento para ausência de estabelecimentos cadastrados.
    *   **Ajuda:** o [Fale Conosco](#fale-conosco-suporte) (`/fale-conosco`) fica no menu do usuário (**Ajuda e suporte**) e na opção **Ajuda** do Perfil; a Home não tem mais o botão flutuante.
*   **Perfil do cliente** (`/cliente/perfil` — [`src/frontend/agiliza/src/pages/PerfilCliente/PerfilCliente.tsx`](../src/frontend/agiliza/src/pages/PerfilCliente/PerfilCliente.tsx)): central de informações cadastrais do cliente autenticado (RF-001).
    *   **Identidade:** consome `GET /api/meu-perfil-cliente` para nome, sobrenome e e-mail e lê o avatar do `FotoPerfilContext`. O perfil não exibe saldo agregado, meta, barra de progresso ou histórico; os saldos e resgates por estabelecimento pertencem ao fluxo de fidelidade.
    *   **Navegação:** disponibiliza links de acesso rápido para "Meus dados" (`/cliente/meus-dados`), atalho para histórico de agendamentos (`/cliente/agendamentos`) e a opção **Ajuda**, que abre o [Fale Conosco](#fale-conosco-suporte) (`/fale-conosco`).
    *   **Controle de Acesso:** restrito a contas com perfil `cliente` através de `RotaPorPerfil perfis={['cliente']}`.
*   **Meus dados do cliente** (`/cliente/meus-dados` — [`src/frontend/agiliza/src/pages/MeusDadosCliente/index.tsx`](../src/frontend/agiliza/src/pages/MeusDadosCliente/index.tsx)): interface de atualização cadastral do próprio cliente.
    *   **Formulário reutilizável:** utiliza o componente `FormularioCliente`, carregando os dados vigentes via `GET /api/clientes/{id}` (com o ID resolvido com base na sessão autenticada).
    *   **Campos e Validações:** permite edição de Nome, Sobrenome, E-mail, Telefone (máscara flexível para até 20 caracteres) e atualização de foto (`CampoFoto`). O CPF permanece visível apenas para leitura (imutável após cadastro).
    *   **Envio multipart:** submete dados via `PATCH /api/clientes/{id}` utilizando `FormData`. Caso haja alteração da imagem de perfil, sincroniza o `FotoPerfilContext` na hora.
    *   **Navegação e Feedback:** ao concluir com sucesso, redireciona o cliente de volta para `/cliente/perfil` injetando a notificação de confirmação no `location.state`, descartada automaticamente pelo `AppLayout` após 3 segundos.

*Screenshots funcionais do cliente:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/a4c7991a-9ee3-4174-bec4-8bf268a8841f" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/040172ea-c79d-4b7d-b725-44b3dfb3679e" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/7a9998a1-4f71-45dc-bdf2-d57110461d80" />


### Telas do cliente: Detalhe do estabelecimento e agendamento

*   **Escolha de serviço e profissional no detalhe do estabelecimento:** a página abre sem serviço escolhido. Os serviços vêm de `GET /api/estabelecimentos/{id}/servicos/publicos` e os profissionais de `GET /api/estabelecimentos/{id}/profissionais/publicos` (sem e-mail). Ao escolher um serviço, aparece "Escolha o profissional", só com quem presta o serviço e tem horário de atendimento cadastrado (campo `temHorarios` da lista, sem uma consulta por profissional), em cartões selecionáveis com a foto (ou a inicial) e o nome ([`OpcaoProfissional`](../src/frontend/agiliza/src/pages/Estabelecimento/OpcaoProfissional.tsx)). Nenhum vem marcado; ao trocar de serviço, o profissional continua marcado se também presta o novo serviço. Sem profissional, aparece "Nenhum profissional disponível para este serviço.". O botão **Agendar horário** só habilita com serviço e profissional e abre `/cliente/horarios?estabelecimentoId=…&profissionalId=…&servicoId=…`.
*   **Escolha de horários** (`/cliente/horarios` — [`pages/EscolhaHorarios/index.tsx`](../src/frontend/agiliza/src/pages/EscolhaHorarios/index.tsx)): a grade vai da abertura do estabelecimento até o último início antes do fechamento, de 30 em 30 minutos. Ficam habilitados só os horários que `GET /api/profissionais/{id}/horarios-disponiveis` devolve; os demais aparecem como "indisp.". Num dia sem horários, a grade dá lugar à mensagem "Não há horários disponíveis neste dia.". Se a confirmação for recusada, a tela mostra a mensagem do backend (por exemplo, horário que já passou ou que acabou de ser ocupado), limpa a seleção e recarrega os horários do dia; para `403`, mostra "Só clientes podem fazer agendamentos.".
*   **Componente [`Cartao`](../src/frontend/agiliza/src/components/Cartao/Cartao.tsx):** layout dos cartões verticais (mídia num círculo, nome em até 2 linhas, conteúdo e rodapé opcional), usado nos cartões de serviço e de profissional do gestor e na escolha do profissional. Com `aoSelecionar`, o cartão inteiro vira um botão com `aria-pressed`, destacado em coral quando selecionado; sem ele, é um `article`.

*Screenshots funcionais do agendamento:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/acb1aec9-443b-4c94-b2b0-3e38e0bcc41d" />
<img width="500" alt="image" src="https://github.com/user-attachments/assets/48be6d8e-3752-43cd-8ef6-282de7b54719" />


### Telas do cliente: Meus agendamentos

*   **Meus agendamentos** (`/cliente/agendamentos` — [`src/frontend/agiliza/src/pages/MeusAgendamentos/`](../src/frontend/agiliza/src/pages/MeusAgendamentos/)): aberta pelo item "Agenda" do menu do cliente, conforme o wireframe da Tela 7 (RF-009). A rota fica dentro de `RotaPorPerfil perfis={['cliente']}`: gestor e profissional voltam ao Início com o aviso "Você não tem permissão para acessar essa página.", e quem não está logado vai para `/login`.
    *   **Lista:** os agendamentos do cliente logado vêm de `GET /api/agendamentos/meus` e aparecem em cartões ([`CartaoAgendamento.tsx`](../src/frontend/agiliza/src/pages/MeusAgendamentos/CartaoAgendamento.tsx)) com o nome do estabelecimento, um selo de status (`pendente`, `concluído`, `cancelado` ou `não compareceu`, cada um com cor própria), a data e hora com ícone de relógio (`Hoje, 10:30` ou `05/09, 15:00`), o profissional responsável (`Profissional: Carla Mendes`) e o nome do serviço.
    *   **Abas:** o `SegmentedControl` alterna entre **Próximos** (pendentes com início futuro, do mais próximo ao mais distante) e **Histórico** (concluídos, cancelados, não compareceu e já passados, do mais recente ao mais antigo).
    *   **Cancelamento:** o botão **Cancelar** só aparece em agendamentos pendentes antes do horário de início (`podeCancelar` confere o status e `dataHoraInicio > agora`). Ele abre uma confirmação (`Modal`) com o serviço, o estabelecimento e a data, com os botões **Manter agendamento** e **Cancelar agendamento**. Confirmado, a tela chama `DELETE /api/agendamentos/{id}`, passa o cartão para o Histórico como cancelado, sem recarregar a página, e mostra "Agendamento cancelado com sucesso.". Se a API recusar (agendamento de outro cliente, inexistente, já iniciado, cancelado ou concluído), a mensagem aparece dentro da confirmação.
    *   **Estados:** "Carregando agendamentos…" enquanto a lista carrega; um alerta de erro se a consulta falhar; e uma mensagem própria de lista vazia em cada aba.
*   **Chamadas à API:** centralizadas em [`services/agendamentosService.ts`](../src/frontend/agiliza/src/services/agendamentosService.ts) (`listarMeusAgendamentos`, `cancelarAgendamento`, `marcarNaoCompareceu`, `podeCancelar` e `podeMarcarNaoCompareceu`), que traduzem os erros da API em `AgendamentoError`. A lista é carregada pelo hook [`useMeusAgendamentos`](../src/frontend/agiliza/src/hooks/useMeusAgendamentos.ts). O status usa os mesmos valores numéricos do enum `StatusAgendamento` do backend (`0` pendente, `2` concluído, `3` cancelado, `4` não compareceu).
*   **Itens acrescentados a arquivos compartilhados:** o ícone `relogio` em [`components/Icone/`](../src/frontend/agiliza/src/components/Icone/), a função `formatarDataHora` em [`utils/formatacao.ts`](../src/frontend/agiliza/src/utils/formatacao.ts) e o caminho do item "Agenda" do cliente em [`routes/menuPorPerfil.ts`](../src/frontend/agiliza/src/routes/menuPorPerfil.ts).

### Telas do cliente: Avaliar atendimento

*   **Acesso pela lista:** em **Meus agendamentos**, o cartão de um atendimento **concluído** ganha o botão **Avaliar**, que leva a `/cliente/agendamentos/:id/avaliar`. Se o cliente já avaliou, o botão é trocado pelo selo **Avaliado N** (estrela e nota), que leva à mesma tela em modo de leitura. Enquanto as avaliações carregam, nenhum dos dois aparece, para o botão não piscar antes do selo. A rota fica dentro de `RotaPorPerfil perfis={['cliente']}`, com o mesmo comportamento das outras telas do cliente.
*   **Avaliar atendimento** (`/cliente/agendamentos/:id/avaliar` — [`src/frontend/agiliza/src/pages/AvaliarAtendimento/`](../src/frontend/agiliza/src/pages/AvaliarAtendimento/), issue #164): mostra o resumo do atendimento (estabelecimento, serviço, data e profissional responsável, que vem de `agendamento.profissional`) e o formulário [`FormularioAvaliacao`](../src/frontend/agiliza/src/pages/AvaliarAtendimento/FormularioAvaliacao.tsx).
    *   **Campos:** a nota de 1 a 5 estrelas (obrigatória), um comentário opcional de até 500 caracteres, com contador, e uma foto opcional (botão **+ foto**).
    *   **Validação no envio:** sem nota, o envio é barrado com "Escolha uma nota de 1 a 5.". A foto é conferida no navegador (JPG, PNG ou WebP, até 2 MB) por `validarFoto`, e o erro aparece junto ao campo, sem anexar o arquivo.
    *   **Envio:** `POST /api/avaliacoes/agendamento/{id}` em `multipart/form-data`, com `nota`, `comentario` (só se preenchido) e `foto` (só se escolhida). No sucesso, o cliente volta a **Meus agendamentos**, que exibe "Avaliação enviada. Obrigado!" pelo aviso de navegação no `state` da rota.
    *   **Avaliação repetida:** cada atendimento só pode ser avaliado uma vez. Quem abre a tela de um atendimento já avaliado vê "Este atendimento já foi avaliado", com a nota, o comentário e a foto enviados, e nenhum formulário. Se a API responder 409 no envio (por exemplo, avaliado em outra aba), a tela troca o formulário por esse mesmo aviso.
    *   **Estados:** "Carregando atendimento…" enquanto as listas carregam; alerta de erro se a consulta falhar; "Atendimento não encontrado." para um `id` que não é do cliente; "Só é possível avaliar atendimentos concluídos." para atendimento pendente, cancelado ou em que o cliente não compareceu; e um alerta acima do botão **Enviar avaliação** para os erros do envio, que aparece com "Enviando…" enquanto a chamada está em andamento.
*   **Chamadas à API:** centralizadas em [`services/avaliacoesService.ts`](../src/frontend/agiliza/src/services/avaliacoesService.ts) (`listarMinhasAvaliacoes`, `enviarAvaliacao`, `buscarFotoAvaliacao` e `validarFoto`), que traduzem os erros 400, 403, 404, 409 e 413 e a falha de rede em `AvaliacaoError`. A foto da avaliação é privada e exige o token, por isso é baixada como arquivo e exibida por [`FotoAvaliacao`](../src/frontend/agiliza/src/pages/AvaliarAtendimento/FotoAvaliacao.tsx), e não por `<img src>` direto. A lista de avaliações do cliente vem do hook [`useMinhasAvaliacoes`](../src/frontend/agiliza/src/hooks/useMinhasAvaliacoes.ts).
*   **Componentes reutilizáveis criados:** `SeletorEstrelas` ([`components/SeletorEstrelas/`](../src/frontend/agiliza/src/components/SeletorEstrelas/)), com cinco estrelas em `radiogroup`, destaque ao passar o mouse, troca de nota pelas setas do teclado e o modo `somenteLeitura` para exibir uma nota já dada; e `AnexoFoto` ([`components/AnexoFoto/`](../src/frontend/agiliza/src/components/AnexoFoto/)), com o botão **+ foto**, prévia da imagem escolhida, botão de lixeira (**Remover foto**) e mensagem de erro.
*   **Itens acrescentados a arquivos compartilhados:** a rota de avaliação em [`App.tsx`](../src/frontend/agiliza/src/App.tsx) e, em [`pages/MeusAgendamentos/`](../src/frontend/agiliza/src/pages/MeusAgendamentos/), o botão **Avaliar** e o selo **Avaliado N** no `CartaoAgendamento`, que exibe o profissional e o cita no texto acessível desses dois botões.

*Screenshots funcionais das telas de Meus agendamentos e Avaliar atendimento (dados de teste):*

![Meus agendamentos, aba Próximos](img/meus-agendamentos.png)

![Meus agendamentos, aba Histórico, com os botões Avaliar e o selo Avaliado](img/meus-agendamentos-historico.png)

![Avaliar atendimento, formulário com nota e comentário](img/avaliar-atendimento.png)

![Avaliar atendimento, atendimento já avaliado](img/avaliar-atendimento-ja-avaliado.png)

#### Fluxo de telas do cliente: agendamentos e avaliação

O diagrama mostra o caminho do cliente logado a partir do item "Agenda" do menu, e o que acontece com quem não pode acessar.

```mermaid
flowchart TD
    Menu["Menu do cliente: Agenda"] --> Lista["Meus agendamentos<br/>/cliente/agendamentos"]
    Lista --> Abas{"Aba escolhida"}
    Abas -->|Próximos| Proximos["Pendentes<br/>com início futuro"]
    Abas -->|Histórico| Historico["Concluídos, cancelados,<br/>não compareceu e já passados"]

    Proximos -->|Cancelar| Modal["Confirmação de cancelamento"]
    Modal -->|Manter agendamento| Lista
    Modal -->|Cancelar agendamento| Cancelado["DELETE /api/agendamentos/id<br/>cartão vai para o Histórico<br/>aviso de sucesso"]
    Modal -->|API recusou| ErroModal["Mensagem dentro da confirmação"]
    Cancelado --> Lista

    Historico -->|Concluído sem avaliação: Avaliar| Avaliar["Avaliar atendimento<br/>/cliente/agendamentos/id/avaliar"]
    Historico -->|Concluído avaliado: Avaliado N| Leitura["Avaliar atendimento<br/>modo leitura"]

    Avaliar -->|Enviar avaliação| Enviado["POST /api/avaliacoes/agendamento/id<br/>aviso Avaliação enviada"]
    Avaliar -->|409 já avaliado| Leitura
    Enviado --> Lista
    Avaliar -->|Voltar| Lista
    Leitura -->|Voltar| Lista

    Acesso["Rota protegida"] -.->|Sem login| Login["/login"]
    Acesso -.->|Gestor ou profissional| Inicio["Início com aviso de sem permissão"]
```

**Comparação com os wireframes da Etapa 1** (Telas 7 e 9 de [contexto.md](contexto.md)):

| Wireframe | Previsto | Implementado na web |
| :--- | :--- | :--- |
| Tela 7, Meus Agendamentos | Cartões com horário e status | Igual: cartão com estabelecimento, selo de status, data e hora, serviço |
| Tela 7 | Cancelar por *swipe* | Botão **Cancelar** com confirmação em `Modal`, porque o *swipe* é um gesto de celular |
| Tela 7 | Filtros por data e status | Duas abas, **Próximos** e **Histórico**, que separam os agendamentos por situação e por data |
| Tela 7 | Avaliar serviço | Botão **Avaliar** e selo **Avaliado N** no cartão do atendimento concluído |
| Tela 9, Avaliação | Estrelas, comentário com contador e botão Enviar | Igual: `SeletorEstrelas`, comentário de até 500 caracteres com contador e **Enviar avaliação** |
| Tela 9 | Opção de foto (descrita na tabela de telas) | **+ foto** opcional, com prévia e remoção |
| Tela 9 | Voltar para a lista depois de enviar | Igual: volta a Meus agendamentos com o aviso "Avaliação enviada. Obrigado!" |

### Telas do cliente: Fidelidade

*   **Menu e controle de acesso:** o menu lateral do cliente ([`routes/menuPorPerfil.ts`](../src/frontend/agiliza/src/routes/menuPorPerfil.ts)) ganhou o item **Fidelidade** (ícone `presente`), apontando para `/cliente/fidelidade`. O `NavLink` do [`AppLayout`](../src/frontend/agiliza/src/components/AppLayout/AppLayout.tsx) mantém o item destacado também ao navegar para `/cliente/fidelidade/:estabelecimentoId`. As duas rotas ficam protegidas em [`App.tsx`](../src/frontend/agiliza/src/App.tsx) dentro de `RotaPorPerfil perfis={['cliente']}`.
*   **Estabelecimentos** (`/cliente/fidelidade` — [`pages/FidelidadeCliente/`](../src/frontend/agiliza/src/pages/FidelidadeCliente/)): segue os wireframes das Telas 15 e 16 (seção 1.3), com título **Fidelidade** e subtítulo "Estabelecimentos onde você já foi.".
    *   **Lista por estabelecimento:** consome `GET /api/fidelidade/meus-pontos` e, em paralelo, `GET /api/agendamentos/meus` (com degradação graciosa em caso de falha nos agendamentos) para exibir foto (`FotoEstabelecimento`), nome, último atendimento concluído (`{serviço} · último atendimento em DD/MM/AAAA`), saldo em pontos (inclusive `0 pts`, sem total geral) e a ação **Ver prêmios ›**.
    *   **Programa pausado:** estabelecimentos com `fidelidade: false` exibem o selo **Programa pausado**, continuam mostrando o saldo e exibem **Resgate indisponível**, sem ação de clique no cartão (`aria-disabled="true"`).
    *   **Estado vazio e erro:** sem vínculos, exibe "Nenhum estabelecimento ainda", a orientação de apoio e o botão **Buscar estabelecimentos** (`/buscar`). Em falha de conexão ou API, mostra `Alert` de erro com o botão **Tentar novamente**.
*   **Prêmios e resgate** (`/cliente/fidelidade/:estabelecimentoId` — [`pages/PremiosEstabelecimento/`](../src/frontend/agiliza/src/pages/PremiosEstabelecimento/)): segue os wireframes das Telas 17 a 19 (seção 1.3), com link **‹ Fidelidade**, nome do estabelecimento e faixa de saldo no topo (**Seu saldo**, `{saldo} pts` e "Pontos disponíveis para resgate").
    *   **Prêmios disponíveis:** listados em cartões (`Cartao`) a partir de `GET /api/estabelecimentos/{id}/premios`, com ícone `presente`, nome do serviço, `{desconto}% de desconto` e `{pontosNecessarios} pts`. Prêmios cobertos pelo saldo exibem o botão **Resgatar**; os demais exibem **`Faltam X pts`** desabilitado. Se a fidelidade estiver desligada (ou a API devolver `404`), os prêmios não são exibidos e a tela mostra um `Alert` de aviso informando que o programa está pausado e que o saldo fica guardado.
    *   **Modal "Confirmar resgate":** reaproveita o [`Modal`](../src/frontend/agiliza/src/components/Modal/Modal.tsx) com o prêmio, estabelecimento, **Custo do prêmio**, **Saldo atual**, **Saldo após o resgate**, o aviso "Ao confirmar, enviaremos o comprovante e os dados do prêmio para o seu e-mail." e as ações **Cancelar** e **Confirmar resgate**.
    *   **Comprovante na própria página:** ao confirmar (`POST /api/fidelidade/premios/{id}/resgatar`), o cliente permanece em `/cliente/fidelidade/:estabelecimentoId` e vê o `Alert` de sucesso ("Prêmio resgatado com sucesso! Enviamos o comprovante para o seu e-mail."), o saldo atualizado e o cartão **Comprovante do resgate** com prêmio, estabelecimento, pontos utilizados, data e hora (`formatarDataHoraCompleta`), saldo restante e a instrução **"Apresente este comprovante no balcão"** (sem código de conferência `FID-001`, mantido fora do escopo do card #259). **Voltar aos prêmios** retorna à lista já com o saldo novo.
    *   **Tratamento de erros no resgate:** `409` (saldo insuficiente ou fidelidade desligada) e `404` fecham o modal, exibem a mensagem da API na tela e recarregam os dados; falhas de rede ou erros inesperados exibem mensagem de erro sem descontar nada na tela.
*   **Chamadas à API e itens compartilhados:** serviço centralizado em [`services/fidelidadeService.ts`](../src/frontend/agiliza/src/services/fidelidadeService.ts) (`listarMeusPontos`, `listarPremiosDoEstabelecimento`, `resgatarPremio` e `ResgateError`). O [`FotoEstabelecimento`](../src/frontend/agiliza/src/components/FotoEstabelecimento/FotoEstabelecimento.tsx) recebeu a prop opcional `src` para renderizar diretamente o Data URI devolvido por `/fidelidade/meus-pontos` mantendo o fallback para o ícone `loja`, e [`utils/formatacao.ts`](../src/frontend/agiliza/src/utils/formatacao.ts) ganhou `formatarData` e `formatarDataHoraCompleta`.

### Telas do profissional: Agenda, Bloqueios, Disponibilidade e Perfil

*   **Agenda do profissional** (`/agenda` — [`pages/AgendaProfissional/AgendaProfissional.tsx`](../src/frontend/agiliza/src/pages/AgendaProfissional/AgendaProfissional.tsx)): aberta pelo item "Agenda" do menu do profissional. Mostra o dia escolhido ("Minha agenda · Hoje" ou a data), os sete dias da semana para escolher, as setas de semana anterior e próxima e o botão **Ir para hoje**.
    *   **Grade do dia:** vem de `GET /api/minha-agenda?data=AAAA-MM-DD`. Os horários de atendimento do profissional aparecem em blocos de 30 minutos, marcados como **Livre**, **Bloqueado** (com o motivo) ou agendado (cliente e serviço). Blocos seguidos do mesmo atendimento ou do mesmo bloqueio aparecem juntos.
    *   **Ações:** clicar num bloco abre um `Modal`. Num horário livre, o profissional informa um motivo opcional e confirma o bloqueio (`POST /api/minha-agenda/bloqueios`); num bloqueado, pode remover o bloqueio (`DELETE /api/minha-agenda/bloqueios/{id}`); num agendado, vê o cliente, o serviço, o selo de status (`Pendente`, `Concluído` ou `Não compareceu` — componente compartilhado [`StatusAtendimento`](../src/frontend/agiliza/src/components/StatusAtendimento/)) e as ações disponíveis ([`AcoesAtendimento`](../src/frontend/agiliza/src/components/AcoesAtendimento/)): **Cancelar agendamento** antes do início (`DELETE /api/agendamentos/{id}`) ou **Não compareceu** do início até 23:59 do mesmo dia (`POST /api/agendamentos/{id}/nao-compareceu`, quando pendente ou concluído). Cada ação pede confirmação em `Modal` com cliente, serviço, data e horário; a confirmação de "Não compareceu" avisa sobre a perda de pontos (quando o estabelecimento tem fidelidade) e a exclusão de eventual avaliação. Depois de confirmar, a agenda é recarregada (horário cancelado volta a ficar livre). Erros da API (`403`, `409`, falta de conexão) aparecem na tela sem fechar a agenda. Se o horário acabou de ser ocupado ao bloquear (409), a tela avisa e atualiza a grade.
    *   **Estados:** "Carregando agenda..." enquanto carrega; num dia sem horários de atendimento, um aviso e, quando houver, a lista "Bloqueios do dia"; conta sem vínculo com estabelecimento (404) mostra "Seu perfil profissional ainda não está vinculado a um estabelecimento.". O link **Adicionar ou gerenciar bloqueios** leva a `/bloqueios`.
*   **Bloqueios** (`/bloqueios` — [`pages/Bloqueios/Bloqueios.tsx`](../src/frontend/agiliza/src/pages/Bloqueios/Bloqueios.tsx)): registro de folgas, pausas e imprevistos, aberto pelo item "Bloqueios" do menu do profissional.
    *   **Novo bloqueio:** data, início e fim (ou **Bloquear o dia inteiro**) e motivo opcional. Antes de enviar, a tela confere se o fim é depois do início. O envio usa `POST /api/minha-agenda/bloqueios` e mostra "Bloqueio registrado. Ele também aparece na agenda do dia.".
    *   **Lista:** os bloqueios de `GET /api/minha-agenda/bloqueios`, com data, período (ou "Dia inteiro") e motivo. **Excluir** pede confirmação e chama `DELETE /api/minha-agenda/bloqueios/{id}`.
    *   **Estados:** "Carregando bloqueios..." enquanto carrega; "Nenhum bloqueio registrado." para a lista vazia; "Não foi possível consultar os bloqueios." com o botão **Tentar novamente** se a lista não carregar. Período que coincide com um agendamento ou outro bloqueio (409) mostra "Já existe um agendamento ou bloqueio neste período.".
*   **Minha disponibilidade** (`/horarios`, perfil profissional — [`pages/HorariosProfissional/index.tsx`](../src/frontend/agiliza/src/pages/HorariosProfissional/index.tsx)): o profissional cadastra os horários semanais (dia, início e fim) usados no cálculo dos horários disponíveis, vê a lista em ordem de dia e início e remove os que não valem mais. O formulário e a lista são o componente [`EditorHorarios`](../src/frontend/agiliza/src/components/EditorHorarios/EditorHorarios.tsx), que começa com a abertura e o fechamento do estabelecimento. Remover um horário pede confirmação. A tela mostra o funcionamento do estabelecimento (vindo de `/api/meu-perfil-profissional`) e, antes de enviar, confere as mesmas regras da API ([`utils/horarios.ts`](../src/frontend/agiliza/src/utils/horarios.ts)): fim depois do início, dentro do funcionamento e sem sobreposição com outro horário do mesmo dia. Se a API recusar, mostra a mensagem dela. Usa `/api/minha-agenda/disponibilidades`.
*   **Perfil do profissional** (`/perfil` — [`pages/PerfilProfissional/PerfilProfissional.tsx`](../src/frontend/agiliza/src/pages/PerfilProfissional/PerfilProfissional.tsx)): aberto pelo item "Perfil" do menu do usuário. Mostra a foto (ou as iniciais), o nome, a função, o estabelecimento e a nota média com a quantidade de avaliações, vindos de `GET /api/meu-perfil-profissional` e `GET /api/meu-perfil-profissional/avaliacoes`.
    *   **Foto e nome:** o **ícone de lápis** sobre a foto (**Adicionar foto** ou **Alterar foto**) confere o arquivo com `validarArquivoFoto` (JPG, PNG ou WebP até 2 MB), envia em `PATCH /api/meu-perfil-profissional/foto` e atualiza a foto do menu na hora. Quando já existe foto, o **ícone de lixeira** abre um `Modal` de confirmação e remove a foto (`DELETE /api/meu-perfil-profissional/foto`), voltando a mostrar as iniciais no perfil e no menu. **Editar nome** abre um `Modal` com nome e sobrenome, salvos em `PATCH /api/meu-perfil-profissional`.
    *   **Conta profissional:** **Meus serviços** lista os serviços do estabelecimento com preço e duração, só para consulta, porque a edição é do gestor; **Avaliações recebidas** lista a nota e o comentário de cada avaliação; **Ajuda** abre o [Fale Conosco](#fale-conosco-suporte) (`/fale-conosco`); **Sair** encerra a sessão e volta ao login.
    *   **Estados:** "Carregando perfil..." enquanto carrega; conta sem vínculo (404) mostra o aviso para pedir ao gestor que conclua o cadastro; se as avaliações não carregarem, aparece "Avaliações indisponíveis no momento" e o resto da tela continua funcionando.
*   **Controle de acesso:** as quatro rotas ficam dentro de `RotaProfissional` ([`routes/RotaProfissional.tsx`](../src/frontend/agiliza/src/routes/RotaProfissional.tsx)), que leva os outros perfis para o Início.

*Screenshots funcionais das telas do profissional:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/b519498b-1369-49ac-974e-b0bbbc393dda" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/f18c2946-db2d-4a82-9027-6114a6f3d754" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/458f2760-0dcb-48c5-9d0f-754f7103fe31" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/73c1be46-cd35-4fed-a254-3e94b74f9423" />


### Telas do gestor: Painel e estabelecimento

*   **Painel do gestor** (`/gestor` — [`src/frontend/agiliza/src/pages/Gestor/Painel.tsx`](../src/frontend/agiliza/src/pages/Gestor/Painel.tsx)): é a tela inicial exclusiva do perfil `gestor`; não existe mais uma tela genérica de início para esse perfil. O componente carrega o estabelecimento do gestor em `GET /api/estabelecimentos/meu` e abre com o título **Visão geral**, o nome do estabelecimento e o estado de funcionamento com o horário (aberto, fechado ou horário não informado).
    *   **Resumo da operação:** uma faixa com os agendamentos de hoje, os serviços ativos, os profissionais e a situação da fidelidade, cada um com o link para a tela de gestão correspondente. Um total que não carregou aparece como "—", sem impedir o uso do resto.
    *   **Desempenho:** logo abaixo, os KPIs do período num único cartão dividido, a evolução diária (faturamento ou agendamentos, um eixo por vez), o status dos agendamentos, os serviços mais procurados, os horários de pico em rampa de uma cor, a tabela da equipe e os clientes novos e recorrentes. Os dados completos do estabelecimento (endereço, CNPJ, e-mail) ficam na tela **Dados do estabelecimento**, para o painel não repetir informação.
    *   **Ações de gestão:** os botões **Dados do estabelecimento** e **Fotos do estabelecimento** levam, respectivamente, a `/gestor/editar-estabelecimento` e `/gestor/galeria`. O Painel também oferece cadastro quando o gestor ainda não possui estabelecimento e permite tentar novamente quando a carga principal falha.
    *   **Controle de acesso:** `Home` redireciona o gestor para `/gestor`, enquanto o profissional continua usando a tela genérica `/` com atalhos para Agenda e Bloqueios. As rotas de gestão permanecem protegidas por `RotaPorPerfil perfis={['gestor']}`.
*   **Criar e editar estabelecimento** (`/gestor/criar-estabelecimento` e `/gestor/editar-estabelecimento`): as duas telas usam o componente compartilhado [`FormularioEstabelecimento`](../src/frontend/agiliza/src/components/FormularioEstabelecimento/), com foto principal, nome fantasia, razão social, CNPJ, e-mail, endereço, latitude, longitude, telefone, horários de abertura e fechamento, dias de funcionamento, programa de fidelidade e descrição.
    *   **Campos:** o CNPJ aceita o formato alfanumérico da Receita Federal (12 letras ou números e 2 dígitos verificadores), recebe a máscara `00.000.000/0000-00` enquanto o gestor digita, converte as letras para maiúsculas e usa o teclado de texto. O telefone recebe a máscara `(00) 00000-0000` ou `(00) 0000-0000`. Abertura e fechamento usam o seletor de hora do navegador (`type="time"`), no formato `HH:MM`. O quadro **Programa de fidelidade** explica que os clientes acumulam pontos a cada atendimento concluído e podem trocá-los por prêmios, e pergunta "Deseja participar?" com as opções Sim e Não (Não no cadastro). A descrição é opcional e tem várias linhas.
    *   **Validação no envio:** campos obrigatórios, e-mail, telefone com DDD, coordenadas dentro dos limites, "CNPJ é obrigatório" e "CNPJ inválido" (tamanho, dígito verificador ou todos os caracteres iguais, conferidos com a biblioteca `cpf-cnpj-validator`) e "O fechamento deve ser depois da abertura". As mensagens aparecem embaixo de cada campo, e o foco vai para o primeiro campo com erro. O formulário envia todos os campos, com o CNPJ sem máscara e em maiúsculas e o telefone só com dígitos.
    *   **Erros da API:** no `409`, "Este CNPJ já está cadastrado." aparece no campo CNPJ e "Este e-mail já está cadastrado." no campo E-mail, com o foco no campo; "Você já possui um estabelecimento cadastrado." e as mensagens de dados recusados (`400`) aparecem no alerta acima do formulário; os demais erros mostram "Não foi possível salvar o estabelecimento. Tente novamente.". **Cancelar** volta ao Painel sem gravar.
    *   **Carregamento:** as duas telas consultam `GET /api/estabelecimentos/meu` e exibem "Carregando…". No cadastro, o gestor que já tem estabelecimento vai para o Painel; na edição, o formulário vem preenchido com os dados da API (horários sem os segundos) e a foto atual, inclusive quando a tela é aberta direto pela URL, e o gestor sem estabelecimento vai para o cadastro. Se a consulta falhar, as duas telas mostram "Não foi possível carregar o seu estabelecimento. Tente novamente mais tarde." sem o formulário. Na edição, a foto escolhida é enviada antes dos dados; no cadastro, depois.
*   **Busca e detalhe de estabelecimento** (`/buscar` e `/estabelecimentos/:id`): a busca permite consultar estabelecimentos por texto, categoria, nota e preço, ordenar por relevância, nota, preço ou distância e solicitar a localização do navegador quando a ordenação por distância é escolhida. O detalhe mostra os dados do estabelecimento, serviços, contato, foto principal e galeria.
*   **Autoria da implementação:** as telas e integrações acima foram desenvolvidas por Kelven Rodrigues da Silva (`puckelvensilva`), com evidências nos commits `63a3dfb`, `c6731fa`, `4a1ba39`, `a8cddfe`, `861786f` e `bf219c9`.

*Screenshots funcionais do Painel e do estabelecimento:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/34cfd25e-c676-4d6e-9b38-6d954c0d14c5" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/aeaa6539-4998-4aeb-b551-84686deecf21" />

### Telas do gestor: Agenda da equipe

*   **Agenda da equipe** (`/gestor/agenda` — [`src/frontend/agiliza/src/pages/Gestor/AgendaEquipe.tsx`](../src/frontend/agiliza/src/pages/Gestor/AgendaEquipe.tsx)): tela exclusiva do gestor que lista os profissionais da barbearia em cards com miniagenda. O gestor seleciona a data e acompanha horários livres, agendados e bloqueados; na lista de atendimentos, cada item exibe o selo de status real (`Pendente`, `Concluído` ou `Não compareceu`, via [`StatusAtendimento`](../src/frontend/agiliza/src/components/StatusAtendimento/)) e as ações de **Cancelar agendamento** (antes do início) ou **Não compareceu** (do início até 23:59 do dia, se pendente ou concluído), compartilhadas com `/agenda` via [`AcoesAtendimento`](../src/frontend/agiliza/src/components/AcoesAtendimento/). Após confirmar no `Modal` (com cliente, serviço, data, horário e, em "Não compareceu", avisos de pontos quando há fidelidade e de exclusão da avaliação), a agenda selecionada e as miniagendas são recarregadas. Erros da API (`403`, `409`, falta de conexão) aparecem como mensagem sem fechar a agenda. Profissionais e clientes não têm acesso à rota.
    *   Consulta `GET /api/estabelecimentos/meu`, `GET /api/estabelecimentos/{id}/profissionais` e `GET /api/agenda-gestor/{profissionalId}?data=AAAA-MM-DD`, e aciona `DELETE /api/agendamentos/{id}` e `POST /api/agendamentos/{id}/nao-compareceu`.
    *   O item **Agenda da equipe** aparece no menu do gestor logo abaixo de **Painel**.

*Screenshots funcionais da Agenda da equipe:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/5dbf4328-9f5a-4a12-959a-eb225d57539f" />


### Telas do gestor: Profissionais

*   **Profissionais** (`/gestor/profissionais` — [`src/frontend/agiliza/src/pages/Profissionais/`](../src/frontend/agiliza/src/pages/Profissionais/)): aberta pelo item "Profissionais" do menu do gestor e pelo item "Profissionais" da lista de Gestão do Painel do Gestor. A tela consulta o estabelecimento do gestor logado em `GET /api/estabelecimentos/meu`. Enquanto carrega ou se a consulta falhar, o botão **Cadastrar novo profissional** fica desabilitado. Gestor sem estabelecimento vê o aviso `AvisoSemEstabelecimento` (mensagem e link "Cadastrar estabelecimento", que leva a `/gestor/criar-estabelecimento`).
    *   **Lista:** os profissionais vêm de `GET /api/estabelecimentos/{id}/profissionais`, já em ordem alfabética, e aparecem em cartões verticais do mesmo tamanho ([`CartaoProfissional.tsx`](../src/frontend/agiliza/src/pages/Profissionais/CartaoProfissional.tsx), montado sobre o componente [`Cartao`](../src/frontend/agiliza/src/components/Cartao/Cartao.tsx)), numa grade que vira uma coluna no celular. Cada cartão mostra a foto (ou um ícone padrão) e o nome, sem o sobrenome, centralizados; o e-mail em uma linha, com reticências e o endereço completo ao passar o mouse; e até 3 serviços em chips estáticos, com um chip "+N" que lista os demais ao passar o mouse. CPF e telefone não aparecem, e o cartão não é clicável. Quem não tem horário ativo (`temHorarios` falso) mostra o aviso "Sem horários cadastrados. Enquanto não tiver horário, este profissional não aparece para os clientes.". O rodapé de cada cartão tem o botão **Horários**, na largura toda, que abre a página de horários do profissional, e abaixo dele **Editar**, que abre a edição, e **Excluir**.
    *   **Horários** (`/gestor/profissionais/:id/horarios` — [`pages/Gestor/HorariosDoProfissional.tsx`](../src/frontend/agiliza/src/pages/Gestor/HorariosDoProfissional.tsx)): mostra o nome do profissional, o funcionamento do estabelecimento do gestor e os horários semanais do profissional, com o componente [`EditorHorarios`](../src/frontend/agiliza/src/components/EditorHorarios/EditorHorarios.tsx), o mesmo da tela "Minha disponibilidade". O gestor adiciona e remove horários (a remoção pede confirmação) por `POST /api/profissionais/{id}/disponibilidades` e `DELETE /api/disponibilidades/{id}`, só disponíveis para o gestor dono; o profissional vê as mudanças na tela dele, e vice-versa.
    *   **Exclusão:** **Excluir** abre uma confirmação (`Modal`) com o nome completo do profissional e os botões **Cancelar** e **Excluir**. Confirmada, a tela chama `DELETE /api/estabelecimentos/{id}/profissionais/{profissionalId}`, tira o profissional da lista sem recarregar a página e mostra "Profissional {nome} {sobrenome} excluído com sucesso.". Se o profissional tiver agendamentos pendentes no futuro, a API recusa, e a mensagem aparece dentro da confirmação.
    *   **Estados:** "Carregando profissionais…" enquanto a lista carrega; "Nenhum profissional cadastrado" quando o estabelecimento ainda não tem equipe; um alerta de erro se a consulta falhar.
*   **Novo profissional** (`/gestor/profissionais/novo` — [`src/frontend/agiliza/src/pages/NovoProfissional/`](../src/frontend/agiliza/src/pages/NovoProfissional/)): formulário de cadastro de profissional (issue #172). Não há seletor de estabelecimento, porque cada gestor tem um único estabelecimento.
    *   **Campos:** Foto (opcional, no topo do formulário), Nome, Sobrenome, E-mail, CPF (máscara `000.000.000-00`), Telefone (máscara `(00) 00000-0000`), Senha de acesso (mínimo de 6 caracteres, com botão de mostrar/ocultar) e Serviços. Os serviços vêm de `GET /api/estabelecimentos/{id}/servicos` e são escolhidos em chips de seleção múltipla.
    *   **Horários de atendimento (opcional):** antes dos botões, o componente [`EditorHorarios`](../src/frontend/agiliza/src/components/EditorHorarios/EditorHorarios.tsx) (o mesmo das telas de horários) mostra o funcionamento do estabelecimento e deixa adicionar quantos horários quiser (dia, início e fim), com as mesmas regras da API. A lista fica só na tela até o envio, e remover não pede confirmação. A seção entra pela prop opcional `secaoExtra` do `FormularioProfissional`, que a edição não usa. Dá para cadastrar sem horários; o texto da seção lembra que, sem horário, o profissional não aparece para os clientes.
    *   **Validação no envio:** as mesmas regras do cadastro público ([`utils/validacao.ts`](../src/frontend/agiliza/src/utils/validacao.ts)): campos obrigatórios, e-mail válido, CPF com dígitos verificadores, telefone com DDD e senha com 6 caracteres. Também exige ao menos um serviço. As mensagens aparecem junto a cada campo, e nada é enviado enquanto houver erro. Como o formulário é longo, a tela rola até o primeiro campo com erro (ou até o alerta da API) e põe o foco nele; o mesmo vale na edição.
    *   **Envio:** `POST /api/estabelecimentos/{id}/profissionais` com CPF e telefone só com dígitos. Se o gestor escolheu uma foto, ela é enviada logo depois, em `PATCH /api/estabelecimentos/{id}/profissionais/{profissionalId}/foto`. No sucesso, o gestor vai para o Início, que exibe "Profissional {nome} cadastrado com sucesso."; se só a foto falhar, a mensagem avisa que o cadastro foi feito, mas a foto não foi salva e pode ser enviada pela edição. Depois da foto, cada horário da seção é enviado, um de cada vez, em `POST /api/profissionais/{profissionalId}/disponibilidades`; se algum falhar, o profissional continua cadastrado e a mensagem diz quantos horários não foram salvos e que podem ser cadastrados pelo botão **Horários** da lista (com a foto, a mensagem junta os dois avisos). E-mail ou CPF já usados aparecem no próprio campo; os demais erros (403, 400, rede) aparecem num alerta acima do formulário.
    *   **Cancelar:** volta para `/gestor/profissionais` sem gravar nada.
    *   **Estados:** estabelecimento sem serviços mostra "Nenhum serviço cadastrado no estabelecimento." e desabilita o botão **Cadastrar profissional**. Gestor sem estabelecimento vê o mesmo aviso da tela de Profissionais no lugar do formulário.
*   **Editar profissional** (`/gestor/profissionais/:id/editar` — [`src/frontend/agiliza/src/pages/EditarProfissional/`](../src/frontend/agiliza/src/pages/EditarProfissional/)): carrega o profissional em `GET /api/estabelecimentos/{id}/profissionais/{profissionalId}` e mostra o mesmo formulário do cadastro, preenchido, com a foto atual (ou um ícone padrão) e o botão **Trocar foto**. O CPF aparece só para leitura e não há campo de senha nem de estabelecimento.
    *   **Envio:** **Salvar alterações** chama `PATCH /api/estabelecimentos/{id}/profissionais/{profissionalId}` com nome, sobrenome, e-mail, telefone (só dígitos) e serviços. Se o gestor trocou a foto, ela é enviada logo depois dos dados. No sucesso, o gestor volta à lista, que exibe "Profissional {nome} {sobrenome} atualizado com sucesso."; se só a foto falhar, a mensagem avisa que os dados foram salvos e a foto não. E-mail já usado aparece no próprio campo; os demais erros aparecem num alerta acima do formulário. **Cancelar** volta à lista sem gravar.
    *   **Estados:** profissional inexistente ou de outro estabelecimento mostra "Profissional não encontrado."; gestor sem estabelecimento vê o aviso `AvisoSemEstabelecimento`.
*   **Controle de acesso:** as três rotas ficam dentro de `RotaPorPerfil perfis={['gestor']}` ([`routes/RotaPorPerfil.tsx`](../src/frontend/agiliza/src/routes/RotaPorPerfil.tsx)). Cliente e profissional voltam ao Início com o aviso "Você não tem permissão para acessar essa página."; sem login, vão para `/login`. Os avisos de navegação (sucesso ou erro) são enviados no `state` da rota (`aviso: { tipo, mensagem }`) e exibidos pelo `AppLayout` até a próxima navegação.
*   **Componentes reutilizáveis criados:** `SelecaoChips` ([`components/SelecaoChips/`](../src/frontend/agiliza/src/components/SelecaoChips/)), um campo de seleção múltipla com rótulo, chips (`Chip`), mensagem para lista vazia e erro; `AvisoSemEstabelecimento` ([`components/AvisoSemEstabelecimento/`](../src/frontend/agiliza/src/components/AvisoSemEstabelecimento/)); `FormularioProfissional` ([`components/FormularioProfissional/`](../src/frontend/agiliza/src/components/FormularioProfissional/)), o formulário usado pelo cadastro e pela edição; `CampoFoto` ([`components/CampoFoto/`](../src/frontend/agiliza/src/components/CampoFoto/)), com prévia circular, botões de ícone redondos (lápis para escolher ou trocar a imagem, com `aria-label` e dica ao passar o mouse), a legenda "Foto (opcional)" quando não há imagem e mensagem de erro, validando o arquivo no navegador com `validarArquivoFoto` (JPG, PNG ou WebP até 2 MB, a mesma função usada em "Meu perfil", com as mesmas mensagens da API: "A foto deve ser um arquivo JPG, PNG ou WebP válido." e "A foto deve ter no máximo 2 MB."). Depois de escolher um arquivo, um segundo botão desfaz a escolha: lixeira vermelha (**Remover foto**) quando não há foto salva e seta de desfazer (**Manter foto atual**) quando há, porque nada é apagado no servidor. Os ícones `lapis`, `lixeira` e `desfazer` foram adicionados ao componente `Icone`. O comportamento é o mesmo em todos os formulários que usam o componente. A foto escolhida só é enviada ao enviar o formulário, e **Cancelar** a descarta. O `FormularioProfissional` tem o modo `cadastro` (com senha e CPF editável) ou `edicao` (sem senha e com o CPF só para leitura); o estilo de campo só leitura no `TextField`; as variantes `outline` (contorno e texto `--color-navy`), `danger` (fundo `--color-danger`) e `dangerOutline` (texto `--color-danger` com borda neutra) do `ActionButton`, usadas em **Editar**, na confirmação da exclusão e em **Excluir**; e a variação `estatico` do `Chip` ([`components/Chip/`](../src/frontend/agiliza/src/components/Chip/)), que desenha um `<span>` só para leitura, com fundo `--color-coral-light` e texto `--color-navy`, para etiquetas que não são clicáveis.
*   **Chamadas à API:** centralizadas em [`services/profissionaisService.ts`](../src/frontend/agiliza/src/services/profissionaisService.ts) (`listarServicos`, `listarProfissionais`, `buscarProfissional`, `cadastrarProfissional`, `atualizarProfissional`, `enviarFotoProfissional` e `excluirProfissional`), que traduzem os erros da API em `ProfissionalError`. O estabelecimento do gestor vem do hook [`useEstabelecimentoDoGestor`](../src/frontend/agiliza/src/hooks/useEstabelecimentoDoGestor.ts), que usa `carregarMeuEstabelecimento` de `services/gestorService.ts`. A lista é carregada pelo hook [`useProfissionaisDoEstabelecimento`](../src/frontend/agiliza/src/hooks/useProfissionaisDoEstabelecimento.ts).

*Screenshots funcionais de Profissionais:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/f1995153-5be0-4a93-bacb-939bd51710ef" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/52af1473-7ef4-4732-951b-26b8ff84f563" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/3b5fefc5-d354-4991-98c9-e40b11c3b3e7" />

### Telas do gestor: Serviços

*   **Serviços** (`/gestor/servicos` — [`src/frontend/agiliza/src/pages/Servicos/`](../src/frontend/agiliza/src/pages/Servicos/)): home do catálogo, aberta pelo item "Serviços" do menu do gestor (rota em [`routes/menuPorPerfil.ts`](../src/frontend/agiliza/src/routes/menuPorPerfil.ts)). Como o projeto permite apenas um estabelecimento por gestor, a tela usa o hook [`useEstabelecimentoDoGestor`](../src/frontend/agiliza/src/hooks/useEstabelecimentoDoGestor.ts) — mesmo padrão de Profissionais — e **não exibe seletor de estabelecimento**. Gestor sem estabelecimento vê `AvisoSemEstabelecimento`; se a consulta falhar, aparece um alerta de erro e o botão **Cadastrar novo serviço** fica desabilitado.
    *   **Lista:** os serviços vêm de `GET /api/estabelecimentos/{id}/servicos` e aparecem em cartões ([`CartaoServico.tsx`](../src/frontend/agiliza/src/pages/Servicos/CartaoServico.tsx), montado sobre o componente `Cartao`) com ícone de tesoura, nome, preço formatado por `formatarPreco` e duração (ex.: "R$ 45,00 • 35 minutos"). Estados: "Carregando serviços…", "Nenhum serviço cadastrado" e alerta de erro. O hook [`useServicosDoEstabelecimento`](../src/frontend/agiliza/src/hooks/useServicosDoEstabelecimento.ts) guarda a lista por estabelecimento e remove o item localmente após a exclusão, sem recarregar a página.
    *   **Exclusão:** **Excluir** abre uma confirmação (`Modal`) que avisa que serviços com agendamentos vinculados não podem ser excluídos. Se o serviço tiver prêmios de fidelidade (campo `quantidadePremios` da lista), a confirmação também avisa quantos serão excluídos junto: "Este serviço tem **1 prêmio de fidelidade**, que será excluído junto." ou "Este serviço tem **N prêmios de fidelidade**, que serão excluídos junto.". Sem prêmios, esse aviso não aparece. Confirmada, a tela chama `DELETE /api/estabelecimentos/{id}/servicos/{servicoId}`; se existir qualquer agendamento vinculado, a API responde 409 e a mensagem aparece dentro da confirmação. No sucesso, o serviço sai da lista e aparece "Serviço {nome} excluído com sucesso.".
*   **Novo serviço** (`/gestor/servicos/novo` — [`src/frontend/agiliza/src/pages/NovoServico/`](../src/frontend/agiliza/src/pages/NovoServico/)): formulário de cadastro de serviço no catálogo.
    *   **Campos:** Nome, Preço em reais (máscara `mascararMoeda`, enviado em centavos), Duração em minutos (`mascararInteiro`), Descrição e Pontos de fidelidade. Os campos e a validação ficam no componente compartilhado [`FormularioServico`](../src/frontend/agiliza/src/components/FormularioServico/), usado também pela edição.
    *   **Validação no envio:** nome e descrição obrigatórios; preço e duração maiores que zero; nada é enviado enquanto houver erro, e as mensagens aparecem junto a cada campo.
    *   **Envio:** `POST /api/estabelecimentos/{id}/servicos`. No sucesso, o gestor volta à home, que exibe "Serviço {nome} cadastrado com sucesso." via aviso de navegação no `state` da rota. Erros de permissão (403), dados recusados (400) e falha de conexão aparecem num alerta acima do formulário, traduzidos pela `ServicoError`. **Cancelar** volta à home sem gravar nada.
*   **Editar serviço** (`/gestor/servicos/:id/editar` — [`src/frontend/agiliza/src/pages/EditarServico/`](../src/frontend/agiliza/src/pages/EditarServico/)): carrega o serviço em `GET /api/estabelecimentos/{id}/servicos/{servicoId}` e mostra o mesmo formulário do cadastro, preenchido.
    *   **Envio:** **Salvar alterações** chama `PATCH /api/estabelecimentos/{id}/servicos/{servicoId}`. No sucesso, o gestor volta à home com "Serviço {nome} atualizado com sucesso.". Serviço inexistente mostra "Serviço não encontrado."; **Cancelar** volta à lista sem gravar.
*   **Controle de acesso:** as três rotas ficam dentro de `RotaPorPerfil perfis={['gestor']}` ([`routes/RotaPorPerfil.tsx`](../src/frontend/agiliza/src/routes/RotaPorPerfil.tsx)), com os mesmos comportamentos descritos em Profissionais (cliente/profissional são redirecionados com aviso; sem login, vão para `/login`).
*   **Chamadas à API:** centralizadas em [`services/servicosService.ts`](../src/frontend/agiliza/src/services/servicosService.ts) (`listarServicos`, `buscarServico`, `cadastrarServico`, `atualizarServico` e `excluirServico`), que traduzem os erros da API em `ServicoError` — inclusive o 409 de serviço com agendamentos vinculados.

*Screenshots funcionais das telas de Serviços:*

![Home de Serviços](img/servicos-home.png)

![Cadastro de Serviço](img/servicos-cadastro.png)

![Listagem de Serviços](img/servicos-listagem.png)

![Exclusão de Serviço](img/servicos-exclusao.png)

### Telas do gestor: Fidelidade

*   **Fidelidade** (`/gestor/fidelidade` — [`pages/Gestor/Fidelidade.tsx`](../src/frontend/agiliza/src/pages/Gestor/Fidelidade.tsx)): painel dos prêmios de fidelidade, aberto pelo item "Fidelidade" do menu do gestor (ícone `presente`, logo abaixo de Serviços). Segue os wireframes da [seção 1.3](#13-wireframes-do-fluxo-de-fidelidade) e a issue #285. A tela usa `useEstabelecimentoDoGestor` (`GET /api/estabelecimentos/meu`) para saber se a fidelidade está ligada e `useServicosDoEstabelecimento` (`GET /api/estabelecimentos/{id}/servicos`) para a lista de serviços do modal. Gestor sem estabelecimento vê `AvisoSemEstabelecimento`.
    *   **Painel:** título "Fidelidade", subtítulo "Gerencie os prêmios que os clientes resgatam com os pontos do estabelecimento.", botão **Novo prêmio**, o estado do programa ("Programa ativo" em verde ou "Programa desligado" em vermelho) e a contagem ("Nenhum prêmio", "1 prêmio cadastrado", "N prêmios cadastrados"). Os prêmios vêm de `GET /api/estabelecimentos/meu/premios`, na ordem da API, em cartões (`Cartao`) com o ícone de presente, o serviço, "X% de desconto", "N pts para resgate" e os botões **Editar** e **Excluir**.
    *   **Fidelidade desligada:** aviso amarelo "**Fidelidade desligada.** Ative o programa nos dados do estabelecimento para disponibilizar os prêmios aos clientes." com o link **Editar dados do estabelecimento** (`/gestor/editar-estabelecimento`). Os cartões ganham o selo "Pausado para clientes", e a lista e o modal continuam funcionando, para o gestor deixar tudo pronto antes de ligar o programa.
    *   **Sem serviços:** **Novo prêmio** fica desabilitado, o aviso "**Nenhum serviço cadastrado.** Cadastre um serviço antes de criar um prêmio." aparece no topo e o estado vazio explica que "O prêmio é sempre vinculado a um serviço do estabelecimento.", com o atalho **Ir para Serviços** (`/gestor/servicos`). Com serviços e sem prêmios, o estado vazio aparece com **Novo prêmio** disponível.
    *   **Criar e editar:** **Novo prêmio** e **Editar** abrem o mesmo modal, o componente [`ModalPremio`](../src/frontend/agiliza/src/components/ModalPremio/), com **Serviço** (lista dos serviços), **Desconto (%)** e **Pontos necessários** e a dica "Pontos descontados do saldo do cliente no resgate.". Os campos numéricos aceitam só dígitos (`mascararInteiro`), e a validação usa as mesmas regras da API antes do envio: serviço obrigatório, desconto inteiro de 1 a 100 e pontos inteiros maiores que 0, com a mensagem embaixo de cada campo. O botão é **Salvar prêmio** no cadastro (`POST /api/estabelecimentos/meu/premios`) e **Salvar alterações** na edição (`PATCH /api/estabelecimentos/meu/premios/{id}`). O `409` mostra "Já existe um prêmio com este desconto para este serviço." embaixo do desconto, sem fechar o modal. No sucesso, o modal fecha, a lista é recarregada e aparece "Prêmio criado com sucesso." ou "Prêmio atualizado com sucesso.".
    *   **Exclusão:** **Excluir** abre o `Modal` "Excluir prêmio?" com o prêmio, o custo em pontos, o aviso "Resgates já feitos não são afetados: o comprovante continua valendo." e as ações **Cancelar** e **Excluir** (`DELETE /api/estabelecimentos/meu/premios/{id}`). No sucesso, o prêmio sai da lista e aparece "Prêmio {serviço} · {desconto}% de desconto excluído com sucesso."; se a API falhar, o erro aparece dentro da confirmação.
*   **Chamadas à API:** centralizadas em [`services/premiosService.ts`](../src/frontend/agiliza/src/services/premiosService.ts) (`listarPremios`, `criarPremio`, `atualizarPremio` e `excluirPremio`), no mesmo formato do serviço do app (#284). O `409` vira `PremioRepetidoError`.
*   **Itens acrescentados a arquivos compartilhados:** a variante `warning` do [`Alert`](../src/frontend/agiliza/src/components/Alert/) (fundo amarelo, usada nos dois avisos) e as cores `--color-warning-bg` e `--color-warning-text` em `styles/global.css`.

### Foto principal do estabelecimento

*   **Criar estabelecimento** (`/gestor/criar-estabelecimento` — [`pages/Gestor/CriarEstabelecimento.tsx`](../src/frontend/agiliza/src/pages/Gestor/CriarEstabelecimento.tsx)) e **Editar estabelecimento** (`/gestor/editar-estabelecimento` — [`pages/Gestor/EditarEstabelecimento.tsx`](../src/frontend/agiliza/src/pages/Gestor/EditarEstabelecimento.tsx)): o formulário tem no topo o `CampoFoto` da foto principal, com o botão de lápis **Escolher foto principal (opcional)** (que vira **Trocar foto principal**), a legenda "Foto principal (opcional)", o ícone `loja` quando não há foto e a dica "Aparece nos cards e no topo da página do estabelecimento.", ligada ao botão por `aria-describedby`. Na edição, a foto atual vem de `GET /api/estabelecimentos/{id}/foto` e **Manter foto atual** desfaz uma nova escolha. A foto principal não pode ser removida, só trocada.
*   **Envio:** a foto vai à parte, em `PATCH /api/estabelecimentos/{id}/foto` (`multipart/form-data`). Na **edição**, a foto é enviada antes dos dados: se a API recusar a foto, os dados não são enviados, a mensagem aparece no campo e a prévia volta à foto salva. Na **criação**, a foto é enviada logo depois de o estabelecimento ser criado. Se ela for recusada (o caso de um arquivo renomeado, que só a API detecta), o gestor volta ao Painel com o aviso "Estabelecimento cadastrado, mas a foto não foi salva. Envie a foto pela edição do estabelecimento.", como no cadastro de profissional.
*   **Chamadas à API:** em [`services/estabelecimentoService.ts`](../src/frontend/agiliza/src/services/estabelecimentoService.ts): `enviarFotoEstabelecimento` (traduz os erros 400, 403 e 413 em `FotoEstabelecimentoError`), `enviarFotoDoNovoEstabelecimento` (usada pelas duas telas na criação) e `urlFotoEstabelecimento`, que monta a URL da imagem com a versão `?v=<timestamp de fotoAtualizadaEm>` para não mostrar uma foto antiga guardada em cache.
*   **Itens acrescentados a componentes compartilhados:** as props opcionais `dica`, `legenda` (padrão "Foto (opcional)") e `icone` (padrão `pessoa`) do `CampoFoto`, e o ícone `loja` no `Icone`. Os outros formulários que usam o `CampoFoto` não mudam.
*   **Exibição:** o componente [`FotoEstabelecimento`](../src/frontend/agiliza/src/components/FotoEstabelecimento/FotoEstabelecimento.tsx) mostra a foto principal pela URL de `urlFotoEstabelecimento` ou, sem foto, o ícone `loja` sobre fundo neutro (o mesmo visual do `CampoFoto`). Se a imagem falhar ao carregar, ele também volta ao ícone. Cada tela define o tamanho pela `className`: os cards da **Home do cliente** (100×80), da **Busca** (52×52, no lugar das antigas iniciais) e de **Meus agendamentos** (70×64), todos com `loading="lazy"` e `alt=""` porque o nome está ao lado, e a **capa** da página de detalhe (`/estabelecimentos/:id`), logo depois do cabeçalho (nome, selo de fidelidade e descrição), com a largura do conteúdo, 220px de altura (160px no celular) e `alt="Foto de {nome}"`.

### Galeria do estabelecimento

*   **Página "Fotos do estabelecimento"** (`/gestor/galeria` — [`pages/Gestor/Galeria.tsx`](../src/frontend/agiliza/src/pages/Gestor/Galeria.tsx)): o gestor abre pelo botão **Fotos do estabelecimento** no card do Painel, ao lado de "Dados do estabelecimento". A página explica que as fotos aparecem na página do estabelecimento, mostra o contador "N de 10 fotos" e o botão **Adicionar fotos**, que abre a escolha de várias fotos de uma vez. As fotos são gravadas na hora, sem botão de salvar. Com 10 fotos, o botão fica desabilitado e a página avisa que é preciso remover uma para adicionar outra. Sem estabelecimento, aparece o `AvisoSemEstabelecimento` (que ganhou a prop opcional `acao`, aqui "adicionar fotos").
*   **Checagens antes de enviar:** `validarEnvioGaleria` confere se o envio cabe nas vagas restantes ("A galeria aceita no máximo 10 fotos. Você pode adicionar mais N.") e se cada arquivo é JPG, PNG ou WebP de até 2 MB (`validarArquivoFoto`), com o nome do arquivo na mensagem quando são vários. Com qualquer erro, nada é enviado. A API repete as checagens, e as mensagens dela aparecem na página (por exemplo, para um arquivo renomeado).
*   **Remoção:** cada miniatura tem um botão de lixeira ("Remover foto N") que abre o `Modal` de confirmação. A remoção é gravada na hora.
*   **Componente [`GaleriaFotos`](../src/frontend/agiliza/src/components/GaleriaFotos/GaleriaFotos.tsx):** grade de miniaturas (`loading="lazy"`) na ordem de envio, com o botão de remover opcional (`aoRemover`), usado na página do gestor, e a prop opcional `aoAbrir`, usada no detalhe, que transforma cada miniatura num botão "Ampliar foto N de M".
*   **Chamadas à API:** em [`services/galeriaService.ts`](../src/frontend/agiliza/src/services/galeriaService.ts): `listarFotosGaleria`, `enviarFotosGaleria` (campo `fotos` repetido no `multipart/form-data`), `removerFotoGaleria` e `urlFotoGaleria`. Os erros 400, 403, 404 e 413 viram `GaleriaError` com a mensagem para a tela.
*   **Galeria no detalhe do estabelecimento** (`/estabelecimentos/:id` — [`pages/Estabelecimento/index.tsx`](../src/frontend/agiliza/src/pages/Estabelecimento/index.tsx)): abaixo do cartão de informações, a seção **"Fotos"** mostra as miniaturas na ordem de envio. Sem fotos, ou se a lista não puder ser carregada, a seção não aparece e o resto da página continua normal.
*   **Foto ampliada:** clicar numa miniatura abre o componente [`GaleriaAmpliada`](../src/frontend/agiliza/src/components/GaleriaAmpliada/GaleriaAmpliada.tsx), que usa a biblioteca [`yet-another-react-lightbox`](https://yet-another-react-lightbox.com/) (MIT) com o plugin `Counter`. O modal mostra a posição ("3 de 7"), troca de foto pelas setas na tela ou pelas teclas ← e →, dá a volta nas pontas (da última foto vai para a primeira, e vice-versa) e fecha pelo botão "Fechar", pela tecla Esc ou com um clique fora da foto (`closeOnBackdropClick`). A biblioteca também cuida do foco, trava a rolagem da página e permite arrastar no celular. Os rótulos estão em português. A foto principal (capa) não abre o modal.

*Screenshots funcionais da galeria:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/c38df9f4-8272-4fc5-84de-cfe70f0e32e7" />

<img width="500" alt="image" src="https://github.com/user-attachments/assets/fe9e92f4-8843-4138-9678-4ea2dfbc3bdc" />


### Telas do gestor: Perfil e Meus Dados

*   **Perfil do gestor** (`/gestor/perfil` — [`src/frontend/agiliza/src/pages/Gestor/PerfilGestor.tsx`](../src/frontend/agiliza/src/pages/Gestor/PerfilGestor.tsx)): central de conta do usuário com perfil Gestor. 
    *   **Estrutura visual:** consome `GET /api/gestores/perfil` para carregar nome completo, e-mail e distintivo "Gestor Agiliza", reaproveitando a foto de perfil do contexto global.
    *   **Navegação contextual:** sem o bloco de pontuação de fidelidade (exclusivo de clientes), provê links para edição de dados pessoais (`/gestor/meus-dados`), atalho **Meu estabelecimento** para o painel de gestão (`/gestor`), a opção **Ajuda**, que abre o [Fale Conosco](#fale-conosco-suporte) (`/fale-conosco`), e opções institucionais.
*   **Meus Dados do gestor** (`/gestor/meus-dados` — [`src/frontend/agiliza/src/pages/Gestor/MeusDadosGestor.tsx`](../src/frontend/agiliza/src/pages/Gestor/MeusDadosGestor.tsx)): formulário de manutenção dos dados cadastrais do próprio gestor com verificação de titularidade no backend (403 Forbidden para terceiros).
    *   **Formulário e Upload:** reaproveita a estrutura do `FormularioCliente` com validação de campos obrigatórios, máscaras para CPF e telefone (suportando até 20 caracteres), além do componente de prévia e upload de foto (`multipart/form-data`) via `PATCH /api/gestores/:id`.
    *   **Feedback temporizado:** ao salvar com êxito, redireciona o usuário para `/gestor/perfil` com notificação de confirmação via `location.state`, gerenciada pelo `AppLayout` com descarte automático após 3 segundos.

*Screenshots funcionais do perfil do gestor:*

<img width="500" alt="image" src="https://github.com/user-attachments/assets/efc20e87-878e-495a-9955-37449dbaf310" />


### Fale Conosco (suporte)

*   **Fale Conosco** (`/fale-conosco` — [`src/frontend/agiliza/src/pages/FaleConosco/`](../src/frontend/agiliza/src/pages/FaleConosco/)): tela de suporte da issue #333, aberta pela opção **Ajuda** do Perfil do cliente, do gestor e do profissional e pelo item **Ajuda e suporte** do menu do usuário. Segue a identidade visual do projeto: título navy, texto de apoio e dois cartões com o componente reutilizável `Cartao`, lado a lado no computador e um embaixo do outro no celular.
    *   **E-mail:** mostra `agiliza.puc@gmail.com`, e o botão **Enviar e-mail** é um link `mailto:` que abre o app de e-mail do usuário com o assunto "Fale Conosco - Agiliza" já preenchido.
    *   **WhatsApp:** mostra (31) 99379-0633, e o botão **Conversar no WhatsApp** abre `https://wa.me/5531993790633` em uma nova aba (`target="_blank"` com `rel="noopener noreferrer"`), com a mensagem "Olá, equipe Agiliza! Gostaria de falar com o suporte." já escrita.
    *   **Voltar:** o link **Voltar ao perfil** leva ao Perfil de quem está logado (`/cliente/perfil`, `/gestor/perfil` ou `/perfil`). O caminho do Perfil de cada tipo de conta ficou em [`routes/caminhoPerfil.ts`](../src/frontend/agiliza/src/routes/caminhoPerfil.ts), que o menu do usuário também usa.
    *   **Sem formulário:** o e-mail é escrito no app do próprio usuário, então não há rota nova no backend nem campos para validar.
    *   **Controle de acesso:** a rota fica dentro de `RotaProtegida`, fora de `RotaPorPerfil`. Os três perfis abrem a mesma página, e quem não está logado vai para o login.
    *   **Onde trocar os contatos:** o e-mail, o número e os textos ficam só em [`pages/FaleConosco/contato.ts`](../src/frontend/agiliza/src/pages/FaleConosco/contato.ts). O app tem a mesma lista em `src/mobile/agiliza/src/utils/contatoSuporte.ts`, e as duas precisam ficar iguais.

### Ícones

*   **Biblioteca:** o componente [`Icone`](../src/frontend/agiliza/src/components/Icone/Icone.tsx) usa os desenhos da biblioteca [`lucide-react`](https://lucide.dev/) (ISC), no lugar dos SVGs desenhados à mão. As telas continuam chamando `<Icone nome="..." />` com os mesmos nomes em português, e o componente traduz cada nome para o ícone do Lucide (`lapis` → `Pencil`, `agenda` → `Calendar`, `loja` → `Store` etc.). Os ícones mantêm o tamanho padrão de 20px (prop `tamanho`), traço 2, a cor do texto (`currentColor`) e `aria-hidden`, porque o texto ou o `aria-label` ao lado já descreve a ação.
*   **Ícone preenchido:** a prop opcional `preenchido` pinta o interior do ícone com a cor do texto. É usada na estrela da nota do profissional.
*   **Ícones novos:** `seta-esquerda` (`ChevronLeft`) e `voltar` (`ArrowLeft`). Os caracteres de texto que faziam papel de ícone foram trocados pelo `Icone`: a estrela da nota e das avaliações e as setas dos itens de "Meu perfil" do profissional, as setas de semana anterior e próxima da agenda do profissional e a seta de "Voltar para a busca" no detalhe do estabelecimento.
*   **Ícones da landing:** `email` (`Mail`), `presente` (`Gift`), `equipe` (`Users`), `grafico` (`ChartColumn`), `confirmar` (`Check`), `raio` (`Zap`), `coracao` (`Heart`), `escudo` (`ShieldCheck`), `seta-avancar` (`ArrowRight`) e `erro` (`CircleX`).
*   **Ícone do Fale Conosco:** `whatsapp` (`MessageCircle`), já que o Lucide não tem a marca do WhatsApp. O cartão de e-mail usa o `email` (`Mail`), que já existia.
*   **Como acrescentar um ícone:** escolha o desenho em [lucide.dev/icons](https://lucide.dev/icons), importe o componente em `Icone.tsx` e dê a ele um nome em português no objeto `ICONES`.

### Novidades: painel com gráficos, avaliações públicas, favoritos e notificações

*   **Painel do gestor com desempenho** (`pages/Gestor/PainelDesempenho.tsx`): seletor de período (7, 30 e 90 dias), KPIs de faturamento, atendimentos, ticket médio e nota com a variação em relação ao período anterior, gráfico de evolução diária, ranking de serviços, ranking da equipe, rosca de status e mapa de calor de dia × hora. Os gráficos ficam em `components/Graficos/` (sobre o `recharts`) e usam as cores do tema. Os dados vêm de `GET /api/estabelecimentos/meu/estatisticas`.
*   **Desempenho do profissional** (`pages/PerfilProfissional/DesempenhoProfissional.tsx`): atendimentos, faturamento, nota e ocupação do profissional, de `GET /api/minha-agenda/estatisticas`. A Home do gestor e do profissional mostra o resumo do dia (`HojeProfissional`).
*   **Avaliações públicas:** o detalhe do estabelecimento ganhou a seção de avaliações (`components/Avaliacoes`) com média, barras por nota e lista paginada com "Ver mais". O gestor lê e responde em `/gestor/avaliacoes` (`AvaliacoesGestor`), e a resposta aparece para todos.
*   **Favoritos e "Agende de novo":** o `BotaoFavorito` (coração animado) aparece nos cards e no detalhe; o estado fica no `FavoritosProvider`, com atualização otimista. A Home do cliente mostra `DestaquesCliente`, com os favoritos e os últimos serviços para agendar de novo em um toque.
*   **Busca com filtros:** chips de categoria (vindas da API), "Nota 4+" e "Aberto agora", somados à busca por nome e à ordenação. O formulário do estabelecimento ganhou o campo de categoria.
*   **Central de notificações:** o sino da barra superior mostra o número de não lidas (atualizado a cada minuto), agrupa as notificações em "Hoje" e "Anteriores", com ícone por tipo e hora relativa ("há 5 min"), e tem "Marcar todas como lidas".

## 2.2. Rotas e Estado de Autenticação

O `AuthProvider` mantém o usuário autenticado a partir do JWT salvo em `localStorage`. `RotaProtegida` envia usuários sem sessão para `/login`, com uma exceção: em `/`, quem não está logado vê a landing (prop `paginaVisitante`). Se a sessão expirou, o usuário vai para `/login` com o aviso "Sua sessão expirou. Entre novamente." mesmo estando em `/`. O botão **Sair** do menu do usuário leva direto para `/login`. Já `RotaPorPerfil` restringe as telas aos perfis autorizados e redireciona perfis incompatíveis para `/` com aviso. A rota `/gestor` é protegida exclusivamente para gestores; a tela genérica `/` atende o cliente por meio da Home com mapa e o profissional por meio dos atalhos de Agenda e Bloqueios. Ao receber `401` em uma requisição autenticada, o interceptor do Axios encerra a sessão e direciona o usuário ao login.

---

# 3. Fluxo de Dados e Integração com Backend

*(Esta seção atende diretamente à rubrica **H35b**)*

## 3.1. Arquitetura de Comunicação Cliente-Servidor

O frontend é uma SPA servida como arquivos estáticos que se comunica com a API REST em NestJS por HTTP, com JSON (ou `multipart/form-data` no envio de fotos). Todas as chamadas vão para a URL definida em `VITE_API_URL`, que inclui o prefixo `/api`. A API grava os dados principais no MySQL e as avaliações no MongoDB.

O diagrama mostra o login e uma chamada autenticada feita depois dele:

```mermaid
sequenceDiagram
    actor Usuario as Usuário
    participant Tela as Tela de Login
    participant Auth as AuthProvider
    participant Axios as api.ts (Axios)
    participant API as API NestJS
    participant DB as MySQL

    Usuario->>Tela: Informa e-mail e senha
    Tela->>Axios: authService.entrar(email, senha)
    Axios->>API: POST /api/auth/login
    API->>DB: Busca o usuário pelo e-mail
    DB-->>API: Usuário com o hash da senha
    API->>API: Confere a senha (bcrypt) e assina o JWT
    API-->>Axios: 200 com access_token
    Axios-->>Tela: token
    Tela->>Auth: entrar(token)
    Auth->>Auth: Lê e-mail, perfil e validade do token e o salva no localStorage
    Tela->>Usuario: Abre o Início (o gestor é levado ao Painel)

    Note over Tela,API: Depois do login
    Tela->>Axios: Chamada de um service (ex.: GET /api/agendamentos/meus)
    Axios->>API: Requisição com Authorization: Bearer token
    alt Token válido
        API-->>Axios: 200 com os dados
    else Token vencido ou inválido
        API-->>Axios: 401
        Axios->>Auth: aoSessaoExpirar
        Auth->>Usuario: Remove o token e volta ao login com o aviso de sessão expirada
    end
```

A resposta do login traz o JWT, e o frontend lê o e-mail, o perfil (campo `role`) e a validade do próprio token, em [`services/sessao.ts`](../src/frontend/agiliza/src/services/sessao.ts). O [`AuthProvider`](../src/frontend/agiliza/src/contexts/AuthProvider.tsx) confere a validade ao abrir a aplicação, a cada navegação e quando a aba volta a ficar visível, e encerra a sessão quando o token vence.

## 3.2. Serviços de Chamada à API

As requisições assíncronas são configuradas em [`services/api.ts`](../src/frontend/agiliza/src/services/api.ts). A instância Axios usa a URL base de `VITE_API_URL` (por padrão, `http://localhost:3000/api`) e timeout de 15 segundos, e um interceptor de requisição injeta o JWT salvo no cabeçalho `Authorization: Bearer`. A função `aoSessaoExpirar`, registrada pelo `AuthProvider`, adiciona um interceptor de resposta que encerra a sessão quando uma chamada autenticada recebe `401`.

```ts
import axios, { isAxiosError } from 'axios'
import { lerToken } from './sessao'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = lerToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function aoSessaoExpirar(callback: () => void): () => void {
  const id = api.interceptors.response.use(undefined, (erro: unknown) => {
    const levouToken = isAxiosError(erro) && Boolean(erro.config?.headers?.Authorization)
    if (levouToken && isAxiosError(erro) && erro.response?.status === 401) callback()
    return Promise.reject(erro)
  })
  return () => api.interceptors.response.eject(id)
}
```

Cada área da aplicação tem um service em [`services/`](../src/frontend/agiliza/src/services/) que usa essa instância, como `agendamentosService.ts` e `profissionaisService.ts`. O service monta a requisição e traduz os erros HTTP numa classe de erro com a mensagem exibida na tela, como `AgendamentoError` e `ProfissionalError`.

---

# 4. Estratégia e Relatório de Testes Web

*(Esta seção atende diretamente à rubrica **H37c**)*

Os testes do frontend rodam com **Vitest** e **React Testing Library**, num navegador simulado (**jsdom**), sem precisar do backend. As chamadas à API são interceptadas pelo **MSW (Mock Service Worker)**, que devolve respostas simuladas para cada teste. Assim o teste passa pelo mesmo caminho da aplicação real: tela, service, axios (com o token no cabeçalho) e resposta HTTP.

A estratégia segue quatro camadas:

*   **Funções puras** (`utils/` e `services/sessao.ts`): formatação de preço, data e distância, máscaras de CPF e telefone, validações dos formulários e leitura do token JWT.
*   **Componentes compartilhados**: renderizados sozinhos, com as props de cada situação (`Modal`, `CampoFoto`, `FotoEstabelecimento`, `GaleriaFotos` e `Cartao`).
*   **Telas**: as telas implementadas, exceto Meus dados do cliente, renderizadas com as rotas e o `AuthProvider`, com a API simulada. Cada teste cobre o caminho feliz e os estados de carregamento, lista vazia e erro, interagindo como o usuário (`@testing-library/user-event`) e buscando os elementos pelo papel e pelo nome acessível (`getByRole`, `getByLabelText`).
*   **Aplicação inteira** (`App.spec.tsx`): o `App` com as rotas reais, para conferir a proteção das rotas por perfil, o menu lateral de cada perfil (inclusive no celular), o menu do usuário e a volta ao login quando a sessão expira.

O que não é HTTP é simulado no próprio teste: o mapa (`react-leaflet`, trocado por marcadores simples com `vi.mock`), a geolocalização do navegador (`vi.stubGlobal`), a largura da tela (`matchMedia`) e o relógio (`vi.useFakeTimers({ toFake: ['Date'] })`), para que telas que dependem do dia e da hora, como a agenda e o painel, deem sempre o mesmo resultado.

Testes de ponta a ponta, com o backend e o banco de dados reais (Playwright), ficam para uma etapa seguinte.

## 4.1. Arquivos de Testes

- **Ferramenta de Asserção de Interface**: `Vitest` 5, `React Testing Library` 16, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` e `MSW` 3.
- **Comando de Execução** (em `src/frontend/agiliza`): `npm test` roda a suíte uma vez, `npm run test:watch` roda de novo a cada alteração e `npm run test:coverage` gera o relatório de cobertura na pasta `coverage/` (fora do git).
- **Organização**: cada teste fica ao lado do arquivo que testa, com o sufixo `.spec.ts` ou `.spec.tsx`, como no backend. Os títulos dos testes estão em português. A configuração está em [`vite.config.ts`](../src/frontend/agiliza/vite.config.ts) e os utilitários compartilhados em [`src/test/`](../src/frontend/agiliza/src/test/):
    *   `setup.ts`: liga o MSW, limpa a tela, as respostas simuladas e o `localStorage` depois de cada teste, e **reprova o teste que chamar uma rota da API sem resposta simulada**, mostrando qual foi a chamada;
    *   `servidor.ts`: o servidor do MSW e a constante `API` (`http://localhost:3000/api`);
    *   `renderizar.tsx`: `renderizarComRotas(rotas, { rota, token })`, que monta a tela com o roteador e o `AuthProvider` (e salva o token, se informado), e `PaginaAtual`, um marcador para conferir para onde a tela navegou;
    *   `token.ts`: `criarToken({ email, perfil, expiraEmSegundos })`, que gera um JWT falso para simular o usuário logado;
    *   `dados.ts`: dados de exemplo reaproveitados entre os testes (`estabelecimentoGestor()` e `arquivoPng()`);
    *   `formularioEstabelecimento.ts`: preenche o formulário de estabelecimento, usado pelas telas de criar e editar;
    *   `tela.ts`: `simularTela({ celular })`, que simula a largura da tela para o layout.
- **Como simular uma resposta da API** num teste:

```tsx
servidor.use(
  http.get(`${API}/agendamentos/meus`, () => HttpResponse.json([])),
)
```

### Tabela de Cobertura de Testes Web:

| Componente Web | Tipo de Teste (Unitário/E2E) | Cenário de Teste Validado | Status da Suíte |
| :--- | :--- | :--- | :---: |
| **Formatação** (`utils/formatacao.ts`) | Unitário | Preço em centavos para reais, distância em metros ou quilômetros, nota com uma casa decimal, data "Hoje, 10:30" ou com dia, mês e ano, data `DD/MM/AAAA` e data/hora completa para comprovante (10 testes) | ✔️ Passou |
| **Máscaras** (`utils/mascaras.ts`) | Unitário | CPF, telefone fixo e celular, moeda, inteiro e CNPJ numérico e alfanumérico (maiúsculas, parcial e corte em 14 caracteres) enquanto o usuário digita (18 testes) | ✔️ Passou |
| **Validações** (`utils/validacao.ts`) | Unitário | Campo obrigatório, e-mail, CPF com dígito verificador, CNPJ numérico e alfanumérico com dígito verificador, telefone com DDD, senha mínima, confirmação de senha e arquivo de foto (tipo e 2 MB) (20 testes) | ✔️ Passou |
| **Horários** (`utils/horarios.ts`) | Unitário | Fim igual ou antes do início, fora do funcionamento, limites exatos, sem funcionamento informado, sobreposição com o dia e o horário na mensagem, artigo do domingo e do sábado, encosto e outro dia aceitos, ordem das regras (11 testes) | ✔️ Passou |
| **Sessão** (`services/sessao.ts`) | Unitário | Leitura do token JWT, perfil desconhecido, token vencido e gravação no navegador (4 testes) | ✔️ Passou |
| **`Modal`** | Unitário | Diálogo acessível com título, fechamento por clique fora, bloqueio do fechamento e modo formulário (4 testes) | ✔️ Passou |
| **`CampoFoto`** | Unitário | Legenda sem foto, foto atual, escolha de arquivo, prévia, botões "Remover foto" e "Manter foto atual", erro e dica ligados ao botão (7 testes) | ✔️ Passou |
| **`FormularioEstabelecimento`** | Unitário | Máscara do CNPJ alfanumérico com teclado de texto, mensagens do CNPJ, máscara do telefone, seletor de hora, ordem dos horários, programa de fidelidade e descrição vazios ou com os valores atuais, horários sem segundos, valores enviados, erro do servidor no campo com foco, foco no primeiro campo com erro, erro no alerta, erro genérico e Cancelar (19 testes) | ✔️ Passou |
| **`FotoEstabelecimento`** | Unitário | URL com a versão da foto, ícone sem foto, volta para o ícone quando a imagem falha, texto alternativo vazio e suporte à imagem direta via `src` (5 testes) | ✔️ Passou |
| **`GaleriaFotos`** | Unitário | Miniaturas em ordem com "Foto N de M", botão de remover com a posição e botão de ampliar com o índice (3 testes) | ✔️ Passou |
| **`Cartao`** | Unitário | Cartão como `article` com rodapé e como botão selecionável com `aria-pressed` (2 testes) | ✔️ Passou |
| **`EditorHorarios`** | Unitário | Funcionamento exibido e formulário começando nele, valores padrão sem funcionamento, lista em ordem de dia e início, carregamento, envio, as três regras recusadas sem enviar, confirmação antes de remover, funcionamento incompleto ignorado, falha ao adicionar e ao remover (12 testes) | ✔️ Passou |
| **`StatusAtendimento`** | Unitário | Selos de status "Pendente", "Concluído", "Não compareceu" e "Cancelado" (4 testes) | ✔️ Passou |
| **`AcoesAtendimento`** | Integração (API simulada) | Regras de exibição dos botões antes do início, durante o dia até 23:59, após o prazo e já marcado; modais de confirmação com dados do atendimento, aviso condicional de fidelidade e de exclusão da avaliação; chamadas `DELETE` e `POST /nao-compareceu`; erros 403, 409 e falta de conexão sem fechar o modal (11 testes) | ✔️ Passou |
| **Aplicação (rotas e layout)** | Integração (API simulada) | Landing em `/` para quem não está logado, token vencido em `/` vai para o login com aviso, usuário sem login e token vencido vão para o login, menu de cada perfil (incluindo **Fidelidade** no cliente) com a página atual marcada, proteção das rotas de fidelidade do cliente por perfil e destaque ativo na subrota de prêmios, cliente barrado nas telas do gestor, gestor barrado na agenda do profissional, 401 durante o uso, menu do usuário (Perfil, Esc, Sair, foto), menu lateral no celular, sino de notificações (ponto de não lida, lista, marcar como lida e lista vazia), horários do profissional só para o gestor e Fale Conosco aberto para cliente, gestor e profissional e fechado para quem não está logado (21 testes) | ✔️ Passou |
| **Landing page** | Integração | Abre em "Sou cliente" com a prévia do cliente, links de "Criar conta" com o perfil escolhido, "Entrar", "Ver como funciona" e linha do profissional, conteúdo, prévia do painel, plano Gratuito e FAQ do gestor por `?perfil=gestor`, troca pelo seletor gravando a URL, perfil inválido, Sobre nós nos dois perfis e números do setor com a fonte só para o gestor, âncoras do topo e links do rodapé, e pergunta frequente que abre ao clicar (8 testes) | ✔️ Passou |
| **Login** | Integração (API simulada) | Validação antes de chamar a API, login com token salvo e ida para o início, senha errada (401), servidor fora do ar, recados de conta criada e de sessão expirada, mostrar e esconder a senha, usuário já logado (8 testes) | ✔️ Passou |
| **Cadastro** | Integração (API simulada) | Erros de cada campo, máscaras, conta de cliente com dados limpos, conta de gestor com foto, foto inválida, e-mail já cadastrado (409), erro de foto devolvido pela API e perfil inicial por `?perfil=` (8 testes) | ✔️ Passou |
| **Início** | Integração | Home do cliente para o cliente, gestor levado ao painel e atalhos do menu para o profissional (3 testes) | ✔️ Passou |
| **Home do cliente** | Integração (API simulada) | Mapa enquadrado nos estabelecimentos ou centrado no usuário, ordem por distância, até 3 serviços e foto por cartão, localização negada ou demorada, filtro sem acentos, categorias, lista vazia, erro, cartão que abre a página do estabelecimento e botão **?** que abre o Fale Conosco (9 testes) | ✔️ Passou |
| **Busca** | Integração (API simulada) | Lista com nota, distância e preço, textos padrão, busca por nome, troca de ordenação, lista vazia, erro da API, ordenação por distância com a localização do navegador e localização negada (8 testes) | ✔️ Passou |
| **Detalhe do estabelecimento** | Integração (API simulada) | Capa, contato e selo de fidelidade, redes sociais só com http(s), galeria com foto ampliada ("2 de 3", próxima, volta ao início e fechar), galeria vazia ou com erro, foto principal única depois do cabeçalho e sem iniciais, escolha sem pré-seleção, profissionais filtrados pelo serviço com foto ou inicial, troca de serviço, serviço sem profissional, ida para a escolha de horários e estabelecimento que não carrega (13 testes) | ✔️ Passou |
| **Escolha de horários** | Integração (API simulada) | Grade pelo funcionamento do estabelecimento, abertura fora da meia hora, horários indisponíveis e escolhíveis, dia sem horários, falta do estabelecimento na URL, confirmação com aviso em Meus agendamentos, recusa com a mensagem do backend e grade atualizada, e mensagens para 400, 403, 404 e 500 (11 testes) | ✔️ Passou |
| **Minha disponibilidade** (profissional) | Integração (API simulada) | Lista por dia e início, lista vazia, erro ao carregar, adicionar com a lista em ordem, fim antes do início, remover, falha ao remover, voltar à agenda, formulário no funcionamento, funcionamento exibido, horário fora do funcionamento e sobreposto recusados sem chamar a API, encosto aceito, mensagem do backend e perfil que não carrega (15 testes) | ✔️ Passou |
| **Meus agendamentos** | Integração (API simulada) | Carregamento, próximos em ordem (pendentes), histórico (concluídos, cancelados, não compareceu e pendentes já iniciados sem botão Cancelar), listas vazias, erro ao carregar, cancelamento confirmado, desistência, recusa da API (409) e regra `podeCancelar` pelo horário de início (9 testes) | ✔️ Passou |
| **`CartaoAgendamento`** (Meus agendamentos) | Unitário | Profissional responsável no cartão e citado no texto acessível do botão Avaliar e do selo Avaliado (3 testes) | ✔️ Passou |
| **Avaliar atendimento** | Integração (API simulada) | Profissional responsável no resumo do atendimento a avaliar e no atendimento já avaliado (2 testes) | ✔️ Passou |
| **Fidelidade do cliente** (`/cliente/fidelidade`) | Integração (API simulada) | Lista de estabelecimentos com foto e fallback, último atendimento concluído, saldo `0 pts`, ausência de total geral, programa pausado não clicável mantendo o saldo visível, navegação para `/cliente/fidelidade/:id`, estado vazio com atalho para `/buscar`, erro de rede com "Tentar novamente" e resiliência se agendamentos falhar (6 testes) | ✔️ Passou |
| **Prêmios do estabelecimento** (`/cliente/fidelidade/:estabelecimentoId`) | Integração (API simulada) | Saldo no topo, prêmios com **Resgatar** e **Faltam X pts** desabilitado, programa pausado ocultando prêmios e informando saldo guardado, estado vazio sem prêmios, modal **Confirmar resgate** com cancelamento e confirmação, comprovante sem código com "Apresente este comprovante no balcão" e **Voltar aos prêmios** atualizando a lista, `409` fechando o modal com recarga da tela, erro de rede no resgate sem descontar saldo e erro de rede no carregamento com "Tentar novamente" (7 testes) | ✔️ Passou |
| **Agenda da equipe** (gestor) | Integração (API simulada) | Carregamento da equipe, miniagendas com horários livres, agendados e bloqueados, seleção de profissional, alteração de data, erro ao carregar, ausência do selo "Somente visualização", status real do atendimento, cancelamento liberando horário, marcação de "Não compareceu" e erro da API sem fechar a agenda (7 testes) | ✔️ Passou |
| **Perfil do cliente** | Integração (API simulada) | Nome, e-mail e foto do menu; cartão agregado e barra de progresso ausentes; opção **Ajuda** levando ao Fale Conosco; erros de carregamento (4 testes) | ✔️ Passou |
| **Fale Conosco** (`pages/FaleConosco`) | Unitário e Integração | E-mail e WhatsApp do suporte na tela, link `mailto:` com o assunto, link do `wa.me` com a mensagem inicial em nova aba com `noopener noreferrer`, "Voltar ao perfil" de cada perfil e os links montados por `contato.ts` (8 testes) | ✔️ Passou |
| **Painel do gestor** | Integração (API simulada) | Dados, totais e resumo do mês, aberto ou fechado conforme o horário, fidelidade, total que falha e resumo indisponível, gestor sem estabelecimento, "Tentar novamente" e navegação para a edição e a galeria (6 testes) | ✔️ Passou |
| **Criar estabelecimento** | Integração (API simulada) | Carregamento antes do formulário, ida ao Painel quando o gestor já tem estabelecimento, erro de servidor e de rede na conferência, erros de cada campo com foco no primeiro, cadastro com CNPJ e telefone sem máscara, envio da foto depois do cadastro, aviso quando a foto falha, foto inválida, mensagem da API no `400`, erro genérico, CNPJ e e-mail repetidos no campo, gestor que já tem estabelecimento no alerta e Cancelar (15 testes) | ✔️ Passou |
| **Editar estabelecimento** | Integração (API simulada) | Carregamento pela `/meu`, formulário preenchido aberto direto pela URL (CNPJ e telefone mascarados, horários sem segundos, fidelidade e descrição), salvar todos os campos, troca da foto antes dos dados, foto recusada sem salvar os dados, mensagem da API no `400`, erro genérico, CNPJ e e-mail repetidos no campo, gestor sem estabelecimento indo ao cadastro, erro na consulta sem formulário e Cancelar (12 testes) | ✔️ Passou |
| **Fotos do estabelecimento** (galeria do gestor) | Integração (API simulada) | Contador, galeria vazia, gestor sem estabelecimento, erros de carregamento, envio de várias fotos, limite de 10 no navegador, arquivo inválido identificado pelo nome, recusa da API (413), galeria completa e remoção confirmada, recusada ou cancelada (11 testes) | ✔️ Passou |
| **Profissionais** | Integração (API simulada) | Cartões com foto, e-mail e até 3 serviços ("+N"), aviso de profissional sem horários, botão de horários, lista vazia, gestor sem estabelecimento, erro, navegação para cadastro e edição e exclusão confirmada ou recusada (9 testes) | ✔️ Passou |
| **Novo profissional** | Integração (API simulada) | Erros de cada campo e falta de serviço, cadastro com dados limpos e aviso, foto que falha, e-mail já cadastrado no campo, estabelecimento sem serviços, serviços que não carregam, cancelar, seção de horários com o funcionamento, adicionar e remover sem chamar a API, horários recusados na tela, horários enviados ao profissional criado, horário que falha, aviso junto com a foto e rolagem até o primeiro erro, os serviços ou o campo apontado pela API (17 testes) | ✔️ Passou |
| **Horários do profissional** (gestor) | Integração (API simulada) | Nome, funcionamento e horários do profissional, formulário no funcionamento, segundo horário no mesmo dia pela rota do gestor, horário fora do funcionamento, mensagem da API, remoção confirmada, cancelada ou com falha, profissional não encontrado, gestor sem estabelecimento e voltar (10 testes) | ✔️ Passou |
| **Editar profissional** | Integração (API simulada) | Formulário preenchido com CPF só para leitura, sem senha e sem horários, salvar com aviso, profissional não encontrado e recusa da API (4 testes) | ✔️ Passou |
| **Serviços** | Integração (API simulada) | Preço em reais e duração no singular ou plural, lista vazia, gestor sem estabelecimento, erros, navegação, exclusão confirmada ou recusada e aviso dos prêmios de fidelidade excluídos junto, no singular, no plural ou ausente (10 testes) | ✔️ Passou |
| **Fidelidade do gestor** | Integração (API simulada) | Programa ativo com os prêmios na ordem da API, estado vazio, fidelidade desligada com aviso, link e selo "Pausado para clientes", sem serviços com **Novo prêmio** desabilitado e **Ir para Serviços**, gestor sem estabelecimento, erro ao carregar, criar e editar com mensagem de sucesso e lista atualizada, exclusão confirmada, cancelada ou com erro (11 testes) | ✔️ Passou |
| **`ModalPremio`** | Unitário (API simulada) | Campos e dica do cadastro, validação dos campos vazios, desconto fora de 1 a 100 e pontos 0, só dígitos nos campos, criar com `POST`, editar preenchido com `PATCH` e **Salvar alterações**, `409` embaixo do desconto sem fechar, erro genérico e Cancelar (11 testes) | ✔️ Passou |
| **Novo serviço** | Integração (API simulada) | Erros de cada campo, máscara de moeda e campos numéricos, cadastro com preço em centavos, recusa da API e gestor sem estabelecimento (5 testes) | ✔️ Passou |
| **Editar serviço** | Integração (API simulada) | Formulário preenchido, salvar com aviso, serviço não encontrado e cancelar (4 testes) | ✔️ Passou |
| **Agenda do profissional** | Integração (API simulada) | Grade com horários livres, agendados e bloqueados, bloquear horário com motivo, remover bloqueio, detalhe do atendimento com status, cancelamento liberando horário, marcação de "Não compareceu" com aviso de fidelidade, erro da API sem fechar a agenda, horário ocupado (409), dia sem atendimento com bloqueios, profissional sem vínculo e navegação por semanas e dias (11 testes) | ✔️ Passou |
| **Bloqueios** | Integração (API simulada) | Lista com período e motivo, lista vazia, bloqueio por horário e de dia inteiro, fim antes do início, conflito (409), remoção confirmada ou cancelada e "Tentar novamente" (9 testes) | ✔️ Passou |
| **Perfil do profissional** | Integração (API simulada) | Nome, função, iniciais e nota média, sem nota ou avaliações indisponíveis, serviços e avaliações recebidas, editar nome, trocar a foto atualizando o menu, remover a foto depois da confirmação, desistir da remoção, foto inválida, conta sem vínculo, **Ajuda** abrindo o Fale Conosco e sair (11 testes) | ✔️ Passou |
| **Perfil do gestor** | Integração (API simulada) | Carregamento inicial, exibição dos dados cadastrais, links para Meus dados, Meu estabelecimento e Ajuda (Fale Conosco), tratamento de falhas com alerta (3 testes) | ✔️ Passou |
| **Meus dados do gestor** | Integração (API simulada) | Carga dos dados existentes, alteração de campos, envio via FormData/multipart e redirecionamento com aviso de sucesso temporizado (2 testes) | ✔️ Passou |
| **Recuperar senha** | Integração (API simulada) | Renderização inicial com link de volta ao login, validação de e-mail obrigatório, mensagem de sucesso e tratamento de erro de serviço (4 testes) | ✔️ Passou |
| **Redefinir senha** | Integração (API simulada) | Bloqueio por ausência de token na URL, validação de divergência e tamanho mínimo de senha, redefinição com sucesso e erro da API (5 testes) | ✔️ Passou |

Total: **450 testes em 53 arquivos**, todos passando. Na última execução, a cobertura do frontend ficou em **88,28% das linhas**, 86,24% dos statements, 78,94% dos branches e 87,8% das funções. As partes menos cobertas são a tela Meus dados do cliente e o `clientesService.ts`, que não têm testes, o formulário e a foto da tela Avaliar atendimento e o `gestorService.ts`.

---

# 5. Instruções de Implantação e DevOps Web

*(Esta seção atende diretamente à rubrica **H35c**)*

## 5.1. Conteinerização da Aplicação Web

O projeto não possui Dockerfile do frontend nesta entrega. A aplicação é empacotada localmente com Vite pelo comando `npm run build` dentro de `src/frontend/agiliza`; o resultado é publicado na pasta `dist/` e pode ser servido por qualquer servidor HTTP estático. Para uma implantação futura, recomenda-se um build multi-stage com Node na etapa de compilação e Nginx na etapa final.

- **Comando de build**: `npm run build`.
- **Artefato gerado**: `src/frontend/agiliza/dist/`.
- **Dockerfile do Frontend Web**: não implementado nesta etapa.

---

## 5.2. Proposta de Infraestrutura de Deploy e Automação de Builds

Abaixo, apresente a proposta teórica de como o build de produção seria gerido e publicado. **Nota:** Não há cobrança de deploy prático na nuvem para esta disciplina; a avaliação consiste na demonstração teórica do plano de implantação/hospedagem e nos testes de interface executados localmente.

- **Serviço de Hospedagem Planejado**: Vercel ou outro host de arquivos estáticos, com a configuração de *rewrite* necessária para que as rotas do React Router retornem `index.html`.
- **Proposta de Fluxo Contínuo**: em cada *push* ou *pull request*, o pipeline deve instalar as dependências com `npm ci`, executar `npm run lint`, executar a suíte Vitest e executar `npm run build`. Depois da aprovação na branch principal, o diretório `dist/` deve ser publicado pelo provedor de hospedagem.
- **Tratamento de Variáveis e Integração**: a URL da API é lida de `VITE_API_URL` em tempo de build. Assim, desenvolvimento usa `http://localhost:3000/api` e produção usa a URL HTTPS da API, sem hardcode de ambiente no código das telas. O JWT continua sendo enviado somente nas requisições autenticadas pelo interceptor do Axios.

---

# 6. Referências Acadêmicas e de Engenharia

1. **NIELSEN, Jakob**. *Projetando Websites*: Usabilidade Desenvolvido por Jakob Nielsen. Rio de Janeiro: Campus, 2000.
2. **KRUG, Steve**. *Não me faça pensar*: Uma abordagem de bom senso à usabilidade na Web. Rio de Janeiro: Alta Books, 2014.
3. **REACT.** *React: The library for web and native user interfaces*. Meta Open Source, 2026. Disponível em: <https://react.dev/>. Acesso em: 8 nov. 2026.
4. **VITE.** *Vite: Next Generation Frontend Tooling*. VoidZero, 2026. Disponível em: <https://vite.dev/guide/>. Acesso em: 8 nov. 2026.
5. **TYPESCRIPT.** *TypeScript Documentation*. Microsoft, 2026. Disponível em: <https://www.typescriptlang.org/docs/>. Acesso em: 8 nov. 2026.
6. **REACT ROUTER.** *React Router Documentation*. Shopify, 2026. Disponível em: <https://reactrouter.com/>. Acesso em: 8 nov. 2026.
7. **AXIOS.** *Axios: Promise based HTTP client for the browser and node.js*. 2026. Disponível em: <https://axios-http.com/docs/intro>. Acesso em: 8 nov. 2026.
8. **VITEST.** *Vitest: Next Generation Testing Framework*. 2026. Disponível em: <https://vitest.dev/guide/>. Acesso em: 8 nov. 2026.
9. **TESTING LIBRARY.** *React Testing Library*. 2026. Disponível em: <https://testing-library.com/docs/react-testing-library/intro/>. Acesso em: 8 nov. 2026.
10. **MOCK SERVICE WORKER.** *MSW: API mocking library for browser and Node.js*. 2026. Disponível em: <https://mswjs.io/docs/>. Acesso em: 8 nov. 2026.
