import type { Board, Cell, Player } from '../types/game';

export const VAZIA = 0;
export const PECA_VERMELHA = 1;
export const PECA_AZUL = 2;
export const DAMA_VERMELHA = 3;
export const DAMA_AZUL = 4;

export function jogadorDaPeca(valor: number): Player | null {
  if (valor === PECA_VERMELHA || valor === DAMA_VERMELHA) return 'red';
  if (valor === PECA_AZUL || valor === DAMA_AZUL) return 'blue';
  return null;
}

export function ehDama(valor: number): boolean {
  return valor === DAMA_VERMELHA || valor === DAMA_AZUL;
}

export function virarDama(jogador: Player): number {
  return jogador === 'red' ? DAMA_VERMELHA : DAMA_AZUL;
}

export default class Grid {
  grid: Board;

  constructor(altura: number, largura: number, gridExistente?: Board) {
    if (gridExistente) {
      this.grid = gridExistente.map((linha) => [...linha]);
      return;
    }

    this.grid = [];
    for (let linha = 0; linha < altura; linha += 1) {
      const novaLinha: number[] = [];
      for (let coluna = 0; coluna < largura; coluna += 1) {
        novaLinha.push(VAZIA);
      }
      this.grid.push(novaLinha);
    }
  }

  transformarCasa(posVertical: number, posHorizontal: number, valor: number): void {
    this.grid[posVertical][posHorizontal] = valor;
  }

  mover(origem: Cell, destino: Cell): void {
    const peca = this.grid[origem.row][origem.col];
    this.transformarCasa(origem.row, origem.col, VAZIA);
    this.transformarCasa(destino.row, destino.col, peca);
  }
}
