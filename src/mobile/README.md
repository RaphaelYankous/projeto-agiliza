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

O cliente possui a aba **Buscar**, com campo para serviço ou salão, ordenação por distância, preço, nome e avaliação, mapa visual, resultados carregados da API de estabelecimentos e link **Detalhes** em cada resultado, além da tela **Avaliar atendimento** (`/cliente/agendamentos/:id/avaliar`), com resumo do estabelecimento e serviço, classificação de 1 a 5 estrelas, comentário opcional multilinhas, anexo de foto pela câmera ou galeria e envio autenticado para a API de avaliações.

O profissional possui o **Perfil profissional**, adaptado do web: foto ou iniciais, edição de nome e sobrenome, função e estabelecimento, média de avaliações, serviços com preços e duração e comentários recebidos. A foto é escolhida pela câmera/galeria e removida com confirmação. Os serviços são apenas consultados; a edição pertence ao gestor. A tela usa a API autenticada, tem recarga ao voltar à aba ou puxar para baixo, trata falhas sem perder os dados já carregados e permite encerrar a sessão.

O perfil ignora espaços nas pontas dos nomes ao gerar iniciais, usa o singular para uma avaliação e diferencia alertas de conexão, permissão, vínculo e falha do servidor.

O gestor possui o **Painel**, adaptado do painel web: título com o nome do estabelecimento, selo de aberto ou fechado, endereço, telefone, horário, contagens de serviços e profissionais, os quatro indicadores do resumo do mês e a seção **Gestão**, com o atalho **Profissionais** e os atalhos **Dados do estabelecimento** e **Fotos do estabelecimento** marcados como "Em breve". A tela recarrega ao voltar à aba ou puxar para baixo, trata a falha da primeira carga com "Tentar novamente" e orienta o gestor sem estabelecimento.

Instalação, configuração do `.env`, execução no Expo Go e no navegador e testes estão no [README do app](agiliza/README.md).
