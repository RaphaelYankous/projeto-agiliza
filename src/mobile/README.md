# 📱 Módulo Mobile (Aplicação Móvel)

Este diretório contém o código-fonte do aplicativo móvel do projeto **Agiliza**, construído em React Native com Expo (SDK 58) e testado pelo Expo Go.

---

## 🚀 Orientações de Desenvolvimento

Para manter a organização e a qualidade do projeto, garanta que:
1. O app consuma as APIs do módulo [backend](../../src/backend), pelo endereço configurado em `EXPO_PUBLIC_API_URL`.
2. As telas sigam os fluxos descritos em [docs/frontend-mobile.md](../../docs/frontend-mobile.md).
3. Toda entrega seja testada no Expo Go, no celular.

---

## 📁 Estrutura de Pastas (`agiliza/src/`)

```text
src/
├── app/        # Rotas do Expo Router (telas e layouts de navegação)
├── screens/    # Telas da aplicação (login, cadastro, horários, bloqueios de horário, fidelidade e gestão), com os testes ao lado
└── services/   # Comunicação com a API
```

---

## 🛠️ Como Executar a Aplicação

Na aba **Bloqueios** do profissional, o campo de data trata valores inválidos e cancelamento do calendário sem falhar. O componente permite desabilitação no celular e no navegador e evita leitura duplicada do rótulo, assim como o interruptor "Dia inteiro". Toques repetidos na confirmação não enviam remoções simultâneas. Datas passadas seguem a regra atual da API, que não as proíbe.

O cliente possui a aba **Buscar**, com campo para serviço ou salão, ordenação por distância, preço, nome e avaliação, mapa visual, resultados carregados da API de estabelecimentos e link **Detalhes** em cada resultado.

Instalação, configuração do `.env`, execução no Expo Go e no navegador e testes estão no [README do app](agiliza/README.md).
