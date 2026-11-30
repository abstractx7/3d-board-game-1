import { StatusBar, View } from 'react-native';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useGameStore } from './src/store/gameStore';
import { colors } from './src/theme';

export default function App() {
  const screen = useGameStore((state) => state.screen);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" />
      {screen === 'home' && <HomeScreen />}
      {screen === 'game' && <GameScreen />}
      {screen === 'settings' && <SettingsScreen />}
    </View>
  );
}
