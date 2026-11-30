export type Player = 'red' | 'blue';
export type Screen = 'home' | 'game' | 'settings';
export type BoardTheme = 'classic' | 'wood';

export type Piece = {
  player: Player;
  king: boolean;
};

export type Cell = {
  row: number;
  col: number;
};

export type Move = {
  from: Cell;
  to: Cell;
  capture?: Cell;
};

export type Board = (Piece | null)[][];

export type Score = Record<Player, number>;

export type GameSettings = {
  playerNames: Record<Player, string>;
  highlightMoves: boolean;
  boardTheme: BoardTheme;
};

export type GameSnapshot = {
  board: Board;
  currentPlayer: Player;
  scores: Score;
  round: number;
  winner: Player | null;
  isFinished: boolean;
  chainFrom: Cell | null;
  settings: GameSettings;
  updatedAt: string;
  savedAt?: string;
};
