import type { AbilityType, CombatRow, PlayableFactionId, WeatherType } from './game';

export type LessonStage = 'stage1_basics' | 'stage2_abilities' | 'stage3_strategy';

export interface LessonQuizQuestion {
  questionZh: string;
  optionsZh: string[];
  correctIndex: number;
  explanationZh: string;
}

export interface LessonInteractiveDemo {
  type:
    | 'board_tour'
    | 'card_anatomy'
    | 'play_unit'
    | 'pass_decision'
    | 'ability_sandbox'
    | 'strategy_case';
  instructionZh: string;
  highlightAbility?: AbilityType;
  setup: {
    round?: number;
    playerGems?: number;
    aiGems?: number;
    playerHand: string[];
    playerDeck?: string[];
    playerDiscard?: string[];
    playerBoard?: Partial<Record<CombatRow, string[]>>;
    aiHand?: string[];
    aiBoard?: Partial<Record<CombatRow, string[]>>;
    weather?: WeatherType[];
    aiPassed?: boolean;
    playerFaction?: PlayableFactionId;
    playerLeaderId?: string;
  };
  goalCheck:
    | 'play_any_card'
    | 'pass_round'
    | 'play_spy'
    | 'play_medic'
    | 'play_decoy'
    | 'play_horn'
    | 'play_scorch'
    | 'play_weather'
    | 'play_clear_weather'
    | 'play_muster'
    | 'play_tight_bond'
    | 'play_morale'
    | 'play_agile'
    | 'play_hero'
    | 'use_leader'
    | 'win_exchange';
  successExplainZh: string;
}

export interface LessonDefinition {
  id: string;
  order: number;
  stage: LessonStage;
  stageTitleZh: string;
  titleZh: string;
  subtitleZh: string;
  estimatedMinutes: number;
  glossaryTerms: { term: string; explain: string }[];
  sections: {
    headingZh: string;
    bodyZh: string;
    bulletPointsZh?: string[];
    diagramType?: 'board' | 'round_gems' | 'strength_formula' | 'card_advantage' | 'weather_rows';
  }[];
  showcaseCardIds: string[];
  strategyCase?: {
    principleZh: string;
    goodCaseZh: string;
    badCaseZh: string;
  };
  interactiveDemo: LessonInteractiveDemo;
  quiz: LessonQuizQuestion[];
  unlocksAbility?: AbilityType;
}

export interface TrainingScenario {
  id: string;
  order: number;
  category: 'ability' | 'tactics' | 'round_control';
  difficulty: '入门' | '进阶' | '高手';
  titleZh: string;
  objectiveZh: string;
  hintZh: string;
  solutionExplainZh: string;
  setup: {
    round: number;
    playerGems: number;
    aiGems: number;
    playerFaction: PlayableFactionId;
    playerLeaderId: string;
    aiFaction: PlayableFactionId;
    aiLeaderId: string;
    playerHand: string[];
    playerDeck: string[];
    playerDiscard: string[];
    playerBoard: Partial<Record<CombatRow, string[]>>;
    playerHorns?: Partial<Record<CombatRow, boolean>>;
    aiHand: string[];
    aiDeck: string[];
    aiDiscard: string[];
    aiBoard: Partial<Record<CombatRow, string[]>>;
    aiHorns?: Partial<Record<CombatRow, boolean>>;
    weather?: WeatherType[];
    aiPassed?: boolean;
  };
  maxTurns: number;
  winCondition:
    | 'outscore_ai'
    | 'gain_card_advantage'
    | 'pass_safely'
    | 'clear_weather_and_lead'
    | 'scorch_enemy_only'
    | 'recover_spy_with_decoy'
    | 'revive_unit_and_lead'
    | 'win_round_saving_hero'
    | 'trigger_tight_bond_win'
    | 'trigger_muster_win'
    | 'weather_cripple_enemy'
    | 'horn_boost_win'
    | 'hero_survive_weather'
    | 'bleed_round2'
    | 'avoid_scorch_trap'
    | 'concede_extreme_gap';
}
