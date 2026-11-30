# Frontend — GRK Checkers

Aplicativo Expo em React Native e TypeScript.

## Executar no PC

Abra dois terminais na pasta principal do projeto:

**Terminal 1 — API Node**

```powershell
cd backend
npm start
```

**Terminal 2 — aplicativo**

```powershell
cd frontend
npm install
npm.cmd run web
```

A API usa `http://localhost:3334/api` por padrão. O app web usa o mesmo componente React Native do jogo. Para Android, configure `EXPO_PUBLIC_API_URL` com o IP local do computador.

## Organização do código

- `src/game/Grid.ts`: matriz 8×8 e operações simples com as casas.
- `src/game/checkers.ts`: regras de movimento e captura.
- `src/store/gameStore.ts`: dados e funções globais do Zustand.
- `src/components/GameBoard.tsx`: desenha o grid recebido do estado.
- `src/screens`: tela inicial, jogo e configurações.
- `src/services/gameApi.ts`: salvar e carregar a partida pela API Node.