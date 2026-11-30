# Documentação do jogo

## Visão geral

GRK Checkers é uma partida local de damas para duas pessoas. O jogo usa React Native/Expo, TypeScript e Zustand. O backend Node salva e carrega o estado atual da partida em JSON.

## Grid e lógica do jogo

A lógica está separada da tela:

- `src/game/Grid.ts` cria e altera uma matriz comum de números.
- `src/game/checkers.ts` usa os números do grid para iniciar o tabuleiro e calcular movimentos e capturas.
- `src/components/GameBoard.tsx` recebe o grid e desenha cada linha e cada casa com `map`.

O grid tem 8 linhas e 8 colunas. Cada casa guarda um número:

| Valor | Conteúdo |
|---:|---|
| `0` | Casa vazia |
| `1` | Peça vermelha |
| `2` | Peça azul |
| `3` | Dama vermelha |
| `4` | Dama azul |

Por exemplo, `grid[0][0]` é a casa do canto superior esquerdo. Para mover uma peça, a lógica copia as linhas, limpa a casa de origem e coloca o valor da peça na casa de destino. A cópia cria uma matriz nova para o React perceber a mudança.

## Estado do jogo

`src/store/gameStore.ts` usa Zustand para guardar o grid, o jogador da vez, a casa selecionada, o placar, a rodada, as configurações e as mensagens. As funções de iniciar, selecionar uma casa, mover, salvar e carregar ficam junto com esses valores no estado global.

As telas leem do Zustand apenas os valores de que precisam. Assim, os componentes não precisam repassar cada função e variável uns aos outros.

## Regras desta versão

1. Peças comuns movem uma casa diagonal para frente.
2. Capturas são obrigatórias e podem acontecer nas quatro diagonais.
3. O jogador escolhe a casa final da sequência; cada captura aparece em ordem, com uma pequena pausa.
4. A dama pode mover quantas casas vazias quiser na diagonal. Ao capturar, termina na casa vazia imediatamente após a peça adversária.
5. A peça vira dama ao chegar ao outro lado do tabuleiro.
6. A partida termina quando o outro jogador fica sem peças ou sem movimentos. O placar é preservado ao iniciar a próxima rodada.

## Salvamento

O frontend envia o grid e os dados da partida para a API Node. A API guarda um arquivo JSON em `backend/data/games.json`.

Veja o [README do backend](../../backend/README.md) para iniciar a API. O frontend permite configurar o endereço com `EXPO_PUBLIC_API_URL`.