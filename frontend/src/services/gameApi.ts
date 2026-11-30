import type { GameSnapshot } from '../types/game';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3334/api';

async function readError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string };
    return payload.error || `Erro HTTP ${response.status}`;
  } catch {
    return `Erro HTTP ${response.status}`;
  }
}

async function requestApi(url: string, options?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, options);
  } catch {
    throw new Error('Não foi possível conectar à API. Inicie o backend Node na pasta backend e mantenha o servidor rodando.');
  }
}

export async function loadSavedGame(): Promise<GameSnapshot | null> {
  const response = await requestApi(`${API_URL}/games/current`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(await readError(response));
  return (await response.json()) as GameSnapshot;
}

export async function saveGame(snapshot: GameSnapshot): Promise<void> {
  const response = await requestApi(`${API_URL}/games/current`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(snapshot),
  });
  if (!response.ok) throw new Error(await readError(response));
}
