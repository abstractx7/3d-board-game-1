import { create } from 'zustand';
import { applyMove, createInitialBoard, getMovesForPiece, getWinner } from '../game/checkers';
import { loadSavedGame, saveGame } from '../services/gameApi';
import type { Board, Cell, GameSettings, GameSnapshot, Move, Player, Screen, Score } from '../types/game';

type GameState = {
  screen: Screen;
  board: Board;
  currentPlayer: Player;
  selectedCell: Cell | null;
  chainFrom: Cell | null;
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

const defaultSettings: GameSettings = {
  playerNames: { red: 'Jogador 1', blue: 'Jogador 2' },
  highlightMoves: true,
  boardTheme: 'classic',
};

const emptyScore: Score = { red: 0, blue: 0 };

function makeSnapshot(state: GameState): GameSnapshot {
  return {
    board: state.board,
    currentPlayer: state.currentPlayer,
    scores: state.scores,
    round: state.round,
    winner: state.winner,
    isFinished: state.isFinished,
    chainFrom: state.chainFrom,
    settings: state.settings,
    updatedAt: new Date().toISOString(),
  };
}

function otherPlayer(player: Player): Player {
  return player === 'red' ? 'blue' : 'red';
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'home',
  board: createInitialBoard(),
  currentPlayer: 'red',
  selectedCell: null,
  chainFrom: null,
  winner: null,
  isFinished: false,
  scores: { ...emptyScore },
  round: 1,
  settings: defaultSettings,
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
      board: createInitialBoard(),
      currentPlayer: 'red',
      selectedCell: null,
      chainFrom: null,
      winner: null,
      isFinished: false,
      scores: { ...emptyScore },
      round: 1,
      message: '',
    }),

  startNextRound: () =>
    set((state) => ({
      screen: 'game',
      board: createInitialBoard(),
      currentPlayer: 'red',
      selectedCell: null,
      chainFrom: null,
      winner: null,
      isFinished: false,
      round: state.round + 1,
      message: '',
    })),

  chooseCell: (cell) => {
    const state = get();
    if (state.isFinished) return;

    const selectedMove = state.selectedCell
      ? getMovesForPiece(state.board, state.currentPlayer, state.selectedCell, state.chainFrom)
          .find((move) => move.to.row === cell.row && move.to.col === cell.col)
      : undefined;

    if (selectedMove) {
      const nextBoard = applyMove(state.board, selectedMove);
      let nextPlayer = state.currentPlayer;
      let nextChain: Cell | null = null;

      if (selectedMove.capture) {
        const moreCaptures = getMovesForPiece(nextBoard, state.currentPlayer, selectedMove.to, selectedMove.to)
          .filter((move) => move.capture);
        if (moreCaptures.length > 0) nextChain = selectedMove.to;
      }

      if (!nextChain) nextPlayer = otherPlayer(state.currentPlayer);
      const winner = getWinner(nextBoard, nextPlayer);
      const nextScores = { ...state.scores };
      if (winner) nextScores[winner] += 1;

      set({
        board: nextBoard,
        currentPlayer: nextPlayer,
        selectedCell: nextChain,
        chainFrom: nextChain,
        winner,
        isFinished: Boolean(winner),
        scores: nextScores,
      });
      return;
    }

    if (state.chainFrom) return;
    const piece = state.board[cell.row]?.[cell.col];
    if (!piece || piece.player !== state.currentPlayer) {
      set({ selectedCell: null });
      return;
    }

    const moves: Move[] = getMovesForPiece(state.board, state.currentPlayer, cell, null);
    set({ selectedCell: moves.length > 0 ? cell : null });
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
        board: saved.board,
        currentPlayer: saved.currentPlayer,
        scores: saved.scores,
        round: saved.round,
        winner: saved.winner,
        isFinished: saved.isFinished,
        chainFrom: saved.chainFrom,
        selectedCell: saved.chainFrom,
        settings: saved.settings,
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
      await saveGame(makeSnapshot(get()));
      set({ hasSavedGame: true, message: 'Partida salva.' });
    } catch (error) {
      set({ message: error instanceof Error ? error.message : 'Não foi possível salvar o jogo.' });
    }
  },
}));
