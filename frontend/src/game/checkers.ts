import type { Board, Cell, Move, Player } from '../types/game';
import Grid, { PECA_AZUL, PECA_VERMELHA, VAZIA, ehDama, jogadorDaPeca, virarDama } from './Grid';

const diagonais = [
  { linha: -1, coluna: -1 },
  { linha: -1, coluna: 1 },
  { linha: 1, coluna: -1 },
  { linha: 1, coluna: 1 },
];

function estaNoTabuleiro(linha: number, coluna: number): boolean {
  return linha >= 0 && linha < 8 && coluna >= 0 && coluna < 8;
}

function outroJogador(jogador: Player): Player {
  return jogador === 'red' ? 'blue' : 'red';
}

export function createInitialBoard(): Board {
  const tabuleiro = new Grid(8, 8);

  for (let linha = 0; linha < 8; linha += 1) {
    for (let coluna = 0; coluna < 8; coluna += 1) {
      const casaEscura = (linha + coluna) % 2 === 1;

      if (casaEscura && linha < 3) {
        tabuleiro.transformarCasa(linha, coluna, PECA_AZUL);
      } else if (casaEscura && linha > 4) {
        tabuleiro.transformarCasa(linha, coluna, PECA_VERMELHA);
      }
    }
  }

  return tabuleiro.grid;
}

function encontrarCapturas(tabuleiro: Board, origem: Cell): Move[] {
  const peca = tabuleiro[origem.row][origem.col];
  const jogador = jogadorDaPeca(peca);
  const capturas: Move[] = [];
  if (!jogador) return capturas;

  for (const direcao of diagonais) {
    if (!ehDama(peca)) {
      const linhaPeca = origem.row + direcao.linha;
      const colunaPeca = origem.col + direcao.coluna;
      const linhaDestino = origem.row + direcao.linha * 2;
      const colunaDestino = origem.col + direcao.coluna * 2;
      const pecaAdversaria = tabuleiro[linhaPeca]?.[colunaPeca];

      if (
        pecaAdversaria !== undefined &&
        jogadorDaPeca(pecaAdversaria) === outroJogador(jogador) &&
        estaNoTabuleiro(linhaDestino, colunaDestino) &&
        tabuleiro[linhaDestino][colunaDestino] === VAZIA
      ) {
        capturas.push({
          from: origem,
          to: { row: linhaDestino, col: colunaDestino },
          capture: { row: linhaPeca, col: colunaPeca },
        });
      }
      continue;
    }

    let linhaPeca = origem.row + direcao.linha;
    let colunaPeca = origem.col + direcao.coluna;

    while (
      estaNoTabuleiro(linhaPeca, colunaPeca) &&
      tabuleiro[linhaPeca][colunaPeca] === VAZIA
    ) {
      linhaPeca += direcao.linha;
      colunaPeca += direcao.coluna;
    }

    const pecaAdversaria = tabuleiro[linhaPeca]?.[colunaPeca];
    const linhaDestino = linhaPeca + direcao.linha;
    const colunaDestino = colunaPeca + direcao.coluna;

    if (
      pecaAdversaria !== undefined &&
      jogadorDaPeca(pecaAdversaria) === outroJogador(jogador) &&
      estaNoTabuleiro(linhaDestino, colunaDestino) &&
      tabuleiro[linhaDestino][colunaDestino] === VAZIA
    ) {
      capturas.push({
        from: origem,
        to: { row: linhaDestino, col: colunaDestino },
        capture: { row: linhaPeca, col: colunaPeca },
      });
    }
  }

  return capturas;
}

function encontrarMovimentosSimples(tabuleiro: Board, origem: Cell): Move[] {
  const peca = tabuleiro[origem.row][origem.col];
  const jogador = jogadorDaPeca(peca);
  const movimentos: Move[] = [];
  if (!jogador) return movimentos;

  let direcoes = diagonais;
  if (!ehDama(peca) && jogador === 'red') direcoes = diagonais.slice(0, 2);
  if (!ehDama(peca) && jogador === 'blue') direcoes = diagonais.slice(2, 4);

  for (const direcao of direcoes) {
    let linha = origem.row + direcao.linha;
    let coluna = origem.col + direcao.coluna;

    while (estaNoTabuleiro(linha, coluna) && tabuleiro[linha][coluna] === VAZIA) {
      movimentos.push({ from: origem, to: { row: linha, col: coluna } });
      if (!ehDama(peca)) break;
      linha += direcao.linha;
      coluna += direcao.coluna;
    }
  }

  return movimentos;
}

export function getLegalMoves(tabuleiro: Board, jogador: Player, continuarDe: Cell | null = null): Move[] {
  if (continuarDe) return encontrarCapturas(tabuleiro, continuarDe);

  const capturas: Move[] = [];
  for (let linha = 0; linha < 8; linha += 1) {
    for (let coluna = 0; coluna < 8; coluna += 1) {
      if (jogadorDaPeca(tabuleiro[linha][coluna]) === jogador) {
        capturas.push(...encontrarCapturas(tabuleiro, { row: linha, col: coluna }));
      }
    }
  }

  if (capturas.length > 0) return capturas;

  const movimentos: Move[] = [];
  for (let linha = 0; linha < 8; linha += 1) {
    for (let coluna = 0; coluna < 8; coluna += 1) {
      if (jogadorDaPeca(tabuleiro[linha][coluna]) === jogador) {
        movimentos.push(...encontrarMovimentosSimples(tabuleiro, { row: linha, col: coluna }));
      }
    }
  }
  return movimentos;
}

export function getMovesForPiece(
  tabuleiro: Board,
  jogador: Player,
  origem: Cell,
  continuarDe: Cell | null = null,
): Move[] {
  const movimentos = getLegalMoves(tabuleiro, jogador, continuarDe);
  return movimentos.filter((movimento) =>
    movimento.from.row === origem.row && movimento.from.col === origem.col,
  );
}

export function getCaptureSequences(
  tabuleiro: Board,
  jogador: Player,
  origem: Cell,
  continuarDe: Cell | null = null,
): Move[][] {
  const sequencias: Move[][] = [];
  const primeirasCapturas = getMovesForPiece(tabuleiro, jogador, origem, continuarDe)
    .filter((movimento) => movimento.capture);

  function procurarProximas(tabuleiroAtual: Board, movimentos: Move[], caminho: Move[]): void {
    for (const movimento of movimentos) {
      const novoTabuleiro = applyMove(tabuleiroAtual, movimento);
      const proximasCapturas = encontrarCapturas(novoTabuleiro, movimento.to);
      const novoCaminho = [...caminho, movimento];

      if (proximasCapturas.length === 0) {
        sequencias.push(novoCaminho);
      } else {
        procurarProximas(novoTabuleiro, proximasCapturas, novoCaminho);
      }
    }
  }

  procurarProximas(tabuleiro, primeirasCapturas, []);
  return sequencias;
}

export function applyMove(tabuleiro: Board, movimento: Move): Board {
  const peca = tabuleiro[movimento.from.row][movimento.from.col];
  const jogador = jogadorDaPeca(peca);
  if (!jogador) return tabuleiro;

  const novoTabuleiro = new Grid(8, 8, tabuleiro);
  novoTabuleiro.mover(movimento.from, movimento.to);

  if (movimento.capture) {
    novoTabuleiro.transformarCasa(movimento.capture.row, movimento.capture.col, VAZIA);
  }

  const chegouAoFinal = jogador === 'red' ? movimento.to.row === 0 : movimento.to.row === 7;
  if (chegouAoFinal && !ehDama(peca)) {
    novoTabuleiro.transformarCasa(movimento.to.row, movimento.to.col, virarDama(jogador));
  }

  return novoTabuleiro.grid;
}

function temPecas(tabuleiro: Board, jogador: Player): boolean {
  for (const linha of tabuleiro) {
    for (const peca of linha) {
      if (jogadorDaPeca(peca) === jogador) return true;
    }
  }
  return false;
}

export function getWinner(tabuleiro: Board, jogadorDaVez: Player): Player | null {
  const adversario = outroJogador(jogadorDaVez);
  if (!temPecas(tabuleiro, jogadorDaVez)) return adversario;
  if (!temPecas(tabuleiro, adversario)) return jogadorDaVez;
  if (getLegalMoves(tabuleiro, jogadorDaVez).length === 0) return adversario;
  return null;
}
