# Agiliza

`CURSO: Analise e Desenvolvimento de Sistemas`

`DISCIPLINA: Projeto - Desenvolvimento de uma Aplicação Distribuída`

`EIXO: 4`

Descrever resumidamente, em um ou dois parágrafos, o projeto que está sendo desenvolvido.

## Integrantes

* [João Pedro Lopes da Silva](docs/atas/aluno1.md)
* [Raphael Yankous Machado Clemente](docs/atas/aluno2.md)
* [Kelven Rodrigues da Silva](docs/atas/aluno3.md)
* [Leticia Beatriz da Silva](docs/atas/aluno4.md)
* [Pedro Ivo Dias Ferreira da Silva](docs/atas/aluno5.md)
* [Vinícius Claret Nunes](docs/atas/aluno6.md)
* [Julio de Oliveira Nascimento](docs/atas/aluno7.md)

## Orientador

* Kleber Jacques Ferreira de Souza

# Planejamento

| Etapa         | Atividades (Documentação) | Painel de Feedback e Avaliação |
|  :----:   | ----------- | :---: |
| **ETAPA 1**   | [Documentação de Contexto](docs/contexto.md) | [🔍 Ver Feedback 1](docs/feedback/etapa1.md) |
| **ETAPA 2**   | [APIs, Web Services e Persistência](docs/backend-apis.md) | [🔍 Ver Feedback 2](docs/feedback/etapa2.md) |
| **ETAPA 3**   | [Interface Web Responsiva](docs/frontend-web.md) | [🔍 Ver Feedback 3](docs/feedback/etapa3.md) |
| **ETAPA 4**   | [Interface Móvel Integrada](docs/frontend-mobile.md) | [🔍 Ver Feedback 4](docs/feedback/etapa4.md) |
| **ETAPA 5**   | [Apresentação e Checklist Final](presentation/README.md) | *Consolidado Final* |

## Instruções de utilização

O Agiliza tem três partes: a API (NestJS, com MySQL e MongoDB), o front web (React + Vite) e o app (Expo). Para rodar localmente:

1. **API e bancos com Docker** (na raiz do repositório):

   ```bash
   docker compose up --build
   ```

   Sobe MySQL, MongoDB e a API em `http://localhost:3000/api`, aplicando as migrations. Para conferir: `http://localhost:3000/api/health`.
   Sem Docker, siga as [instruções do backend](src/backend/README.md).

2. **Front web** (em `src/frontend/agiliza`):

   ```bash
   cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
   npm install
   npm run dev            # http://localhost:5173
   ```

3. **App mobile** (em `src/mobile/agiliza`):

   ```bash
   cp .env.example .env   # EXPO_PUBLIC_API_URL=http://<IP do seu computador>:3000/api
   npm install
   npx expo start
   ```

   No celular, use o IP da sua máquina na rede local, não `localhost`.

Cada push e pull request roda lint, testes e build das três partes no GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

# Código

<li><a href="src/README.md"> Código Fonte</a></li>

# Apresentação

<li><a href="presentation/README.md"> Apresentação da solução</a></li>
