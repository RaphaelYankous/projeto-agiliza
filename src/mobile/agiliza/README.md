# Agiliza: app mobile

Aplicativo móvel do Agiliza, feito em React Native com Expo (SDK 58), TypeScript e Expo Router. Ele consome a API do backend em `src/backend/agiliza-api`.

## Requisitos

- Node.js 22.13 ou superior, com npm.
- Expo Go no celular, na versão do SDK 58 (App Store ou Google Play).
- Uma conta Expo. O Expo Go do iOS exige login na mesma conta no app e no terminal (`npx expo login`).
- Backend rodando, por padrão na porta 3000. As instruções estão em `src/backend/README.md`.

## Como rodar

```bash
npm install
cp .env.example .env
npm start
```

No `.env`, troque `SEU_IP` pelo IP da máquina na rede Wi-Fi (por exemplo, `http://192.168.0.10:3000/api`). No celular, `localhost` aponta para o próprio aparelho, então o app só alcança a API pelo IP. O celular e a máquina precisam estar na mesma rede.

O `npm start` mostra um QR code. Leia com a câmera (iOS) ou com o Expo Go (Android) para abrir o app.

Depois de alterar o `.env`, reinicie com `npx expo start -c`. O `-c` limpa o cache, e as variáveis só entram no app nesse momento.

## Navegador

O app também abre no navegador, com `npm run web` (ou a tecla `w` no terminal do `npm start`), em `http://localhost:8081`. O backend precisa aceitar essa origem: inclua `http://localhost:8081` no `CORS_ORIGIN` do backend, separado por vírgula das outras origens.

O navegador serve de apoio ao desenvolvimento. Algumas bibliotecas não funcionam nele, então toda entrega precisa ser testada no Expo Go, no celular. No navegador, o token da sessão fica no `localStorage`, e não no armazenamento seguro do celular.

| Comando | O que faz |
|---------|-----------|
| `npm start` | Servidor de desenvolvimento (Metro) com QR code para o Expo Go |
| `npm run web` | Abre o app no navegador |
| `npm run android` | Abre no Android (emulador ou aparelho conectado) |
| `npm run ios` | Abre no simulador do iOS (só no macOS) |
| `npm run lint` | Verifica o padrão de código (ESLint) |
| `npm run typecheck` | Confere os tipos do TypeScript |
| `npm test` | Roda os testes uma vez (Jest) |
| `npm run test:watch` | Roda os testes de novo a cada alteração |

## Testes

A revisão da tela **Bloqueios** inclui testes para cancelamento do seletor nativo sem data, valor inválido com fallback para hoje, conversão ISO local compartilhada, acessibilidade dos rótulos, campo de data desabilitado no celular/navegador, foco e hover no navegador e remoções repetidas enquanto o pedido está em andamento. O app mantém a regra atual da API, sem proibir datas anteriores a hoje.

Os testes usam Jest (com o preset `jest-expo`) e React Native Testing Library. A API é simulada com `jest.mock`, então não é preciso subir o backend. O `jest.config.js` liga o React Compiler nos testes, como o Metro faz no app, para que os testes rodem o mesmo código compilado que vai para o celular. Cada teste fica ao lado do arquivo testado, com o sufixo `.spec.tsx`. Arquivos de teste nunca ficam em `src/app/`, porque o Expo Router trata todo arquivo dessa pasta como tela.

## Tela Buscar

A aba **Buscar** do cliente fica no menu inferior e apresenta busca por serviço ou salão, ordenação por distância, preço, nome ou avaliação, mapa visual com os estabelecimentos próximos e a lista carregada por `GET /api/estabelecimentos/busca`. Cada resultado oferece o link **Detalhes**, que abre a tela de detalhes do estabelecimento. A busca usa `EXPO_PUBLIC_API_URL` e a tela pode ser acessada pela rota `/cliente/busca`.

## Meus agendamentos

A aba **Agenda** do cliente (`/cliente/agenda`) fica no menu inferior e mostra o título "Meus agendamentos" no cabeçalho navy. Ela consulta `GET /api/agendamentos/meus` e `GET /api/avaliacoes/cliente/minhas`, separa as marcações nas abas **Próximos** (agendamentos pendentes antes do início, ordenados do mais próximo ao mais distante) e **Histórico** (demais agendamentos, do mais recente ao mais antigo) usando `SeletorSegmentado` e exibe cards com estabelecimento, pílula de status (`pendente`, `concluído`, `cancelado` ou `não compareceu`), data e horário formatados, serviço e profissional. Agendamentos em **Próximos** oferecem a opção **Cancelar**, com confirmação via `PainelConfirmacao` e requisição autenticada `DELETE /api/agendamentos/:id`. Atendimentos concluídos no **Histórico** exibem o botão **Avaliar** ou o selo **Avaliado**, abrindo `/cliente/agendamentos/:id/avaliar`. A tela recarrega ao voltar à aba e por *pull-to-refresh*.

## Avaliação de atendimento

A tela **Avaliar atendimento** (`/cliente/agendamentos/:id/avaliar`) abre em pilha para o cliente logado, com cabeçalho navy contendo botão de voltar e o título "Avaliar atendimento". Ela consulta `GET /api/agendamentos/meus` e `GET /api/avaliacoes/cliente/minhas`, exibe o card superior com o estabelecimento, o serviço, a data e o profissional, o seletor interativo de 5 estrelas (`SeletorEstrelas`), o comentário opcional multilinhas de até 500 caracteres, o anexo quadrado "+ foto" (`AnexoFoto`, com câmera ou galeria) e o botão "Enviar avaliação" fixo na base. O envio usa `POST /api/avaliacoes/agendamento/:agendamentoId` em `multipart/form-data`. Atendimentos já avaliados exibem nota, comentário e a foto privada obtida por `GET /api/avaliacoes/agendamento/:agendamentoId/foto`.

## Perfil do profissional

As iniciais ignoram espaços nas pontas do nome/sobrenome, e a contagem usa "1 avaliação" no singular. Os alertas de carga distinguem falha de conexão sem resposta, acesso negado (`403`), conta sem vínculo (`404`) e demais falhas do servidor, sem expor mensagens internas.

A aba **Perfil** do profissional (`/profissional/perfil`) segue as informações e ações do web: foto ou iniciais, nome completo, função, estabelecimento, média e quantidade de avaliações. **Meus serviços** abre o catálogo com preços em reais e duração em minutos, somente para consulta; **Avaliações recebidas** abre notas e comentários. Apenas uma dessas seções fica aberta por vez.

**Editar nome** abre um formulário adaptado ao teclado, com nome e sobrenome obrigatórios (até 100 caracteres cada). A foto pode ser adicionada ou alterada pela câmera/galeria, usando o mesmo tratamento de imagem dos cadastros, e removida após confirmação. As ações usam `GET/PATCH /api/meu-perfil-profissional`, `GET /api/meu-perfil-profissional/avaliacoes` e `PATCH/DELETE /api/meu-perfil-profissional/foto`, com a sessão autenticada. O perfil recarrega ao ganhar foco ou ao puxar a tela para baixo, preservando os dados existentes quando uma recarga falha. A falha das avaliações não bloqueia o restante da conta. **Sair** encerra a sessão e volta ao login.

Os testes ao lado da tela, dos componentes e do serviço cobrem consulta, edição, foto, estados vazios, falhas e recuperação. Para conferir no Expo Go, entre como profissional vinculado, abra **Perfil**, teste nome e foto, consulte serviços e avaliações e confira a persistência ao sair e voltar à aba.

## Estrutura

```text
src/
├── app/        # Rotas (Expo Router): cada arquivo é uma tela, e _layout.tsx define a navegação
│   ├── (publico)/   # Telas sem login
│   └── (logado)/    # Telas que exigem login
├── contexts/   # Estado compartilhado entre as telas, como a sessão do usuário (AuthProvider e useAuth)
├── components/ # Componentes reutilizáveis (campo de texto, de hora e de data, interruptor, botão, alerta, ícone, layout das telas sem login)
├── hooks/      # Hooks compartilhados entre telas, como a carga com recarga ao ganhar foco e ao puxar a lista e a rolagem até o primeiro erro de um formulário
├── screens/    # Telas, importadas pelos arquivos de rota, com os testes ao lado (horários, bloqueios de horário, fidelidade e gestão)
├── services/   # Comunicação com a API (axios), leitura do token e armazenamento do token no aparelho
├── styles/     # Tema: cores, fontes, tamanhos, espaçamentos e raios, iguais aos do web
├── testes/     # Funções de apoio aos testes, como a criação de tokens
└── utils/      # Funções de apoio, como as validações dos formulários e a formatação de preços e datas
```
