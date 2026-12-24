export type FactionId =
  | 'northern_realms'
  | 'nilfgaard'
  | 'monsters'
  | 'scoiatael'
  | 'skellige'
  | 'neutral';

export type PlayableFactionId = Exclude<FactionId, 'neutral'>;

export type CombatRow = 'melee' | 'ranged' | 'siege';

export type CardRowSlot = CombatRow | 'agile' | 'special' | 'weather' | 'leader';

export type CardType = 'unit' | 'hero' | 'special' | 'weather' | 'leader';

export type WeatherType =
  | 'biting_frost'
  | 'impenetrable_fog'
  | 'torrential_rain'
  | 'skellige_storm';

export type AbilityType =
  | 'none'
  | 'spy'
  | 'medic'
  | 'muster'
  | 'tight_bond'
  | 'morale_boost'
  | 'agile'
  | 'hero'
  | 'scorch'
  | 'scorch_melee'
  | 'scorch_ranged'
  | 'scorch_siege'
  | 'commanders_horn'
  | 'horn_unit'
  | 'decoy'
  | 'biting_frost'
  | 'impenetrable_fog'
  | 'torrential_rain'
  | 'skellige_storm'
  | 'clear_weather';

export type LeaderAbilityId =
  | 'foltest_siege_master'
  | 'foltest_lord_commander'
  | 'foltest_king_of_temeria'
  | 'emhyr_his_imperial_majesty'
  | 'emhyr_relentless'
  | 'emhyr_white_flame'
  | 'eredin_bringer_of_death'
  | 'eredin_commander_red_riders'
  | 'eredin_destroyer_of_worlds'
  | 'francesca_beautiful'
  | 'francesca_pureblood'
  | 'francesca_queen'
  | 'crach_an_craite'
  | 'king_bran';

export type ArtIcon =
  | 'sword'
  | 'bow'
  | 'catapult'
  | 'crown'
  | 'dragon'
  | 'skull'
  | 'leaf'
  | 'ship'
  | 'frost'
  | 'fog'
  | 'rain'
  | 'sun'
  | 'flame'
  | 'horn'
  | 'mask'
  | 'medic'
  | 'eye'
  | 'shield'
  | 'wolf'
  | 'mage';

export interface CardDefinition {
  id: string;
  nameZh: string;
  nameEn: string;
  faction: FactionId;
  type: CardType;
  baseStrength: number;
  row: CardRowSlot;
  isHero: boolean;
  abilities: AbilityType[];
  bondGroup?: string;
  musterGroup?: string;
  leaderAbilityId?: LeaderAbilityId;
  maxCopies: number;
  abilityDescZh: string;
  beginnerExplainZh: string;
  tipsZh: string;
  synergyIds: string[];
  counterIds: string[];
  bestTimingZh: string;
  artTheme: string;
  artIcon: ArtIcon;
  quoteZh?: string;
  sourceNote: string;
}

export interface CardInstance {
  instanceId: string;
  cardId: string;
}

export interface StrengthBreakdown {
  base: number;
  afterWeather: number;
  bondMultiplier: number;
  moraleBonus: number;
  hornMultiplier: number;
  final: number;
  isHeroImmune: boolean;
  isWeatherAffected: boolean;
  reasons: string[];
}

export interface BoardRowState {
  units: CardInstance[];
  hornCard: CardInstance | null;
  leaderHornActive: boolean;
}

export type PlayerSide = 'player' | 'ai';

export interface PlayerState {
  side: PlayerSide;
  name: string;
  faction: PlayableFactionId;
  leaderId: string;
  leaderUsed: boolean;
  gems: number;
  passed: boolean;
  hand: CardInstance[];
  deck: CardInstance[];
  discard: CardInstance[];
  board: Record<CombatRow, BoardRowState>;
  revealedEnemyInstanceIds: string[];
}

export type GamePhase =
  | 'idle'
  | 'selecting_deck'
  | 'coin_flip'
  | 'mulligan'
  | 'player_turn'
  | 'ai_turn'
  | 'selecting_target'
  | 'resolving_effect'
  | 'turn_end'
  | 'round_end'
  | 'next_round'
  | 'match_end';

export type PendingSelectionType =
  | 'choose_row'
  | 'choose_decoy_target'
  | 'choose_medic_target'
  | 'choose_horn_row'
  | 'choose_scoiatael_first'
  | 'choose_enemy_discard'
  | 'choose_own_discard'
  | 'choose_deck_weather';

export interface PendingSelection {
  type: PendingSelectionType;
  actor: PlayerSide;
  sourceCardInstanceId?: string;
  allowedRows?: CombatRow[];
  allowedTargetIds?: string[];
  promptZh: string;
}

export type AIDifficulty = 'tutorial' | 'easy' | 'normal' | 'hard' | 'master';

export type MatchMode = 'guided' | 'free' | 'training';

export type GameAction =
  | {
      type: 'PLAY_CARD';
      side: PlayerSide;
      instanceId: string;
      targetRow?: CombatRow;
      targetInstanceId?: string;
    }
  | {
      type: 'USE_LEADER';
      side: PlayerSide;
      targetRow?: CombatRow;
      targetInstanceId?: string;
    }
  | { type: 'PASS'; side: PlayerSide }
  | { type: 'MULLIGAN_SWAP'; side: PlayerSide; instanceId: string }
  | { type: 'MULLIGAN_DONE'; side: PlayerSide }
  | {
      type: 'RESOLVE_SELECTION';
      side: PlayerSide;
      chosenRow?: CombatRow;
      chosenInstanceId?: string;
      chosenFirst?: PlayerSide;
    }
  | { type: 'START_NEXT_ROUND' }
  | { type: 'FORFEIT'; side: PlayerSide };

export interface GameEventLog {
  id: string;
  round: number;
  turn: number;
  actor: PlayerSide | 'system';
  kind:
    | 'play'
    | 'ability'
    | 'leader'
    | 'pass'
    | 'weather'
    | 'round_end'
    | 'passive'
    | 'mulligan'
    | 'info';
  titleZh: string;
  detailZh: string;
  coachExplainZh?: string;
  cardId?: string;
  timestamp: number;
}

export interface RoundSummary {
  round: number;
  playerScore: number;
  aiScore: number;
  winner: PlayerSide | 'draw';
  playerCardsPlayed: number;
  aiCardsPlayed: number;
  playerHandRemaining: number;
  aiHandRemaining: number;
  noteZh: string;
}

export interface GameState {
  id: string;
  mode: MatchMode;
  difficulty: AIDifficulty;
  phase: GamePhase;
  round: number;
  turn: number;
  activeSide: PlayerSide;
  firstPlayer: PlayerSide;
  weather: WeatherType[];
  weatherCards: CardInstance[];
  players: Record<PlayerSide, PlayerState>;
  mulliganSwapsLeft: number;
  pendingSelection: PendingSelection | null;
  roundSummaries: RoundSummary[];
  currentRoundCardsPlayed: Record<PlayerSide, number>;
  winner: PlayerSide | 'draw' | null;
  rngSeed: number;
  rngState: number;
  logs: GameEventLog[];
  lastActionSummaryZh: string;
  trainingScenarioId?: string;
  nextInstanceSeq: number;
}

export interface DeckDefinition {
  id: string;
  name: string;
  faction: PlayableFactionId;
  leaderId: string;
  cardIds: string[];
  isPreset?: boolean;
  isDefault?: boolean;
  descriptionZh?: string;
  guide?: {
    whyThisDeckZh: string;
    coreCardsZh: string[];
    combosZh: string[];
    round1PlanZh: string;
    round2PlanZh: string;
    round3PlanZh: string;
    holdCardsZh: string;
  };
  updatedAt: number;
}

export interface DeckValidationResult {
  isValid: boolean;
  unitCount: number;
  specialCount: number;
  totalCount: number;
  heroCount: number;
  spyCount: number;
  weatherCount: number;
  medicCount: number;
  totalBaseStrength: number;
  rowCounts: Record<CombatRow | 'agile', number>;
  errors: string[];
  warnings: string[];
  difficultyLabel: '新手友好' | '中等上手' | '进阶策略';
}

export interface FactionInfo {
  id: PlayableFactionId;
  nameZh: string;
  nameEn: string;
  mottoZh: string;
  color: string;
  accentColor: string;
  passiveTitleZh: string;
  passiveDescZh: string;
  introZh: string;
  playstyleZh: string;
  prosZh: string[];
  consZh: string[];
  beginnerRating: 1 | 2 | 3 | 4 | 5;
  recommendedForBeginners: boolean;
  recommendedCardIds: string[];
  recommendedCombosZh: { title: string; cards: string[]; explain: string }[];
  starterDeckId: string;
}

export interface GuideSettings {
  showRecommendations: boolean;
  showScorePrediction: boolean;
  showCardExplanations: boolean;
  showRiskWarnings: boolean;
  showPassAdvice: boolean;
  showTacticalAnalysis: boolean;
}

export interface CoachRecommendation {
  actionType: 'play_card' | 'use_leader' | 'pass';
  instanceId?: string;
  cardId?: string;
  titleZh: string;
  reasonZh: string;
  priority: 'high' | 'medium' | 'low';
  predictedPlayerDelta: number;
  predictedAiDelta: number;
}

export interface ActionPreview {
  valid: boolean;
  errorZh?: string;
  currentPlayerScore: number;
  currentAiScore: number;
  predictedPlayerScore: number;
  predictedAiScore: number;
  abilitiesTriggeredZh: string[];
  needsTargetPromptZh?: string;
  warningsZh: string[];
  isRisky: boolean;
}

export interface PassAdvice {
  shouldConsiderPass: boolean;
  tone: 'recommend_pass' | 'can_continue' | 'must_push' | 'neutral';
  headlineZh: string;
  detailZh: string;
}

export interface MatchReplayAnalysis {
  matchId: string;
  playedAt: number;
  mode: MatchMode;
  difficulty: AIDifficulty;
  playerFaction: PlayableFactionId;
  aiFaction: PlayableFactionId;
  playerDeckName: string;
  winner: PlayerSide | 'draw';
  rounds: RoundSummary[];
  keyMomentsZh: string[];
  mistakesZh: string[];
  improvementsZh: string[];
  overallSummaryZh: string;
}
