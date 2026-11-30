import { create } from 'zustand';
import { applyMove, createInitialBoard, getCaptureSequences, getMovesForPiece, getWinner } from '../game/checkers';
import { jogadorDaPeca } from '../game/Grid';
import { loadSavedGame, saveGame } from '../services/gameApi';
import type { Board, Cell, GameSettings, GameSnapshot, Player, Screen, Score } from '../types/game';

type GameState = {
  screen: Screen;
  grid: Board;
  currentPlayer: Player;
  selectedCell: Cell | null;
  capturePath: Cell[];
  isAnimating: boolean;
  winner: Player | null;
  isFinished: boolean;
  scores: Score;
  round: number;
  settings: GameSettings;
  hasSavedGame: boolean;
  message: string;
  saveGameNow: () => Promise<void>;
  checkSavedGame: () => Promise<void>;
  continueSavedGame: () => Promise<void>;
  startGame: () => void;
  startNextRound: () => void;
  setScreen: (screen: Screen) => void;
  setPlayerName: (player: Player, name: string) => void;
  setHighlightMoves: (enabled: boolean) => void;
  setBoardTheme: (theme: GameSettings['boardTheme']) => void;
  chooseCell: (cell: Cell) => void;
};

const configuracoesIniciais: GameSettings = {
  playerNames: { red: 'Jogador 1', blue: 'Jogador 2' },
  highlightMoves: true,
  boardTheme: 'classic',
};

const placarInicial: Score = { red: 0, blue: 0 };

function outroJogador(jogador: Player): Player {
  return jogador === 'red' ? 'blue' : 'red';
}

function criarSave(state: GameState): GameSnapshot {
  return {
    grid: state.grid,
    currentPlayer: state.currentPlayer,
    scores: state.scores,
    round: state.round,
    winner: state.winner,
    isFinished: state.isFinished,
    settings: state.settings,
    updatedAt: new Date().toISOString(),
  };
}

export const useGameStore = create<GameState>((set, get) => {
  function terminarJogada(grid: Board, jogador: Player): void {
    const vencedor = getWinner(grid, jogador);
    const placar = { ...get().scores };
    if (vencedor) placar[vencedor] += 1;

    set({
      grid,
      currentPlayer: jogador,
      selectedCell: null,
      capturePath: [],
      isAnimating: false,
      winner: vencedor,
      isFinished: Boolean(vencedor),
      scores: placar,
      message: '',
    });
  }

  return {
    screen: 'home',
    grid: createInitialBoard(),
    currentPlayer: 'red',
    selectedCell: null,
    capturePath: [],
    isAnimating: false,
    winner: null,
    isFinished: false,
    scores: { ...placarInicial },
    round: 1,
    settings: configuracoesIniciais,
    hasSavedGame: false,
    message: '',

    setScreen: (screen) => set({ screen, message: '' }),

    setPlayerName: (player, name) =>
      set((state) => ({
        settings: {
          ...state.settings,
          playerNames: { ...state.settings.playerNames, [player]: name },
        },
      })),

    setHighlightMoves: (enabled) =>
      set((state) => ({ settings: { ...state.settings, highlightMoves: enabled } })),

    setBoardTheme: (theme) =>
      set((state) => ({ settings: { ...state.settings, boardTheme: theme } })),

    startGame: () =>
      set({
        screen: 'game',
        grid: createInitialBoard(),
        currentPlayer: 'red',
        selectedCell: null,
        capturePath: [],
        isAnimating: false,
        winner: null,
        isFinished: false,
        scores: { ...placarInicial },
        round: 1,
        message: '',
      }),

    startNextRound: () =>
      set((state) => ({
        screen: 'game',
        grid: createInitialBoard(),
        currentPlayer: 'red',
        selectedCell: null,
        capturePath: [],
        isAnimating: false,
        winner: null,
        isFinished: false,
        round: state.round + 1,
        message: '',
      })),

    chooseCell: (cell) => {
      const state = get();
      if (state.isFinished || state.isAnimating) return;

      if (state.selectedCell) {
        const sequencias = getCaptureSequences(state.grid, state.currentPlayer, state.selectedCell);
        const sequenciaEscolhida = sequencias.find((sequencia) => {
          const ultimaJogada = sequencia[sequencia.length - 1];
          return ultimaJogada.to.row === cell.row && ultimaJogada.to.col === cell.col;
        });

        if (sequenciaEscolhida) {
          const caminho = [sequenciaEscolhida[0].from];
          set({ isAnimating: true, selectedCell: sequenciaEscolhida[0].from, message: '' });

          void (async () => {
            let grid = state.grid;

            for (const jogada of sequenciaEscolhida) {
              await new Promise((resolve) => setTimeout(resolve, 420));
              grid = applyMove(grid, jogada);
              caminho.push(jogada.to);
              set({ grid, selectedCell: jogada.to, capturePath: [...caminho] });
            }

            terminarJogada(grid, outroJogador(state.currentPlayer));
            if (sequenciaEscolhida.length > 1) {
              set({ message: `${sequenciaEscolhida.length} capturas em sequência!`, capturePath: caminho });
            }
          })();
          return;
        }

        // Se há captura, o jogador escolhe uma casa final da sequência.
        if (sequencias.length > 0) return;

        const movimento = getMovesForPiece(state.grid, state.currentPlayer, state.selectedCell)
          .find((item) => item.to.row === cell.row && item.to.col === cell.col);

        if (movimento) {
          const novoGrid = applyMove(state.grid, movimento);
          terminarJogada(novoGrid, outroJogador(state.currentPlayer));
          return;
        }
      }

      const peca = state.grid[cell.row]?.[cell.col];
      if (jogadorDaPeca(peca) !== state.currentPlayer) {
        set({ selectedCell: null, capturePath: [] });
        return;
      }

      const movimentos = getMovesForPiece(state.grid, state.currentPlayer, cell);
      set({ selectedCell: movimentos.length > 0 ? cell : null, capturePath: [], message: '' });
    },

    checkSavedGame: async () => {
      try {
        const saved = await loadSavedGame();
        set({ hasSavedGame: Boolean(saved) });
      } catch {
        set({ hasSavedGame: false });
      }
    },

    continueSavedGame: async () => {
      try {
        const saved = await loadSavedGame();
        if (!saved) {
          set({ hasSavedGame: false, message: 'Nenhuma partida salva foi encontrada.' });
          return;
        }

        set({
          grid: saved.grid,
          currentPlayer: saved.currentPlayer,
          scores: saved.scores,
          round: saved.round,
          winner: saved.winner,
          isFinished: saved.isFinished,
          selectedCell: null,
          capturePath: [],
          isAnimating: false,
          settings: saved.settings || configuracoesIniciais,
          screen: 'game',
          hasSavedGame: true,
          message: 'Partida carregada.',
        });
      } catch (error) {
        set({ message: error instanceof Error ? error.message : 'Não foi possível carregar o jogo.' });
      }
    },

    saveGameNow: async () => {
      try {
        await saveGame(criarSave(get()));
        set({ hasSavedGame: true, message: 'Partida salva.' });
      } catch (error) {
        set({ message: error instanceof Error ? error.message : 'Não foi possível salvar o jogo.' });
      }
    },
  };
});
