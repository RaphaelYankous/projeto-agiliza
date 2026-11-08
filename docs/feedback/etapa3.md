# 📊 Painel de Avaliação e Feedback Contínuo: Etapa 3 (Front-end Web)

Este documento serve como painel de monitoramento do progresso individual e coletivo da equipe referente às competências e rubricas da **Etapa 3: Interface Web Responsiva**.

---

## 📅 Histórico de Avaliações
- **Última Execução**: revisão documental da implementação atual da Etapa 3
- **Avaliador**: Coordenação Acadêmica / Mecanismos de Feedback
- **Submissão Atual**: frontend web integrado, com Painel do gestor, busca, estabelecimento e telas de gestão documentados

---

## 📊 PAINEL GERAL DE PARTICIPAÇÃO E RUBRICAS (ETAPA 3)

Análise estruturada de entregas do frontend web (código em [src/](src/) ou equivalente web-app), do progresso do Portal de Acompanhamento e autoria de componentes/documentação:

| Estudante Avaliado | Nota Contribuição Real | H35b (Arq Distr Cod) | H35c (Arq Distr Ops) | H37b (Web Dev) | H37c (Web Ops Teste) | Status Global da Etapa |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Aluno 1** | `0%` | `0%` | `0%` | `0%` | `0%` | ❌ Pendente |
| **Aluno 2** | `0%` | `0%` | `0%` | `0%` | `0%` | ❌ Pendente |
| **Aluno 3** | `Entrega identificada` | `✔️` | `⚠️` | `✔️` | `⚠️` | ⚠️ Em revisão |
| **Aluno 4** | `0%` | `0%` | `0%` | `0%` | `0%` | ❌ Pendente |
| **Aluno 5** | `0%` | `0%` | `0%` | `0%` | `0%` | ❌ Pendente |
| **Aluno 6** | `0%` | `0%` | `0%` | `0%` | `0%` | ❌ Pendente |

*Legenda de Status*: `❌ Pendente (<50%)` | `⚠️ Atenção (51% a 89%)` | `✔️ Concluído (>=90%)`

---

## 🔍 MAPEAMENTO DETALHADO POR ESTUDANTE (ENTREGUE vs. LACUNAS)

O quadro abaixo mapeia o que foi constatado de entrega técnica no repositório de frontend web e as respectivas tarefas/atividades em andamento:

### 👤 Aluno 1: [Nome do Aluno 1]
- **Tarefas de Código / Frontend Associadas**: `T3.1` (Configuração do boiler plate de interface) e `T3.7` (Docker/Build Otimizado)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - *Evidência*: Nenhuma alteração substantiva encontrada no código web.
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Inicializar o projeto frontend web com a estrutura de componentes em [src/frontend/](src/frontend/).
  - Configurar Dockerfile de produção servido por Nginx e estratégias de build.
  - Atualizar o status físico das tarefas no Portal de Acompanhamento [docs/atas/aluno1.md](docs/atas/aluno1.md).

---

### 👤 Aluno 2: [Nome do Aluno 2]
- **Tarefas de Código / Frontend Associadas**: `T3.2` (Estilização Global, Temas e CSS)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - *Evidência*: Nenhuma alteração substantiva encontrada no código web.
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Desenvolver o layout central global responsivo, estilos ou Tailwind config.
  - Atualizar o status físico das tarefas no Portal de Acompanhamento [docs/atas/aluno2.md](docs/atas/aluno2.md).

---

### 👤 Aluno 3: Kelven Rodrigues da Silva (`puckelvensilva`)
- **Tarefas de Código / Frontend Associadas**: `T3.3` (Desenvolvimento de Telas Chaves), `T3.4` (Integração com a API) e contribuição em `T3.6` (Testes do Frontend)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - Busca e detalhe de estabelecimento, com filtros, ordenação por distância e geolocalização: commits `a8cddfe` e `861786f`.
  - Painel do gestor com indicadores, resumo mensal, estado de funcionamento e atalhos de gestão: commit `63a3dfb` e ajustes posteriores.
  - Criação/edição de estabelecimento, foto principal e integração com os dados do gestor: commits `c6731fa` e `4a1ba39`.
  - Componente reutilizável de chips aplicado à Home e à Busca: commit `bf219c9`.
  - Agenda da equipe (`/gestor/agenda`), com cards dos profissionais, horários livres, agendados e bloqueados, acesso exclusivo do gestor e seleção de data.
  - Testes da Agenda da equipe em `AgendaEquipe.spec.tsx`, cobrindo carregamento, seleção de profissional, troca de data e falha de carregamento (4 testes).
  - *Evidência adicional*: commits `909ebbb` e `8a3ba52`.
  - *Evidência documental*: quadro de contribuição e seção de telas em [docs/frontend-web.md](../frontend-web.md).
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Manter a documentação de planejamento e implantação sincronizada com a implementação; a proposta geral de build/deploy foi registrada em [docs/frontend-web.md](../frontend-web.md), mas o pipeline de CI/CD ainda não foi implementado.

---

### 👤 Aluno 4: [Nome do Aluno 4]
- **Tarefas de Código / Frontend Associadas**: `T3.4` (Consumo Assíncrono da API / HTTP Services)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - *Evidência*: Nenhuma alteração substantiva encontrada no código web.
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Desenvolver a camada de serviços remotos Axios/Fetch conectando controllers na API distribuída.
  - Atualizar o status físico das tarefas no Portal de Acompanhamento [docs/atas/aluno4.md](docs/atas/aluno4.md).

---

### 👤 Aluno 5: [Nome do Aluno 5]
- **Tarefas de Código / Frontend Associadas**: `T3.5` (Gerenciamento de Estado/Auth) e `T3.8` (Pipeline Deploy/Vercel)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - *Evidência*: Nenhuma alteração substantiva encontrada no código web.
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Codificar os hooks contextuais e barreiras de proteção de rotas privadas.
  - Configurar deploys expressos automatizados na nuvem e o fluxo CI/CD.
  - Atualizar o status físico das tarefas no Portal de Acompanhamento [docs/atas/aluno5.md](docs/atas/aluno5.md).

---

### 👤 Aluno 6: [Nome do Aluno 6]
- **Tarefas de Código / Frontend Associadas**: `T3.6` (Testes automatizados frontend)
- **✔️ O que foi entregue (Sinal de Contribuição Real)**:
  - *Evidência*: Nenhuma alteração substantiva encontrada no código web.
- **❌ Lacunas Identificadas (O que falta fazer)**:
  - Escrever suites de asserção funcional / Jest para testagem de views reativas.
  - Atualizar o status físico das tarefas no Portal de Acompanhamento [docs/atas/aluno6.md](docs/atas/aluno6.md).

---

## 🛠| DIRETRIZES DE AVALIAÇÃO WEB

1. **Validação de Ingestão de API**: O avaliador checa se o front de fato consome e injeta dinamicamente dados do backend, analisando imports centrais (Axios/Fetch).
2. **Conformidade Responsiva**: Verifica as regras e tags CSS para atestar se a renderização em diferentes resoluções funciona corretamente e atende o design dos mockups.
3. **Mapeamento de Testes e Deploy**: Checa se existem scripts funcionais de auditorias web (Lighthouse) e suítes de testes unitários ou ponta a ponta executáveis.
