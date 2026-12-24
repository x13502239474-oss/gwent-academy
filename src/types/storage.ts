import type {
  AIDifficulty,
  DeckDefinition,
  GameState,
  GuideSettings,
  MatchReplayAnalysis,
  PlayableFactionId,
} from './game';

export interface LearningProgress {
  completedLessonIds: string[];
  masteredAbilities: string[];
  completedTrainingIds: string[];
  unlockedFactions: PlayableFactionId[];
  favoriteCardIds: string[];
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  matchesDrawn: number;
  factionUsage: Record<PlayableFactionId, number>;
  difficultyRecord: Record<AIDifficulty, { wins: number; losses: number; draws: number }>;
  lastDeckId: string;
  lastVisitedLessonId: string | null;
  hasStartedOnboarding: boolean;
}

export interface PersistedAppData {
  version: number;
  progress: LearningProgress;
  decks: DeckDefinition[];
  matchHistory: MatchReplayAnalysis[];
  activeMatch: GameState | null;
  guideSettings: GuideSettings;
  reducedMotion: boolean;
}
