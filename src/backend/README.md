# 📦 Módulo de Backend (APIs)

Este diretório deve conter todo o código-fonte da API central e serviços distribuídos do projeto.

---

## 🚀 Orientações de Desenvolvimento

Para manter a organização e a qualidade do projeto, garanta que:
1. Os códigos estejam organizados em camadas limpas (ex: Controllers, Services, Models, Repositories).
2. Não sejam utilizados dados estáticos ou JSONs simulados ("mocado") nas lógicas de resposta, as requisições devem persistir e consultar em seu Banco de Dados distribuído.
3. Seus arquivos de testes unitários ou de integração residam nesta pasta.

## 🛠️ Como Executar a Aplicação

### Com Docker (mais simples)

Na raiz do repositório, `docker compose up --build` sobe MySQL 8, MongoDB 7 e a API em
`http://localhost:3000/api`, aplicando as migrations pendentes antes de iniciar.
`GET /api/health` responde 200 quando a API e os dois bancos estão de pé.

### Sem Docker

1. **Requisitos:** Node 22.22+ ou 24, MySQL 8 e MongoDB 7.
2. **Dependências:** `npm install` (em `src/backend/agiliza-api`).
3. **Variáveis de ambiente:** copie `src/config/development.env.example` para
   `src/config/development.env` e ajuste. Outro arquivo pode ser indicado com `ENV_FILE`.
4. **Banco:** `npm run build` → `npm run db:create` → `npm run migration:run`
   (as migrations rodam a partir de `dist/`, por isso o build vem antes).
5. **Execução:** `npm run start:dev`. A documentação interativa fica em
   `http://localhost:3000/swagger` (desligada quando `NODE_ENV=production`).

### Variáveis de ambiente

| Variável | Obrigatória | Para quê |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` | sim | MySQL |
| `MONGODB_URI` | sim | MongoDB (avaliações) |
| `JWT_SECRET` | sim | Assinatura dos tokens; use um valor longo e aleatório |
| `FRONTEND_URL` | em produção | Links enviados por e-mail |
| `CORS_ORIGIN` | não | Origens do front liberadas, separadas por vírgula |
| `SENDGRID_API_KEY`, `SENDGRID_FROM` | não | Envio de e-mails; sem elas os e-mails só vão para o log |
| `PORT` | não | Porta da API (padrão 3000) |
| `TRUST_PROXY` | não | Número de proxies na frente da API, para o rate limit ver o IP real |

### Segurança

- Rate limit por IP: 120 requisições por minuto em geral e 5 por minuto em login,
  recuperação de senha e cadastros.
- Trocar ou redefinir a senha encerra as sessões abertas (o JWT carrega uma versão
  conferida a cada requisição).
- O log de requisições registra só método, caminho, status e duração.

### CORS (acesso pelo front web)

A API só aceita chamadas do navegador vindas das origens listadas em `CORS_ORIGIN`
(em `src/config/development.env`, separadas por vírgula). Sem a variável, o padrão é
`http://localhost:5173`, a porta do front em `npm run dev`.

```env
CORS_ORIGIN=http://localhost:5173
```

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

Para executar um subconjunto, acrescente um filtro ao comando: `npm test -- <caminho>` ou `npm run test:e2e -- <caminho>`, substituindo `<caminho>` pelo nome ou caminho desejado.

A estratégia e o acompanhamento por módulo estão em [Estratégia e Relatório de Testes Automatizados](../../docs/backend-apis.md#4-estratégia-e-relatório-de-testes-automatizados).
