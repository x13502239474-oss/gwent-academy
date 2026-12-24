import { PRESET_DECKS } from '../data/decks/presets';
import type {
  AIDifficulty,
  DeckDefinition,
  GameState,
  GuideSettings,
  MatchReplayAnalysis,
  PlayableFactionId,
} from '../types/game';
import type { LearningProgress, PersistedAppData } from '../types/storage';

const STORAGE_KEY = 'gwent_academy_state_v1';
const IDB_DB_NAME = 'gwent_academy_db';
const IDB_STORE_NAME = 'kv';
const IDB_KEY = 'app_data';

export const DEFAULT_GUIDE_SETTINGS: GuideSettings = {
  showRecommendations: true,
  showScorePrediction: true,
  showCardExplanations: true,
  showRiskWarnings: true,
  showPassAdvice: true,
  showTacticalAnalysis: true,
};

export function createDefaultProgress(): LearningProgress {
  return {
    completedLessonIds: [],
    masteredAbilities: [],
    completedTrainingIds: [],
    unlockedFactions: ['northern_realms', 'nilfgaard', 'monsters', 'scoiatael', 'skellige'],
    favoriteCardIds: ['nr_dijkstra', 'nr_catapult', 'neu_geralt', 'sp_decoy'],
    matchesPlayed: 0,
    matchesWon: 0,
    matchesLost: 0,
    matchesDrawn: 0,
    factionUsage: {
      northern_realms: 0,
      nilfgaard: 0,
      monsters: 0,
      scoiatael: 0,
      skellige: 0,
    },
    difficultyRecord: {
      tutorial: { wins: 0, losses: 0, draws: 0 },
      easy: { wins: 0, losses: 0, draws: 0 },
      normal: { wins: 0, losses: 0, draws: 0 },
      hard: { wins: 0, losses: 0, draws: 0 },
      master: { wins: 0, losses: 0, draws: 0 },
    },
    lastDeckId: 'preset_northern_realms_starter',
    lastVisitedLessonId: null,
    hasStartedOnboarding: false,
  };
}

export function createDefaultAppData(): PersistedAppData {
  return {
    version: 1,
    progress: createDefaultProgress(),
    decks: structuredClone(PRESET_DECKS),
    matchHistory: [],
    activeMatch: null,
    guideSettings: { ...DEFAULT_GUIDE_SETTINGS },
    reducedMotion: false,
  };
}

function mergePresetDecks(savedDecks: DeckDefinition[]): DeckDefinition[] {
  const byId = new Map<string, DeckDefinition>();
  for (const preset of PRESET_DECKS) {
    byId.set(preset.id, structuredClone(preset));
  }
  for (const d of savedDecks) {
    byId.set(d.id, d);
  }
  return Array.from(byId.values());
}

export function loadAppDataSync(): PersistedAppData {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultAppData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultAppData();
    const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
    const defaults = createDefaultAppData();
    return {
      version: 1,
      progress: {
        ...defaults.progress,
        ...(parsed.progress ?? {}),
        factionUsage: {
          ...defaults.progress.factionUsage,
          ...(parsed.progress?.factionUsage ?? {}),
        },
        difficultyRecord: {
          ...defaults.progress.difficultyRecord,
          ...(parsed.progress?.difficultyRecord ?? {}),
        },
      },
      decks: mergePresetDecks(parsed.decks ?? []),
      matchHistory: parsed.matchHistory ?? [],
      activeMatch: parsed.activeMatch ?? null,
      guideSettings: {
        ...DEFAULT_GUIDE_SETTINGS,
        ...(parsed.guideSettings ?? {}),
      },
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return createDefaultAppData();
  }
}

function mirrorToIndexedDB(data: PersistedAppData): void {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  try {
    const req = window.indexedDB.open(IDB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
        db.createObjectStore(IDB_STORE_NAME);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
        tx.objectStore(IDB_STORE_NAME).put(data, IDB_KEY);
      } catch {
        // Ignore quota / private browsing errors
      }
    };
  } catch {
    // Ignore IDB errors
  }
}

export function saveAppData(data: PersistedAppData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
  mirrorToIndexedDB(data);
}

export function recordMatchResult(
  data: PersistedAppData,
  replay: MatchReplayAnalysis
): PersistedAppData {
  const next = structuredClone(data);
  const p = next.progress;
  p.matchesPlayed += 1;
  if (replay.winner === 'player') p.matchesWon += 1;
  else if (replay.winner === 'ai') p.matchesLost += 1;
  else p.matchesDrawn += 1;

  p.factionUsage[replay.playerFaction as PlayableFactionId] =
    (p.factionUsage[replay.playerFaction as PlayableFactionId] ?? 0) + 1;

  const rec = p.difficultyRecord[replay.difficulty as AIDifficulty];
  if (rec) {
    if (replay.winner === 'player') rec.wins += 1;
    else if (replay.winner === 'ai') rec.losses += 1;
    else rec.draws += 1;
  }

  // Avoid duplicate matchId
  next.matchHistory = [
    replay,
    ...next.matchHistory.filter((m) => m.matchId !== replay.matchId),
  ].slice(0, 30);

  return next;
}

export function saveActiveMatchOnly(data: PersistedAppData, match: GameState | null): PersistedAppData {
  const next = { ...data, activeMatch: match };
  saveAppData(next);
  return next;
}
