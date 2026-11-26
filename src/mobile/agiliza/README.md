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

### Mapa no mobile

A tela **Buscar** usa `react-native-maps` no Android e iOS, com marcadores baseados nas coordenadas dos estabelecimentos. A biblioteca é compatível com o Expo Go no SDK 58, portanto não é necessário configurar uma chave para testar no Expo Go. Para um build de produção usando Google Maps, configure a chave conforme a documentação do Expo e gere um novo build nativo.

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

Os testes usam Jest (com o preset `jest-expo`) e React Native Testing Library. A API é simulada com `jest.mock`, então não é preciso subir o backend. Cada teste fica ao lado do arquivo testado, com o sufixo `.spec.tsx`. Arquivos de teste nunca ficam em `src/app/`, porque o Expo Router trata todo arquivo dessa pasta como tela.

## Escolha de horário

A rota `/cliente/horarios` mostra o funcionamento do estabelecimento, os dias da semana, os horários livres e indisponíveis do profissional para o serviço selecionado. Recebe `estabelecimentoId`, `profissionalId`, `servicoId`, `servicoNome`, `profissionalNome` e, opcionalmente, `duracao` como parâmetros de rota. Usa `GET /api/estabelecimentos/{id}`, `GET /api/profissionais/{profissionalId}/horarios-disponiveis?data={data}&servicoId={servicoId}` e `POST /api/agendamentos` para reservar o horário confirmado. O botão de confirmação permanece fixo na base e fica desabilitado até a escolha de um slot disponível.

Tocar novamente no dia selecionado mantém os horários carregados e a escolha atual. A tela avisa quando não há horários disponíveis, mostra o motivo de uma recusa da API e confirma a reserva no rodapé, tanto no celular quanto no navegador.

## Estrutura

```text
src/
├── app/        # Rotas (Expo Router): cada arquivo é uma tela, e _layout.tsx define a navegação
│   ├── (publico)/   # Telas sem login
│   └── (logado)/    # Telas que exigem login
├── contexts/   # Estado compartilhado entre as telas, como a sessão do usuário (AuthProvider e useAuth)
├── components/ # Componentes reutilizáveis (campo de texto, de hora e de data, interruptor, botão, alerta, ícone, etiqueta, atalho, cartão de indicador, layout das telas sem login)
├── hooks/      # Hooks compartilhados entre telas, como a carga com recarga ao ganhar foco e ao puxar a lista e a rolagem até o primeiro erro de um formulário
├── screens/    # Telas, importadas pelos arquivos de rota, com os testes ao lado (horários, bloqueios de horário, fidelidade, painel e gestão)
├── services/   # Comunicação com a API (axios), leitura do token e armazenamento do token no aparelho
├── styles/     # Tema: cores, fontes, tamanhos, espaçamentos e raios, iguais aos do web
├── testes/     # Funções de apoio aos testes, como a criação de tokens
└── utils/      # Funções de apoio, como as validações dos formulários e a formatação de preços e datas
```
