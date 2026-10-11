# 📦 Módulo de Backend (APIs)

Este diretório deve conter todo o código-fonte da API central e serviços distribuídos do projeto.

---

## 🚀 Orientações de Desenvolvimento

Para manter a organização e a qualidade do projeto, garanta que:
1. Os códigos estejam organizados em camadas limpas (ex: Controllers, Services, Models, Repositories).
2. Não sejam utilizados dados estáticos ou JSONs simulados ("mocado") nas lógicas de resposta, as requisições devem persistir e consultar em seu Banco de Dados distribuído.
3. Seus arquivos de testes unitários ou de integração residam nesta pasta.

## 🛠️ Como Executar a Aplicação (Preencher)

1. **Requisitos Prévios:** Node v26.8.1, mysql/mariadb
2. **Setup do Projeto:** `npm install`
3. **Setup do Banco (com variáveis de ambiente configuradas):** `nest build` -> `npm run db:create` -> `npm run migration:run`
4. **Execução:** `npm run start:dev`
5. **Testes**: `npm run test`

## Testes com Vitest

Execute os comandos abaixo em `src/backend/agiliza-api`, após instalar as dependências:

```bash
# Testes unitários
npm test

# Contratos HTTP (NestJS + Supertest)
npm run test:e2e

# Relatório de cobertura dos testes unitários
npm run test:cov
```

Os testes unitários ficam junto ao código, em arquivos `*.spec.ts`, e validam services,
DTOs, guards e utilitários isoladamente. Dependências externas são substituídas por
mocks do Vitest (`vi.fn()`), enquanto as validações dos DTOs usam `class-validator`.

Os testes de contrato HTTP ficam em `test/`, em arquivos `*.e2e-spec.ts`. Eles montam
uma aplicação Nest de teste, enviam requisições com Supertest e verificam status,
corpos das respostas, validação, autenticação e autorização conforme cada endpoint.
A persistência é simulada, com mocks renovados a cada teste e JWTs assinados com um
segredo exclusivo de teste. Essas suítes não exigem bancos, `.env.test` ou uma API
previamente iniciada.

Para executar um subconjunto, acrescente um filtro ao comando: `npm test -- <filtro>`
ou `npm run test:e2e -- <filtro>`, substituindo `<filtro>` pelo nome ou caminho desejado.

Fixtures, mocks e a criação da aplicação HTTP de teste são compartilhados em
`test/helpers/`. As configurações do Vitest limitam a execução a dois workers para
controlar o consumo de memória à medida que a quantidade de suítes aumenta.

`src/app.setup.ts` centraliza o prefixo, os pipes, o filtro e os interceptors globais,
compartilhados pela aplicação e pelos testes. A configuração `vitest.config.e2e.ts`
usa o compilador TypeScript para preservar os metadados dos decorators utilizados
pelo Nest na injeção de dependências e na identificação dos DTOs.

Constraints, relacionamentos, transações e concorrência em banco real devem ser
verificados em testes de integração com bancos isolados, ainda previstos. A estratégia
e o acompanhamento por módulo estão em
[Estratégia e Relatório de Testes Automatizados](../../docs/backend-apis.md#4-estratégia-e-relatório-de-testes-automatizados).
