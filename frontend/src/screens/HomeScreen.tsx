import { useEffect } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { useGameStore } from '../store/gameStore';
import { colors } from '../theme';

export function HomeScreen() {
  const name = useGameStore((state) => state.settings.playerNames.red);
  const secondName = useGameStore((state) => state.settings.playerNames.blue);
  const setPlayerName = useGameStore((state) => state.setPlayerName);
  const startGame = useGameStore((state) => state.startGame);
  const setScreen = useGameStore((state) => state.setScreen);
  const checkSavedGame = useGameStore((state) => state.checkSavedGame);
  const continueSavedGame = useGameStore((state) => state.continueSavedGame);
  const hasSavedGame = useGameStore((state) => state.hasSavedGame);
  const message = useGameStore((state) => state.message);

  useEffect(() => {
    void checkSavedGame();
  }, [checkSavedGame]);

  return (
    <View style={styles.page}>
      <View pointerEvents="none" style={styles.backgroundShape} />
      <View pointerEvents="none" style={styles.backgroundGlow} />

      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>JOGO DE TABULEIRO • 2 JOGADORES</Text>
          <Text style={styles.title}>GRK Checkers</Text>
          <Text style={styles.subtitle}>Uma partida tranquila, jogada lado a lado.</Text>
          <View style={styles.badge}><Text style={styles.badgeText}>TABULEIRO 8 × 8</Text></View>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Nova partida</Text>
          <View style={styles.fields}>
            <View style={styles.field}>
              <Text style={styles.label}>Nome do jogador 1</Text>
              <TextInput
                accessibilityLabel="Nome do jogador 1"
                value={name}
                onChangeText={(value) => setPlayerName('red', value)}
                placeholder="Seu nome"
                placeholderTextColor={colors.muted}
                style={styles.input}
                maxLength={20}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Nome do jogador 2</Text>
              <TextInput
                accessibilityLabel="Nome do jogador 2"
                value={secondName}
                onChangeText={(value) => setPlayerName('blue', value)}
                placeholder="Nome do outro jogador"
                placeholderTextColor={colors.muted}
                style={styles.input}
                maxLength={20}
              />
            </View>
          </View>
          <AppButton title="Começar a jogar" onPress={startGame} />
          {hasSavedGame && (
            <AppButton title="Continuar partida salva" secondary onPress={() => void continueSavedGame()} />
          )}
          <AppButton title="Configurações" secondary onPress={() => setScreen('settings')} />
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>
        <Text style={styles.footer}>Movimentos simples. Estratégia de verdade.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#10182a', overflow: 'hidden' },
  backgroundShape: { position: 'absolute', width: 520, height: 520, borderRadius: 260, backgroundColor: '#192a43', top: -250, right: -140 },
  backgroundGlow: { position: 'absolute', width: 380, height: 380, borderRadius: 190, backgroundColor: '#17243a', bottom: -210, left: -140 },
  content: { flex: 1, width: '100%', maxWidth: 470, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 10 },
  hero: { alignItems: 'center', marginBottom: 12 },
  eyebrow: { color: colors.accent, fontSize: 10, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  title: { color: colors.text, fontSize: 38, fontWeight: '900', marginTop: 5, textAlign: 'center' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 3, textAlign: 'center' },
  badge: { marginTop: 11, borderRadius: 20, borderWidth: 1, borderColor: '#475569', paddingHorizontal: 12, paddingVertical: 5, backgroundColor: '#172338' },
  badgeText: { color: '#d9e2ef', fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  card: { backgroundColor: 'rgba(31, 41, 55, 0.96)', borderColor: '#344154', borderWidth: 1, borderRadius: 20, padding: 14, gap: 8 },
  heading: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 1 },
  fields: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, gap: 5 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  input: { backgroundColor: '#111827', borderColor: '#374151', borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 9, color: colors.text, fontSize: 14 },
  message: { color: colors.accent, textAlign: 'center', fontSize: 12 },
  footer: { color: colors.muted, textAlign: 'center', fontSize: 11, marginTop: 8 },
});
