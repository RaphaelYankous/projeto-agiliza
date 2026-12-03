<div align="center">

<img src="src/frontend/agiliza/public/favicon.svg" width="64" alt="Símbolo do Agiliza">

# Agiliza

Agendamento e gestão para salões de beleza e barbearias.

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

[Capturas](#capturas) · [Como rodar](#como-rodar) · [Contas de demonstração](#contas-de-demonstração) · [Documentação](#documentação)

</div>

<br>

![Visão geral do painel do gestor](docs/img/readme/painel-gestor.jpg)

## Sobre

Boa parte das barbearias e dos salões ainda organiza a agenda em caderno, planilha ou conversa de WhatsApp. O resultado são horários sobrepostos, períodos ociosos e nenhuma visão de quanto cada profissional rende. Do lado do cliente, o problema se repete: dá para achar o estabelecimento no mapa, mas não dá para saber quem está livre, em qual horário e para qual serviço. O setor tem mais de 1,3 milhão de empresas ativas no Brasil (Sebrae, 2025), em sua maioria pequenas e sem estrutura para sistemas caros.

O Agiliza junta as duas pontas. O cliente encontra estabelecimentos perto dele, vê os horários realmente livres de cada profissional e agenda sem precisar ligar. O gestor administra serviços, equipe, horários e fidelidade num painel com os números do negócio, e o profissional acompanha a própria agenda. Tudo passa por uma única API, usada pela versão web e pelo app.

## Funcionalidades

**Cliente**
- Busca por nome, categoria, nota e localização, com distância e indicação de aberto agora
- Horários livres por profissional e serviço, agendamento e cancelamento
- Favoritos, avaliações com nota e comentário, programa de fidelidade com pontos e prêmios
- Notificações e lembretes dos próximos horários

**Profissional**
- Agenda do dia, com a opção de registrar falta ou cancelar um atendimento
- Bloqueios e folgas, horários de trabalho e perfil

**Gestor**
- Visão geral com faturamento, atendimentos, ticket médio e avaliação, comparados ao período anterior
- Evolução diária, status dos agendamentos, serviços mais procurados, horários de pico e desempenho da equipe
- Agenda da equipe, cadastro de serviços, profissionais e horários
- Programa de fidelidade com prêmios, resposta às avaliações e fotos do estabelecimento

Web e app têm modo claro e escuro e seguem o mesmo sistema de design.

## Capturas

<table>
  <tr>
    <td width="50%"><img src="docs/img/readme/landing.jpg" alt="Página inicial"><br><sub>Página inicial</sub></td>
    <td width="50%"><img src="docs/img/readme/busca.jpg" alt="Busca de estabelecimentos"><br><sub>Busca de estabelecimentos</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/img/readme/estabelecimento.jpg" alt="Detalhe do estabelecimento"><br><sub>Serviços, equipe e agendamento</sub></td>
    <td width="50%"><img src="docs/img/readme/painel-gestor-escuro.jpg" alt="Painel do gestor no modo escuro"><br><sub>Painel do gestor no modo escuro</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center"><img src="docs/img/readme/app-inicio.jpg" width="240" alt="Início do cliente no app"><br><sub>App: início do cliente</sub></td>
    <td align="center"><img src="docs/img/readme/app-estabelecimento.jpg" width="240" alt="Estabelecimento no app"><br><sub>App: estabelecimento</sub></td>
    <td align="center"><img src="docs/img/readme/app-painel.jpg" width="240" alt="Painel do gestor no app"><br><sub>App: painel do gestor</sub></td>
  </tr>
</table>

## Arquitetura

```mermaid
graph LR
    Web["Web<br/>React + Vite"] -->|HTTPS / JSON| API
    App["App<br/>Expo / React Native"] -->|HTTPS / JSON| API
    API["API REST<br/>NestJS + JWT"] --> MySQL[("MySQL<br/>TypeORM")]
    API --> Mongo[("MongoDB<br/>Mongoose")]
```

A API concentra as regras de negócio e é a única que acessa os bancos. O MySQL guarda os dados transacionais (usuários, estabelecimentos, serviços, agendamentos, fidelidade) e o MongoDB guarda as avaliações. A autenticação usa JWT, com permissões por perfil (cliente, profissional e gestor). O diagrama completo e as decisões de hospedagem estão em [docs/contexto.md](docs/contexto.md).

## Stack

| Camada | Tecnologias |
| :--- | :--- |
| API | NestJS 12, TypeORM, Mongoose, JWT, Vitest |
| Web | React 19, Vite 8, React Router, Recharts, CSS Modules, Vitest + Testing Library |
| Mobile | Expo 58, React Native 0.88, Expo Router, Jest + Testing Library |
| Infra | Docker Compose (MySQL, MongoDB e API), GitHub Actions |

## Como rodar

Pré-requisitos: Node.js 24 (o mesmo do CI), Docker e, para o app, o Expo Go no celular.

**1. API e bancos** (na raiz do repositório)

```bash
docker compose up --build
```

Sobe MySQL, MongoDB e a API em `http://localhost:3000/api`, já aplicando as migrations. Para conferir, abra `http://localhost:3000/api/health`. Sem Docker, siga as [instruções do backend](src/backend/README.md).

**2. Dados de demonstração** (opcional, em `src/backend/agiliza-api`)

```bash
node scripts/seed-demo.mjs
```

Cria 4 estabelecimentos em Belo Horizonte com equipe, serviços, cerca de 90 dias de agendamentos, avaliações e fidelidade. Rodar de novo não duplica nada.

**3. Web** (em `src/frontend/agiliza`)

```bash
cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev            # http://localhost:5173
```

Use a porta 5173: a API só aceita requisições do navegador vindas dela (web) e da 8081 (Expo).

**4. App** (em `src/mobile/agiliza`)

```bash
cp .env.example .env   # EXPO_PUBLIC_API_URL=http://<IP do computador>:3000/api
npm install
npx expo start
```

No celular, use o IP do computador na rede local, não `localhost`.

## Contas de demonstração

Disponíveis depois do passo 2. Todas usam a senha `Demo@1234`.

| Perfil | E-mail |
| :--- | :--- |
| Gestor | `marina@demo.agiliza.com` |
| Profissional | `marina.prof1@demo.agiliza.com` |
| Cliente | `cliente1@demo.agiliza.com` |

Há também os gestores `ricardo@`, `larissa@` e `sofia@demo.agiliza.com`, os profissionais `<gestor>.prof1`, `.prof2`… de cada estabelecimento e os clientes `cliente1` a `cliente12`.

## Testes

Cada parte tem testes, lint e build próprios, executados no GitHub Actions a cada push e pull request ([ci.yml](.github/workflows/ci.yml)).

| Parte | Pasta | Comandos |
| :--- | :--- | :--- |
| API | `src/backend/agiliza-api` | `npm test`, `npm run test:e2e`, `npm run lint` |
| Web | `src/frontend/agiliza` | `npm test`, `npm run lint`, `npm run build` |
| Mobile | `src/mobile/agiliza` | `npm test`, `npx tsc --noEmit`, `npm run lint` |

São mais de 450 testes na web e cerca de 1.400 no app. No Windows, rode os testes pelo PowerShell; detalhes em [src/README.md](src/README.md).

## Estrutura

```
.
├── docs/                 documentação das etapas, wireframes e imagens
├── presentation/         apresentação final
├── src/
│   ├── backend/          API NestJS, migrations e script de demonstração
│   ├── frontend/         aplicação web (React + Vite)
│   └── mobile/           app (Expo)
└── docker-compose.yml
```

## Documentação

Projeto da disciplina *Projeto: Desenvolvimento de uma Aplicação Distribuída* (Análise e Desenvolvimento de Sistemas, Eixo 4, PUC Minas).

| Etapa | Documentação | Feedback |
| :---: | :--- | :---: |
| 1 | [Contexto, requisitos e arquitetura](docs/contexto.md) | [Ver feedback](docs/feedback/etapa1.md) |
| 2 | [APIs, web services e persistência](docs/backend-apis.md) | [Ver feedback](docs/feedback/etapa2.md) |
| 3 | [Interface web responsiva](docs/frontend-web.md) | [Ver feedback](docs/feedback/etapa3.md) |
| 4 | [Interface móvel integrada](docs/frontend-mobile.md) | [Ver feedback](docs/feedback/etapa4.md) |
| 5 | [Apresentação e checklist final](presentation/README.md) | Consolidado final |

Código-fonte e instruções detalhadas: [src/README.md](src/README.md).

## Equipe

- [João Pedro Lopes da Silva](docs/atas/aluno1.md)
- [Raphael Yankous Machado Clemente](docs/atas/aluno2.md)
- [Kelven Rodrigues da Silva](docs/atas/aluno3.md)
- [Leticia Beatriz da Silva](docs/atas/aluno4.md)
- [Pedro Ivo Dias Ferreira da Silva](docs/atas/aluno5.md)
- [Vinícius Claret Nunes](docs/atas/aluno6.md)
- [Julio de Oliveira Nascimento](docs/atas/aluno7.md)

Orientador: Kleber Jacques Ferreira de Souza

## Licença

Distribuído sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Para citar o projeto, use o arquivo [citation.cff](citation.cff).
