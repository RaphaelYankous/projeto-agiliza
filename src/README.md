# 📦 Repositório de Código-Fonte: Aplicação Distribuída

Este diretório centraliza o código-fonte desenvolvido pelo grupo, organizado por camadas e plataformas. Mantenha essa estrutura para garantir clareza e organização do projeto.

---

## 📂 Organização dos Diretórios do Sistema

O código do projeto foi dividido em três frentes de desenvolvimento:

### 1. [Backend (APIs & Web Services)](backend/)
* **Escopo**: API Central da aplicação desenvolvida pela equipe. É aqui que reside a lógica de negócios distribuída, regras de segurança (comunicações JWT/Auth), persistência e consulta a bancos de dados lógicos (Postgres, MongoDB, Redis).
* **Módulo do Microfundamento**: APIs e Web Services.

### 2. [Frontend (Aplicação Web)](frontend/)
* **Escopo**: Interface Web responsiva para navegação do usuário em microcomputadores e dispositivos compatíveis. Desenvolvida em linguagens dinâmicas / frameworks SPA (React, Vue, SPA puro).
* **Módulo do Microfundamento**: Recuperação de Informação na Web e Redes Sociais.

### 3. [Mobile (Aplicação Móvel)](mobile/)
* **Escopo**: Interface nativa ou híbrida para smartphones (desenvolvido em React Native via Expo, Flutter, entre outros). Contempla usabilidade touch, responsividade móvel e uso de recursos físicos locais.
* **Módulo do Microfundamento**: Desenvolvimento de Aplicações Móveis.

---

## 🛠️ Instruções para Execução Prática

Alunos, criem os documentos de instruções locais em formato README dentro de cada subpasta (`backend/`, `frontend/`, `mobile/`) detalhando:
1. Como instalar localmente as dependências (ex: `npm install`, `dotnet restore`).
2. Como configurar as variáveis de ambiente necessárias.
3. Como rodar a aplicação em ambiente de desenvolvimento.
4. Como executar a suíte de testes automatizados locais.

### Testes do backend com Vitest

Execute em `src/backend/agiliza-api`:

```bash
npm test
npm run test:e2e
```

O backend utiliza Vitest para os testes unitários e Supertest para os contratos HTTP.
Veja a organização das suítes e as opções de execução nas
[instruções do backend](backend/README.md#testes-com-vitest).

### Testes do frontend com Vitest

Execute em `src/frontend/agiliza`:

```bash
npm test
npm run test:coverage
```

O frontend utiliza Vitest e React Testing Library, com a API simulada pelo MSW, então não precisa do backend rodando.
Veja a estratégia e a tabela de cobertura na
[seção 4 da documentação do frontend](../docs/frontend-web.md#4-estratégia-e-relatório-de-testes-web).

### Dados de demonstração

Para ver o painel, as avaliações e a agenda cheios, popule o banco local (depois das migrações) em `src/backend/agiliza-api`:

```bash
node scripts/seed-demo.mjs
```

O script cria 4 estabelecimentos (cabelo, barba, unhas e estética) em Belo Horizonte, com equipe, serviços, cerca de 90 dias de agendamentos, avaliações com respostas, favoritos, pontos de fidelidade e notificações. Todas as contas usam a senha `Demo@1234`:

| Perfil | E-mail |
| :--- | :--- |
| Gestor | `marina@demo.agiliza.com`, `ricardo@demo.agiliza.com`, `larissa@demo.agiliza.com`, `sofia@demo.agiliza.com` |
| Profissional | `marina.prof1@demo.agiliza.com` (troque o prefixo pelo do gestor e o número da pessoa) |
| Cliente | `cliente1@demo.agiliza.com` até `cliente12@demo.agiliza.com` |

Rodar de novo não duplica nada: se as contas de demonstração já existem, o script só avisa e sai.

### Testes no Windows

Rode os testes (Vitest no web, Jest no mobile) a partir de um terminal que abra a pasta com a letra do disco em maiúscula, como o PowerShell (`C:\...`). Pelo Git Bash integrado ao VS Code o caminho pode chegar como `c:\...`, e o Jest e o Vitest passam a tratar o mesmo arquivo como dois módulos diferentes (mocks ignorados, duas cópias do React).

### Atualizar o banco depois de puxar o código

Novas colunas e tabelas (lembretes, categoria do estabelecimento e favoritos) chegam por migração. Execute em `src/backend/agiliza-api`:

```bash
npm run migration:run
```
