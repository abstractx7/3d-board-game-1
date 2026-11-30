import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { AppButton } from '../components/AppButton';
import { GameBoard } from '../components/GameBoard';
import { getCaptureSequences, getMovesForPiece } from '../game/checkers';
import { jogadorDaPeca } from '../game/Grid';
import { useGameStore } from '../store/gameStore';
import type { Player } from '../types/game';
import { colors } from '../theme';

type PlayerCardProps = {
  name: string;
  score: number;
  pieces: number;
  color: string;
  active: boolean;
};

function PlayerCard({ name, score, pieces, color, active }: PlayerCardProps) {
  return (
    <View style={[styles.scoreCard, active && styles.activeCard]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <View style={styles.scoreText}>
        <Text numberOfLines={1} style={styles.playerName}>{name}</Text>
        <Text style={styles.score}>{score} ponto(s) • {pieces} peças</Text>
      </View>
    </View>
  );
}

export function GameScreen() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 760;
  const boardSize = Math.max(0, Math.floor(wide
    ? Math.min(width - 410, height - 112)
    : Math.min(width - 28, height - 276)));

  const grid = useGameStore((state) => state.grid);
  const currentPlayer = useGameStore((state) => state.currentPlayer);
  const selectedCell = useGameStore((state) => state.selectedCell);
  const capturePath = useGameStore((state) => state.capturePath);
  const isAnimating = useGameStore((state) => state.isAnimating);
  const winner = useGameStore((state) => state.winner);
  const isFinished = useGameStore((state) => state.isFinished);
  const scores = useGameStore((state) => state.scores);
  const round = useGameStore((state) => state.round);
  const settings = useGameStore((state) => state.settings);
  const message = useGameStore((state) => state.message);
  const chooseCell = useGameStore((state) => state.chooseCell);
  const saveGameNow = useGameStore((state) => state.saveGameNow);
  const startNextRound = useGameStore((state) => state.startNextRound);
  const setScreen = useGameStore((state) => state.setScreen);

  const firstMoves = selectedCell
    ? getMovesForPiece(grid, currentPlayer, selectedCell)
    : [];
  const captureSequences = selectedCell
    ? getCaptureSequences(grid, currentPlayer, selectedCell)
    : [];
  const legalMoves = captureSequences.length > 0
    ? captureSequences
        .map((sequence) => ({ from: sequence[0].from, to: sequence[sequence.length - 1].to, capture: sequence[0].capture }))
        .filter((move, index, allMoves) => allMoves.findIndex((item) => item.to.row === move.to.row && item.to.col === move.to.col) === index)
    : firstMoves;
  const activeName = settings.playerNames[currentPlayer] || `Jogador ${currentPlayer === 'red' ? 1 : 2}`;
  const winnerName = winner ? settings.playerNames[winner] || 'Jogador vencedor' : '';
  const redCount = grid.flat().filter((piece) => jogadorDaPeca(piece) === 'red').length;
  const blueCount = grid.flat().filter((piece) => jogadorDaPeca(piece) === 'blue').length;

  const redCard = (
    <PlayerCard
      name={settings.playerNames.red || 'Jogador 1'}
      score={scores.red}
      pieces={redCount}
      color={colors.red}
      active={currentPlayer === 'red' && !isFinished}
    />
  );
  const blueCard = (
    <PlayerCard
      name={settings.playerNames.blue || 'Jogador 2'}
      score={scores.blue}
      pieces={blueCount}
      color={colors.blue}
      active={currentPlayer === 'blue' && !isFinished}
    />
  );

  const status = (
    <View style={styles.statusBox}>
      <Text style={styles.statusTitle} numberOfLines={1}>
        {winner ? `${winnerName} venceu!` : `Vez de ${activeName}`}
      </Text>
      <Text style={styles.statusHint} numberOfLines={2}>
        {winner
          ? 'A rodada terminou.'
          : isAnimating
            ? 'Capturando as peças em sequência...'
            : captureSequences.length > 0
              ? 'Escolha a casa final da captura.'
              : 'Escolha uma peça e depois uma casa marcada.'}
      </Text>
    </View>
  );
  const boardView = (
    <GameBoard
      grid={grid}
      selectedCell={selectedCell}
      moves={settings.highlightMoves ? legalMoves : []}
      capturePath={capturePath}
      theme={settings.boardTheme}
      size={boardSize}
      onPressCell={chooseCell}
    />
  );

  const actions = (
    <View style={styles.actionRow}>
      <View style={styles.actionButton}>
        <AppButton title="Salvar" secondary onPress={() => void saveGameNow()} />
      </View>
      {isFinished ? (
        <View style={styles.actionButton}>
          <AppButton title="Próxima rodada" onPress={startNextRound} />
        </View>
      ) : null}
    </View>
  );

  if (wide) {
    return (
      <View style={[styles.page, styles.widePage]}>
        <View style={styles.boardColumn}>
          <View style={styles.topRow}>
            <Text style={styles.round}>RODADA {round}</Text>
            <Text style={styles.link} onPress={() => setScreen('home')}>Início</Text>
          </View>
          <Text style={styles.wideTitle}>GRK Checkers</Text>
          <View style={styles.wideBoardSlot}>{boardView}</View>
        </View>
        <View style={styles.sidebar}>
          <Text style={styles.sideLabel}>PLACAR</Text>
          {redCard}
          <Text style={styles.vs}>VS</Text>
          {blueCard}
          {status}
          {isAnimating ? <Text style={styles.message}>Capturando...</Text> : message ? <Text style={styles.message} numberOfLines={1}>{message}</Text> : null}
          {actions}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.page, styles.compactPage]}>
      <View style={styles.topRow}>
        <Text style={styles.round}>RODADA {round}</Text>
        <Text style={styles.link} onPress={() => setScreen('home')}>Início</Text>
      </View>
      <Text style={styles.title}>GRK Checkers</Text>
      <View style={styles.compactScoreRow}>
        {redCard}
        <Text style={styles.vs}>VS</Text>
        {blueCard}
      </View>
      {status}
      <View style={styles.compactBoardSlot}>{boardView}</View>
      {isAnimating ? <Text style={styles.message}>Capturando...</Text> : message ? <Text style={styles.message} numberOfLines={1}>{message}</Text> : null}
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  widePage: { flexDirection: 'row', alignItems: 'stretch', gap: 22, padding: 14 },
  boardColumn: { flex: 1, minWidth: 0 },
  topRow: { height: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  link: { color: colors.muted, fontSize: 12, fontWeight: '700', paddingHorizontal: 6, paddingVertical: 3 },
  wideTitle: { color: colors.text, fontSize: 23, fontWeight: '900', marginTop: 2 },
  wideBoardSlot: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sidebar: { width: 280, justifyContent: 'center', gap: 9 },
  sideLabel: { color: colors.accent, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  compactPage: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, gap: 6, alignItems: 'center' },
  title: { width: '100%', color: colors.text, fontSize: 22, fontWeight: '900' },
  compactScoreRow: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreCard: { flex: 1, minWidth: 0, minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.panel, borderRadius: 11, paddingHorizontal: 9, paddingVertical: 6, borderWidth: 1, borderColor: colors.panel },
  activeCard: { borderColor: colors.accent },
  dot: { width: 11, height: 11, borderRadius: 10 },
  scoreText: { flex: 1, minWidth: 0 },
  playerName: { color: colors.text, fontSize: 11, fontWeight: '800' },
  score: { color: colors.muted, fontSize: 9, marginTop: 1 },
  vs: { color: colors.muted, fontSize: 9, fontWeight: '900', textAlign: 'center' },
  statusBox: { width: '100%', backgroundColor: colors.panel, borderRadius: 11, paddingHorizontal: 10, paddingVertical: 7, alignItems: 'center' },
  statusTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  statusHint: { color: colors.muted, fontSize: 10, marginTop: 2, textAlign: 'center' },
  compactBoardSlot: { flex: 1, minHeight: 0, width: '100%', justifyContent: 'center', alignItems: 'center' },
  message: { color: colors.accent, textAlign: 'center', fontSize: 10 },
  actionRow: { flexDirection: 'row', width: '100%', gap: 8 },
  actionButton: { flex: 1 },
});

