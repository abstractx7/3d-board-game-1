import type { Board, Cell, Move, Piece, Player } from '../types/game';

const diagonalDirections = [
  { row: -1, col: -1 },
  { row: -1, col: 1 },
  { row: 1, col: -1 },
  { row: 1, col: 1 },
];

function isInsideBoard(row: number, col: number) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getOtherPlayer(player: Player): Player {
  return player === 'red' ? 'blue' : 'red';
}

export function createInitialBoard(): Board {
  const board: Board = [];

  for (let row = 0; row < 8; row += 1) {
    const newRow: (Piece | null)[] = [];

    for (let col = 0; col < 8; col += 1) {
      const isDarkSquare = (row + col) % 2 === 1;

      if (!isDarkSquare) {
        newRow.push(null);
      } else if (row < 3) {
        newRow.push({ player: 'blue', king: false });
      } else if (row > 4) {
        newRow.push({ player: 'red', king: false });
      } else {
        newRow.push(null);
      }
    }

    board.push(newRow);
  }

  return board;
}

function getCaptureMovesForPiece(board: Board, from: Cell): Move[] {
  const piece = board[from.row][from.col];
  const moves: Move[] = [];
  if (!piece) return moves;

  for (const direction of diagonalDirections) {
    if (!piece.king) {
      const enemyRow = from.row + direction.row;
      const enemyCol = from.col + direction.col;
      const landingRow = from.row + direction.row * 2;
      const landingCol = from.col + direction.col * 2;
      const enemy = board[enemyRow]?.[enemyCol];

      if (
        isInsideBoard(landingRow, landingCol) &&
        enemy?.player === getOtherPlayer(piece.player) &&
        board[landingRow][landingCol] === null
      ) {
        moves.push({
          from,
          to: { row: landingRow, col: landingCol },
          capture: { row: enemyRow, col: enemyCol },
        });
      }
      continue;
    }

    let row = from.row + direction.row;
    let col = from.col + direction.col;
    while (isInsideBoard(row, col) && board[row][col] === null) {
      row += direction.row;
      col += direction.col;
    }

    const enemy = board[row]?.[col];
    const landingRow = row + direction.row;
    const landingCol = col + direction.col;
    if (
      enemy?.player === getOtherPlayer(piece.player) &&
      isInsideBoard(landingRow, landingCol) &&
      board[landingRow][landingCol] === null
    ) {
      moves.push({
        from,
        to: { row: landingRow, col: landingCol },
        capture: { row, col },
      });
    }
  }

  return moves;
}

function getNormalMovesForPiece(board: Board, from: Cell): Move[] {
  const piece = board[from.row][from.col];
  const moves: Move[] = [];
  if (!piece) return moves;

  let directions = diagonalDirections;
  if (!piece.king && piece.player === 'red') {
    directions = diagonalDirections.slice(0, 2);
  } else if (!piece.king && piece.player === 'blue') {
    directions = diagonalDirections.slice(2, 4);
  }

  for (const direction of directions) {
    let row = from.row + direction.row;
    let col = from.col + direction.col;

    while (isInsideBoard(row, col) && board[row][col] === null) {
      moves.push({ from, to: { row, col } });
      if (!piece.king) break;
      row += direction.row;
      col += direction.col;
    }
  }

  return moves;
}
export function getLegalMoves(board: Board, player: Player, chainFrom: Cell | null = null): Move[] {
  const moves: Move[] = [];

  if (chainFrom) {
    return getCaptureMovesForPiece(board, chainFrom);
  }

  // Primeiro procura capturas. Se houver alguma, só elas podem ser jogadas.
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      if (board[row][col]?.player === player) {
        moves.push(...getCaptureMovesForPiece(board, { row, col }));
      }
    }
  }

  if (moves.length > 0) return moves;

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      if (board[row][col]?.player === player) {
        moves.push(...getNormalMovesForPiece(board, { row, col }));
      }
    }
  }

  return moves;
}

export function getMovesForPiece(board: Board, player: Player, from: Cell, chainFrom: Cell | null): Move[] {
  const allMoves = getLegalMoves(board, player, chainFrom);
  return allMoves.filter((move) => move.from.row === from.row && move.from.col === from.col);
}

export function getCaptureSequences(board: Board, player: Player, from: Cell, chainFrom: Cell | null): Move[][] {
  const firstMoves = getMovesForPiece(board, player, from, chainFrom).filter((move) => move.capture);
  const sequences: Move[][] = [];

  function findNextMoves(currentBoard: Board, moves: Move[], sequence: Move[]) {
    for (const move of moves) {
      const nextBoard = applyMove(currentBoard, move);
      const nextMoves = getMovesForPiece(nextBoard, player, move.to, move.to)
        .filter((nextMove) => nextMove.capture);

      if (nextMoves.length === 0) {
        sequences.push([...sequence, move]);
      } else {
        findNextMoves(nextBoard, nextMoves, [...sequence, move]);
      }
    }
  }

  findNextMoves(board, firstMoves, []);
  return sequences;
}

export function applyMove(board: Board, move: Move): Board {
  const nextBoard = board.map((row) => row.slice());
  const piece = nextBoard[move.from.row][move.from.col];

  if (!piece) return nextBoard;

  nextBoard[move.from.row][move.from.col] = null;
  if (move.capture) {
    nextBoard[move.capture.row][move.capture.col] = null;
  }

  const reachedEnd = piece.player === 'red' ? move.to.row === 0 : move.to.row === 7;
  nextBoard[move.to.row][move.to.col] = {
    player: piece.player,
    king: piece.king || reachedEnd,
  };

  return nextBoard;
}

function hasPieces(board: Board, player: Player) {
  for (const row of board) {
    for (const piece of row) {
      if (piece?.player === player) return true;
    }
  }
  return false;
}

export function getWinner(board: Board, playerToMove: Player): Player | null {
  const otherPlayer = getOtherPlayer(playerToMove);

  if (!hasPieces(board, playerToMove)) return otherPlayer;
  if (!hasPieces(board, otherPlayer)) return playerToMove;
  if (getLegalMoves(board, playerToMove).length === 0) return otherPlayer;

  return null;
}
