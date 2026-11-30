import { Switch, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { useGameStore } from '../store/gameStore';
import { colors } from '../theme';

export function SettingsScreen() {
  const settings = useGameStore((state) => state.settings);
  const setPlayerName = useGameStore((state) => state.setPlayerName);
  const setHighlightMoves = useGameStore((state) => state.setHighlightMoves);
  const setBoardTheme = useGameStore((state) => state.setBoardTheme);
  const setScreen = useGameStore((state) => state.setScreen);

  return (
    <View style={styles.page}>
      <Text style={styles.kicker}>PREFERÊNCIAS</Text>
      <Text style={styles.title}>Configurações</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Nome do jogador 1</Text>
        <TextInput
          value={settings.playerNames.red}
          onChangeText={(value) => setPlayerName('red', value)}
          placeholder="Jogador 1"
          placeholderTextColor={colors.muted}
          style={styles.input}
          maxLength={20}
        />
        <Text style={styles.label}>Nome do jogador 2</Text>
        <TextInput
          value={settings.playerNames.blue}
          onChangeText={(value) => setPlayerName('blue', value)}
          placeholder="Jogador 2"
          placeholderTextColor={colors.muted}
          style={styles.input}
          maxLength={20}
        />
      </View>

      <View style={styles.option}>
        <View style={styles.optionText}>
          <Text style={styles.optionTitle}>Mostrar movimentos</Text>
          <Text style={styles.help}>Destaca casas para onde a peça pode ir.</Text>
        </View>
        <Switch value={settings.highlightMoves} onValueChange={setHighlightMoves} trackColor={{ true: colors.green }} />
      </View>

      <View style={styles.card}>
        <Text style={styles.optionTitle}>Tabuleiro</Text>
        <View style={styles.themeButtons}>
          <AppButton title="Clássico" secondary={settings.boardTheme !== 'classic'} onPress={() => setBoardTheme('classic')} />
          <AppButton title="Madeira" secondary={settings.boardTheme !== 'wood'} onPress={() => setBoardTheme('wood')} />
        </View>
      </View>

      <View style={styles.spacer} />
      <AppButton title="Voltar ao início" onPress={() => setScreen('home')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, gap: 16, padding: 22, paddingTop: 54, backgroundColor: colors.background },
  kicker: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '900', marginBottom: 8 },
  card: { backgroundColor: colors.panel, borderRadius: 18, padding: 16, gap: 10 },
  label: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  input: { backgroundColor: '#111827', borderColor: '#374151', borderWidth: 1, borderRadius: 12, padding: 13, color: colors.text, fontSize: 16 },
  option: { backgroundColor: colors.panel, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  optionText: { flex: 1 },
  optionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  help: { color: colors.muted, fontSize: 12, marginTop: 4 },
  themeButtons: { flexDirection: 'row', gap: 10, marginTop: 4 },
  spacer: { flex: 1 },
});
