import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Board, Cell, Move } from '../types/game';
import { ehDama, jogadorDaPeca, VAZIA } from '../game/Grid';
import { colors } from '../theme';

type Props = {
  grid: Board;
  selectedCell: Cell | null;
  moves: Move[];
  capturePath: Cell[];
  theme: 'classic' | 'wood';
  size: number;
  onPressCell: (cell: Cell) => void;
};

export function GameBoard({ grid, selectedCell, moves, capturePath, theme, size, onPressCell }: Props) {
  const lightSquare = theme === 'wood' ? colors.woodLight : colors.lightSquare;
  const darkSquare = theme === 'wood' ? colors.woodDark : colors.darkSquare;

  return (
    <View style={[styles.board, { width: size, height: size }]}>
      {grid.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((piece, colIndex) => {
            const player = jogadorDaPeca(piece);
            const isDark = (rowIndex + colIndex) % 2 === 1;
            const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const isMove = moves.some((move) => move.to.row === rowIndex && move.to.col === colIndex);
            const isOnCapturePath = capturePath.some((cell) => cell.row === rowIndex && cell.col === colIndex);

            return (
              <Pressable
                key={colIndex}
                accessibilityRole="button"
                accessibilityLabel={`Linha ${rowIndex + 1}, coluna ${colIndex + 1}${player ? `, peça ${player === 'red' ? 'vermelha' : 'azul'}${ehDama(piece) ? ', dama' : ''}` : ''}`}
                onPress={() => onPressCell({ row: rowIndex, col: colIndex })}
                style={[
                  styles.cell,
                  { backgroundColor: isDark ? darkSquare : lightSquare },
                  isSelected && styles.selected,
                  isOnCapturePath && styles.capturePath,
                ]}
              >
                {piece !== VAZIA && (
                  <View style={[styles.piece, { backgroundColor: player === 'red' ? colors.red : colors.blue }]}>
                    {ehDama(piece) && <Text style={styles.king}>D</Text>}
                  </View>
                )}
                {piece === VAZIA && isMove && <View style={styles.moveDot} />}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { borderWidth: 4, borderColor: '#d6b77a', borderRadius: 8, overflow: 'hidden', alignSelf: 'center' },
  row: { flex: 1, flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  selected: { borderWidth: 2, borderColor: colors.accent },
  capturePath: { borderWidth: 2, borderColor: '#facc15' },
  piece: { width: '72%', height: '72%', borderRadius: 100, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', elevation: 3 },
  king: { color: '#fff6db', fontSize: 16, fontWeight: '900' },
  moveDot: { width: '27%', height: '27%', borderRadius: 100, backgroundColor: 'rgba(52,211,153,0.9)' },
});
