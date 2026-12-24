import { getCardDef, ROW_LABELS_ZH } from '../../data/cards';
import { FACTIONS } from '../../data/factions';
import type {
  AIDifficulty,
  BoardRowState,
  CardInstance,
  CombatRow,
  DeckDefinition,
  GameAction,
  GameEventLog,
  GameState,
  MatchMode,
  PlayableFactionId,
  PlayerSide,
  PlayerState,
  RoundSummary,
  WeatherType,
} from '../../types/game';
import {
  computePlayerScore,
  computeRowScore,
  findHighestNonHeroUnits,
} from '../scoring/calculator';
import { randomInt, shuffleArray } from '../utils/rng';

export const STARTING_HAND_SIZE = 10;
export const MAX_MULLIGAN_SWAPS = 2;

function emptyRow(): BoardRowState {
  return { units: [], hornCard: null, leaderHornActive: false };
}

function emptyBoard(): Record<CombatRow, BoardRowState> {
  return {
    melee: emptyRow(),
    ranged: emptyRow(),
    siege: emptyRow(),
  };
}

function opponentOf(side: PlayerSide): PlayerSide {
  return side === 'player' ? 'ai' : 'player';
}

function cloneState(state: GameState): GameState {
  return structuredClone(state);
}

function makeLog(
  state: GameState,
  actor: PlayerSide | 'system',
  kind: GameEventLog['kind'],
  titleZh: string,
  detailZh: string,
  options?: { coachExplainZh?: string; cardId?: string }
): void {
  state.logs.push({
    id: `log_${state.logs.length + 1}_${state.round}_${state.turn}`,
    round: state.round,
    turn: state.turn,
    actor,
    kind,
    titleZh,
    detailZh,
    coachExplainZh: options?.coachExplainZh,
    cardId: options?.cardId,
    timestamp: Date.now(),
  });
  state.lastActionSummaryZh = `${titleZh}：${detailZh}`;
}

function createInstances(cardIds: readonly string[], startSeq: number): {
  instances: CardInstance[];
  nextSeq: number;
} {
  let seq = startSeq;
  const instances = cardIds.map((cardId) => ({
    instanceId: `ci_${seq++}_${cardId}`,
    cardId,
  }));
  return { instances, nextSeq: seq };
}

export interface CreateMatchOptions {
  playerDeck: DeckDefinition;
  aiDeck: DeckDefinition;
  difficulty: AIDifficulty;
  mode: MatchMode;
  seed?: number;
  playerName?: string;
  aiName?: string;
}

export function createMatch(options: CreateMatchOptions): GameState {
  const seed = options.seed ?? Math.floor(Date.now() % 2147483647);
  let rngState = seed;
  let seq = 1;

  const pCards = createInstances(options.playerDeck.cardIds, seq);
  seq = pCards.nextSeq;
  const pShuffled = shuffleArray(pCards.instances, rngState);
  rngState = pShuffled.nextState;

  const aCards = createInstances(options.aiDeck.cardIds, seq);
  seq = aCards.nextSeq;
  const aShuffled = shuffleArray(aCards.instances, rngState);
  rngState = aShuffled.nextState;

  const playerHand = pShuffled.result.slice(0, STARTING_HAND_SIZE);
  const playerDeck = pShuffled.result.slice(STARTING_HAND_SIZE);

  const aiHand = aShuffled.result.slice(0, STARTING_HAND_SIZE);
  const aiDeck = aShuffled.result.slice(STARTING_HAND_SIZE);

  const coin = randomInt(rngState, 2);
  rngState = coin.nextState;
  const coinFirst: PlayerSide = coin.index === 0 ? 'player' : 'ai';

  const playerState: PlayerState = {
    side: 'player',
    name: options.playerName ?? '学徒（你）',
    faction: options.playerDeck.faction,
    leaderId: options.playerDeck.leaderId,
    leaderUsed: false,
    gems: 2,
    passed: false,
    hand: playerHand,
    deck: playerDeck,
    discard: [],
    board: emptyBoard(),
    revealedEnemyInstanceIds: [],
  };

  const aiState: PlayerState = {
    side: 'ai',
    name: options.aiName ?? `${FACTIONS[options.aiDeck.faction].nameZh}对手`,
    faction: options.aiDeck.faction,
    leaderId: options.aiDeck.leaderId,
    leaderUsed: false,
    gems: 2,
    passed: false,
    hand: aiHand,
    deck: aiDeck,
    discard: [],
    board: emptyBoard(),
    revealedEnemyInstanceIds: [],
  };

  const state: GameState = {
    id: `match_${seed}`,
    mode: options.mode,
    difficulty: options.difficulty,
    phase: 'mulligan',
    round: 1,
    turn: 1,
    activeSide: coinFirst,
    firstPlayer: coinFirst,
    weather: [],
    weatherCards: [],
    players: { player: playerState, ai: aiState },
    mulliganSwapsLeft: MAX_MULLIGAN_SWAPS,
    pendingSelection: null,
    roundSummaries: [],
    currentRoundCardsPlayed: { player: 0, ai: 0 },
    winner: null,
    rngSeed: seed,
    rngState,
    logs: [],
    lastActionSummaryZh: '对局已初始化，请进行起手换牌（最多 2 张）。',
    nextInstanceSeq: seq,
  };

  // Classic Scoia'tael faction passive: choose who goes first if only one side is Scoia'tael
  if (playerState.faction === 'scoiatael' && aiState.faction !== 'scoiatael') {
    state.phase = 'selecting_target';
    state.pendingSelection = {
      type: 'choose_scoiatael_first',
      actor: 'player',
      promptZh: '松鼠党阵营被动：你可以决定本场比赛谁先出第一张牌（通常让对手先手更有优势）！',
    };
    makeLog(
      state,
      'system',
      'passive',
      '触发松鼠党被动',
      '你可以自由决定第 1 局谁先出牌。',
      {
        coachExplainZh:
          '让对手先手能让你随时根据对手的出牌做应对（后手优势），这是松鼠党最强的隐形红利！',
      }
    );
  } else if (aiState.faction === 'scoiatael' && playerState.faction !== 'scoiatael') {
    // AI Scoia'tael wisely lets the player go first to gain last-say advantage
    state.firstPlayer = 'player';
    state.activeSide = 'player';
    makeLog(
      state,
      'ai',
      'passive',
      '对手触发松鼠党被动',
      '对手选择让你先出第一张牌以获取后手观察优势。',
      {
        coachExplainZh: '松鼠党可以在开局指定先后手，电脑让你先手是经典的后手控场策略。',
      }
    );
  } else {
    makeLog(
      state,
      'system',
      'info',
      '掷硬币决定先手',
      coinFirst === 'player' ? '硬币结果显示：本场由你先手出牌。' : '硬币结果显示：本场由电脑先手出牌。',
      {
        coachExplainZh:
          '开局双方各抽 10 张牌，并有最多 2 次免费「起手换牌」机会。建议优先换掉重复的集结卡或低战力单位。',
      }
    );
  }

  return state;
}

export interface CustomScenarioSetup {
  id: string;
  mode: MatchMode;
  difficulty: AIDifficulty;
  round?: number;
  playerGems?: number;
  aiGems?: number;
  playerFaction: PlayableFactionId;
  playerLeaderId: string;
  aiFaction: PlayableFactionId;
  aiLeaderId: string;
  playerHand: string[];
  playerDeck?: string[];
  playerDiscard?: string[];
  playerBoard?: Partial<Record<CombatRow, string[]>>;
  playerHorns?: Partial<Record<CombatRow, boolean>>;
  aiHand?: string[];
  aiDeck?: string[];
  aiDiscard?: string[];
  aiBoard?: Partial<Record<CombatRow, string[]>>;
  aiHorns?: Partial<Record<CombatRow, boolean>>;
  weather?: WeatherType[];
  aiPassed?: boolean;
  playerPassed?: boolean;
  activeSide?: PlayerSide;
  seed?: number;
}

export function createCustomScenarioState(setup: CustomScenarioSetup): GameState {
  let seq = 1;
  const mk = (ids: readonly string[] | undefined) => {
    const res = createInstances(ids ?? [], seq);
    seq = res.nextSeq;
    return res.instances;
  };

  const buildBoard = (
    boardIds?: Partial<Record<CombatRow, string[]>>,
    horns?: Partial<Record<CombatRow, boolean>>
  ): Record<CombatRow, BoardRowState> => {
    const board = emptyBoard();
    (['melee', 'ranged', 'siege'] as CombatRow[]).forEach((row) => {
      board[row].units = mk(boardIds?.[row]);
      if (horns?.[row]) {
        const horn = mk(['sp_commanders_horn'])[0];
        board[row].hornCard = horn;
      }
    });
    return board;
  };

  const weatherTypes = [...(setup.weather ?? [])];
  const weatherCardIds = weatherTypes.map((w) => `sp_${w}`);
  const weatherCards = mk(weatherCardIds);
  const activeSide = setup.activeSide ?? 'player';

  const state: GameState = {
    id: `scenario_${setup.id}`,
    mode: setup.mode,
    difficulty: setup.difficulty,
    phase: activeSide === 'player' ? 'player_turn' : 'ai_turn',
    round: setup.round ?? 1,
    turn: 1,
    activeSide,
    firstPlayer: activeSide,
    weather: weatherTypes,
    weatherCards,
    players: {
      player: {
        side: 'player',
        name: '学徒（你）',
        faction: setup.playerFaction,
        leaderId: setup.playerLeaderId,
        leaderUsed: false,
        gems: setup.playerGems ?? 2,
        passed: setup.playerPassed ?? false,
        hand: mk(setup.playerHand),
        deck: mk(setup.playerDeck),
        discard: mk(setup.playerDiscard),
        board: buildBoard(setup.playerBoard, setup.playerHorns),
        revealedEnemyInstanceIds: [],
      },
      ai: {
        side: 'ai',
        name: `${FACTIONS[setup.aiFaction].nameZh}教官`,
        faction: setup.aiFaction,
        leaderId: setup.aiLeaderId,
        leaderUsed: false,
        gems: setup.aiGems ?? 2,
        passed: setup.aiPassed ?? false,
        hand: mk(setup.aiHand),
        deck: mk(setup.aiDeck),
        discard: mk(setup.aiDiscard),
        board: buildBoard(setup.aiBoard, setup.aiHorns),
        revealedEnemyInstanceIds: [],
      },
    },
    mulliganSwapsLeft: 0,
    pendingSelection: null,
    roundSummaries: [],
    currentRoundCardsPlayed: { player: 0, ai: 0 },
    winner: null,
    rngSeed: setup.seed ?? 42,
    rngState: setup.seed ?? 42,
    logs: [],
    lastActionSummaryZh: '训练战局已就绪，请根据目标采取行动。',
    trainingScenarioId: setup.id,
    nextInstanceSeq: seq,
  };

  makeLog(state, 'system', 'info', '载入预设战局', '仔细观察双方战场分数、天气与手牌，再做出决定。');
  return state;
}

export function getRevivableDiscardUnits(player: PlayerState): CardInstance[] {
  return player.discard.filter((ci) => {
    const def = getCardDef(ci.cardId);
    return (def.type === 'unit' || def.type === 'hero') && !def.isHero && !def.abilities.includes('decoy');
  });
}

export function getDecoyableBoardUnits(player: PlayerState): { row: CombatRow; unit: CardInstance }[] {
  const result: { row: CombatRow; unit: CardInstance }[] = [];
  (['melee', 'ranged', 'siege'] as CombatRow[]).forEach((row) => {
    for (const unit of player.board[row].units) {
      const def = getCardDef(unit.cardId);
      if (!def.isHero && !def.abilities.includes('decoy')) {
        result.push({ row, unit });
      }
    }
  });
  return result;
}

export function getAvailableHornRows(player: PlayerState): CombatRow[] {
  return (['melee', 'ranged', 'siege'] as CombatRow[]).filter(
    (row) => player.board[row].hornCard === null
  );
}

export function canUseLeader(state: GameState, side: PlayerSide): { ok: boolean; reasonZh?: string } {
  const player = state.players[side];
  const opp = state.players[opponentOf(side)];
  if (player.passed) return { ok: false, reasonZh: '你本小局已经过牌。' };
  if (player.leaderUsed) return { ok: false, reasonZh: '领袖技能每场比赛只能使用 1 次。' };

  const leader = getCardDef(player.leaderId);
  const ability = leader.leaderAbilityId;
  if (!ability) return { ok: false, reasonZh: '当前领袖无主动技能。' };

  if (ability === 'king_bran') {
    return { ok: false, reasonZh: '布兰王的技能为全程自动生效的被动能力，无需手动激活。' };
  }
  if (ability === 'foltest_king_of_temeria') {
    const hasFog = player.deck.some((c) => c.cardId === 'sp_impenetrable_fog');
    if (!hasFog) return { ok: false, reasonZh: '你的牌组中已没有「蔽日浓雾」可供打出。' };
  }
  if (ability === 'emhyr_white_flame') {
    const hasRain = player.deck.some((c) => c.cardId === 'sp_torrential_rain');
    if (!hasRain) return { ok: false, reasonZh: '你的牌组中已没有「倾盆大雨」可供打出。' };
  }
  if (ability === 'francesca_pureblood') {
    const hasFrost = player.deck.some((c) => c.cardId === 'sp_biting_frost');
    if (!hasFrost) return { ok: false, reasonZh: '你的牌组中已没有「刺骨严寒」可供打出。' };
  }
  if (ability === 'eredin_commander_red_riders') {
    const hasWeather = player.deck.some(
      (c) => getCardDef(c.cardId).type === 'weather' && !getCardDef(c.cardId).abilities.includes('clear_weather')
    );
    if (!hasWeather) return { ok: false, reasonZh: '你的牌组中已没有天气卡可供打出。' };
  }
  if (ability === 'emhyr_relentless') {
    if (getRevivableDiscardUnits(opp).length === 0) {
      return { ok: false, reasonZh: '对手弃牌堆中目前没有可抽取的非英雄单位。' };
    }
  }
  if (ability === 'eredin_destroyer_of_worlds') {
    if (getRevivableDiscardUnits(player).length === 0) {
      return { ok: false, reasonZh: '己方弃牌堆中目前没有可回收的非英雄单位。' };
    }
  }
  if (ability === 'emhyr_his_imperial_majesty') {
    if (opp.hand.length === 0) {
      return { ok: false, reasonZh: '对手当前没有剩余手牌可供查看。' };
    }
  }
  return { ok: true };
}

export function validateAction(state: GameState, action: GameAction): { valid: boolean; reasonZh?: string } {
  if (action.type === 'FORFEIT') {
    if (state.phase === 'match_end') return { valid: false, reasonZh: '对局已经结束。' };
    return { valid: true };
  }

  if (action.type === 'START_NEXT_ROUND') {
    if (state.phase !== 'round_end') {
      return { valid: false, reasonZh: '当前不在小局结算阶段。' };
    }
    return { valid: true };
  }

  if (action.type === 'MULLIGAN_SWAP' || action.type === 'MULLIGAN_DONE') {
    if (state.phase !== 'mulligan') return { valid: false, reasonZh: '当前不在起手换牌阶段。' };
    if (action.side !== 'player') return { valid: false, reasonZh: '只有玩家可手动操作起手换牌。' };
    if (action.type === 'MULLIGAN_SWAP') {
      if (state.mulliganSwapsLeft <= 0) return { valid: false, reasonZh: '起手换牌次数已用完（最多 2 张）。' };
      const player = state.players.player;
      if (player.deck.length === 0) return { valid: false, reasonZh: '牌组为空，无法换牌。' };
      if (!player.hand.some((c) => c.instanceId === action.instanceId)) {
        return { valid: false, reasonZh: '手牌中不存在该卡牌。' };
      }
    }
    return { valid: true };
  }

  if (action.type === 'RESOLVE_SELECTION') {
    if (state.phase !== 'selecting_target' || !state.pendingSelection) {
      return { valid: false, reasonZh: '当前无需选择目标。' };
    }
    if (state.pendingSelection.actor !== action.side) {
      return { valid: false, reasonZh: '当前等待另一方完成选择。' };
    }
    const sel = state.pendingSelection;
    if (sel.type === 'choose_scoiatael_first') {
      if (!action.chosenFirst) return { valid: false, reasonZh: '请选择由谁先手。' };
      return { valid: true };
    }
    if (sel.type === 'choose_row' || sel.type === 'choose_horn_row') {
      if (!action.chosenRow || !sel.allowedRows?.includes(action.chosenRow)) {
        return { valid: false, reasonZh: '请选择合法的战斗排。' };
      }
      return { valid: true };
    }
    if (!action.chosenInstanceId || !sel.allowedTargetIds?.includes(action.chosenInstanceId)) {
      return { valid: false, reasonZh: '请选择合法的目标卡牌。' };
    }
    return { valid: true };
  }

  // Standard turn actions
  const expectedPhase = action.side === 'player' ? 'player_turn' : 'ai_turn';
  if (state.phase !== expectedPhase || state.activeSide !== action.side) {
    return { valid: false, reasonZh: '当前未轮到你行动。' };
  }

  const player = state.players[action.side];
  if (player.passed) {
    return { valid: false, reasonZh: '你在本小局已经过牌，无法再次行动。' };
  }

  if (action.type === 'PASS') {
    return { valid: true };
  }

  if (action.type === 'USE_LEADER') {
    const check = canUseLeader(state, action.side);
    return check.ok ? { valid: true } : { valid: false, reasonZh: check.reasonZh };
  }

  if (action.type === 'PLAY_CARD') {
    const cardInst = player.hand.find((c) => c.instanceId === action.instanceId);
    if (!cardInst) {
      return { valid: false, reasonZh: '手牌中找不到该卡牌。' };
    }
    const def = getCardDef(cardInst.cardId);

    if (def.abilities.includes('decoy')) {
      const targets = getDecoyableBoardUnits(player);
      if (targets.length === 0) {
        return { valid: false, reasonZh: '己方战场上没有可回收的非英雄单位，无法使用诱饵。' };
      }
      if (action.targetInstanceId) {
        const ok = targets.some((t) => t.unit.instanceId === action.targetInstanceId);
        if (!ok) return { valid: false, reasonZh: '诱饵只能回收己方场上的非英雄单位。' };
      }
    }

    if (def.abilities.includes('commanders_horn')) {
      const rows = getAvailableHornRows(player);
      if (rows.length === 0) {
        return { valid: false, reasonZh: '你所有三排都已有指挥官号角，无法再次放置。' };
      }
      if (action.targetRow && !rows.includes(action.targetRow)) {
        return { valid: false, reasonZh: '该战斗排已经放置过指挥官号角。' };
      }
    }

    if (def.row === 'agile' && action.targetRow) {
      if (action.targetRow !== 'melee' && action.targetRow !== 'ranged') {
        return { valid: false, reasonZh: '敏捷单位只能放置在近战排或远程排。' };
      }
    }

    if (
      (def.row === 'melee' || def.row === 'ranged' || def.row === 'siege') &&
      action.targetRow &&
      action.targetRow !== def.row
    ) {
      return {
        valid: false,
        reasonZh: `「${def.nameZh}」只能放置到${ROW_LABELS_ZH[def.row]}。`,
      };
    }

    return { valid: true };
  }

  return { valid: false, reasonZh: '不支持的操作类型。' };
}

function drawCards(state: GameState, side: PlayerSide, count: number): CardInstance[] {
  const player = state.players[side];
  const drawn: CardInstance[] = [];
  for (let i = 0; i < count; i++) {
    const next = player.deck.shift();
    if (!next) break;
    player.hand.push(next);
    drawn.push(next);
  }
  return drawn;
}

function applyWeatherCard(state: GameState, actor: PlayerSide, cardInst: CardInstance): void {
  const def = getCardDef(cardInst.cardId);
  const weatherAbility = def.abilities.find(
    (a): a is WeatherType =>
      a === 'biting_frost' ||
      a === 'impenetrable_fog' ||
      a === 'torrential_rain' ||
      a === 'skellige_storm'
  );
  if (!weatherAbility) return;

  if (!state.weather.includes(weatherAbility)) {
    state.weather.push(weatherAbility);
  }
  state.weatherCards.push(cardInst);

  const actorLabel = actor === 'player' ? '你' : '对手';
  makeLog(
    state,
    actor,
    'weather',
    `${actorLabel}打出了天气卡「${def.nameZh}」`,
    def.abilityDescZh,
    {
      cardId: def.id,
      coachExplainZh:
        '天气效果对敌我双方同时生效（金色英雄卡免疫）。若想解除天气，可在合适时机打出「晴天」。',
    }
  );
}

function applyClearWeather(state: GameState, actor: PlayerSide, cardInst?: CardInstance): void {
  const clearedCount = state.weather.length;
  state.weather = [];
  for (const wCard of state.weatherCards) {
    state.players[actor].discard.push(wCard);
  }
  state.weatherCards = [];
  if (cardInst) {
    state.players[actor].discard.push(cardInst);
  }
  const actorLabel = actor === 'player' ? '你' : '对手';
  makeLog(
    state,
    actor,
    'weather',
    `${actorLabel}清除了全部天气`,
    clearedCount > 0 ? `已清除 ${clearedCount} 种恶劣天气，所有受影响单位恢复原战力！` : '当前战场并无天气生效。',
    {
      cardId: cardInst?.cardId,
      coachExplainZh: '晴天会一次性清除严寒、浓雾、大雨和风暴，把所有被压成 1 点的普通单位恢复原状。',
    }
  );
}

function executeScorch(
  state: GameState,
  actor: PlayerSide,
  options?: { side?: PlayerSide; row?: CombatRow; excludeInstanceId?: string; minRowStrength?: number; sourceName?: string }
): number {
  if (options?.side && options?.row && options.minRowStrength) {
    const rowScore = computeRowScore(state.players[options.side], options.row, state.weather);
    if (rowScore < options.minRowStrength) {
      makeLog(
        state,
        actor,
        'ability',
        `${options.sourceName ?? '灼烧'}未触发`,
        `目标${ROW_LABELS_ZH[options.row]}总战力为 ${rowScore}（未达到 ${options.minRowStrength} 点触发阈值）。`
      );
      return 0;
    }
  }

  const { maxStrength, targets } = findHighestNonHeroUnits(state, {
    side: options?.side,
    row: options?.row,
    excludeInstanceId: options?.excludeInstanceId,
  });

  if (targets.length === 0) {
    makeLog(state, actor, 'ability', `${options?.sourceName ?? '灼烧'}无目标`, '战场上没有可被摧毁的非英雄单位。');
    return 0;
  }

  const destroyedNames: string[] = [];
  for (const t of targets) {
    const rowUnits = state.players[t.side].board[t.row].units;
    const idx = rowUnits.findIndex((u) => u.instanceId === t.instance.instanceId);
    if (idx !== -1) {
      const [removed] = rowUnits.splice(idx, 1);
      state.players[t.side].discard.push(removed);
      const def = getCardDef(removed.cardId);
      destroyedNames.push(`${t.side === 'player' ? '我方' : '敌方'}「${def.nameZh}」(${t.strength}点)`);
    }
  }

  makeLog(
    state,
    actor,
    'ability',
    `${options?.sourceName ?? '灼烧'}触发！摧毁 ${targets.length} 张单位`,
    `最高战力 ${maxStrength} 点的非英雄单位化为灰烬：${destroyedNames.join('、')}。`,
    {
      coachExplainZh:
        '全场灼烧会同时摧毁敌我双方战力并列最高的全部非英雄单位，而英雄卡完全免疫灼烧！',
    }
  );
  return targets.length;
}

function triggerUnitOnPlayEffects(
  state: GameState,
  actor: PlayerSide,
  cardInst: CardInstance,
  options?: { preselectedMedicTargetId?: string; depth?: number }
): boolean {
  const depth = options?.depth ?? 0;
  if (depth > 6) return false; // Safeguard against pathological cycles

  const def = getCardDef(cardInst.cardId);
  const player = state.players[actor];
  const actorLabel = actor === 'player' ? '你' : '对手';

  // 1. Spy draw 2
  if (def.abilities.includes('spy')) {
    const drawn = drawCards(state, actor, 2);
    makeLog(
      state,
      actor,
      'ability',
      `${actorLabel}发动间谍「${def.nameZh}」`,
      `放置在${actor === 'player' ? '对手' : '你的'}战场（+${def.baseStrength} 战力），${actorLabel}从牌组抽取了 ${drawn.length} 张牌！`,
      {
        cardId: def.id,
        coachExplainZh:
          actor === 'ai'
            ? `对手给你增加了 ${def.baseStrength} 点战力，但换取了 ${drawn.length} 张宝贵手牌！这是典型的「用点数换手牌优势」。如果你手里有「诱饵」，可以考虑把这张非英雄间谍收回来反打回去！`
            : `虽然给对手增加了 ${def.baseStrength} 点战力，但你抽到了 ${drawn.length} 张额外手牌，长远来看大幅提升了后两局的胜率！`,
      }
    );
  }

  // 2. Muster (summons matching musterGroup from deck AND hand)
  if (def.abilities.includes('muster') && def.musterGroup) {
    const group = def.musterGroup;
    const summoned: CardInstance[] = [];

    // Pull from deck
    for (let i = player.deck.length - 1; i >= 0; i--) {
      const cDef = getCardDef(player.deck[i].cardId);
      if (cDef.musterGroup === group && cDef.id !== 'sk_cerys') {
        const [pulled] = player.deck.splice(i, 1);
        summoned.push(pulled);
      }
    }
    // Pull from hand (classic W3 rule: muster pulls from BOTH deck and hand!)
    for (let i = player.hand.length - 1; i >= 0; i--) {
      const cDef = getCardDef(player.hand[i].cardId);
      if (cDef.musterGroup === group && cDef.id !== 'sk_cerys') {
        const [pulled] = player.hand.splice(i, 1);
        summoned.push(pulled);
      }
    }

    if (summoned.length > 0) {
      for (const s of summoned) {
        const sDef = getCardDef(s.cardId);
        const sRow: CombatRow =
          sDef.row === 'ranged' || sDef.row === 'siege' ? sDef.row : 'melee';
        player.board[sRow].units.push(s);
      }
      makeLog(
        state,
        actor,
        'ability',
        `触发集结！额外召唤 ${summoned.length} 张同伴`,
        `${summoned.map((s) => `「${getCardDef(s.cardId).nameZh}」`).join('、')}齐聚战场！`,
        {
          cardId: def.id,
          coachExplainZh:
            '集结能力会同时把牌组和手牌中的同组卡牌拉上战场，瞬间爆发高战力并帮你压缩牌库。',
        }
      );
    }
  }

  // 3. Unit Scorch abilities
  if (def.abilities.includes('scorch')) {
    executeScorch(state, actor, {
      excludeInstanceId: cardInst.instanceId,
      sourceName: def.nameZh,
    });
  }
  if (def.abilities.includes('scorch_melee')) {
    executeScorch(state, actor, {
      side: opponentOf(actor),
      row: 'melee',
      minRowStrength: 10,
      sourceName: `${def.nameZh}（近战灼烧）`,
    });
  }
  if (def.abilities.includes('scorch_ranged')) {
    executeScorch(state, actor, {
      side: opponentOf(actor),
      row: 'ranged',
      minRowStrength: 10,
      sourceName: `${def.nameZh}（远程灼烧）`,
    });
  }
  if (def.abilities.includes('scorch_siege')) {
    executeScorch(state, actor, {
      side: opponentOf(actor),
      row: 'siege',
      minRowStrength: 10,
      sourceName: `${def.nameZh}（攻城灼烧）`,
    });
  }

  // 4. Medic (resurrect 1 non-Hero unit from discard pile)
  if (def.abilities.includes('medic')) {
    const revivable = getRevivableDiscardUnits(player);
    if (revivable.length === 0) {
      makeLog(
        state,
        actor,
        'ability',
        `医生「${def.nameZh}」无复活目标`,
        '己方弃牌堆目前没有可复活的非英雄单位。',
        {
          cardId: def.id,
          coachExplainZh: '小提示：医生适合留在第 2 或第 3 局墓地有强力单位时再打出。',
        }
      );
      return false;
    }

    if (options?.preselectedMedicTargetId) {
      const idx = player.discard.findIndex((c) => c.instanceId === options.preselectedMedicTargetId);
      if (idx !== -1) {
        const [revived] = player.discard.splice(idx, 1);
        placeUnitOnBoard(state, actor, revived, undefined, depth + 1);
        return state.phase === 'selecting_target';
      }
    }

    if (actor === 'ai') {
      // AI automatically picks highest value revivable target (prefer spy > medic > highest strength)
      const best = [...revivable].sort((a, b) => {
        const da = getCardDef(a.cardId);
        const db = getCardDef(b.cardId);
        const sa = (da.abilities.includes('spy') ? 100 : 0) + (da.abilities.includes('medic') ? 50 : 0) + da.baseStrength;
        const sb = (db.abilities.includes('spy') ? 100 : 0) + (db.abilities.includes('medic') ? 50 : 0) + db.baseStrength;
        return sb - sa;
      })[0];
      const idx = player.discard.findIndex((c) => c.instanceId === best.instanceId);
      const [revived] = player.discard.splice(idx, 1);
      makeLog(
        state,
        actor,
        'ability',
        `对手医生复活了「${getCardDef(revived.cardId).nameZh}」`,
        '从弃牌堆直接拉回战场并触发其能力。',
        { cardId: revived.cardId }
      );
      placeUnitOnBoard(state, actor, revived, undefined, depth + 1);
      return false;
    }

    // Pause for player to select medic target
    state.phase = 'selecting_target';
    state.pendingSelection = {
      type: 'choose_medic_target',
      actor: 'player',
      sourceCardInstanceId: cardInst.instanceId,
      allowedTargetIds: revivable.map((c) => c.instanceId),
      promptZh: `医生「${def.nameZh}」生效：请从你的弃牌堆选择 1 张非英雄单位立即复活上场！`,
    };
    return true;
  }

  return false;
}

function placeUnitOnBoard(
  state: GameState,
  actor: PlayerSide,
  cardInst: CardInstance,
  chosenRow?: CombatRow,
  depth = 0,
  preselectedMedicTargetId?: string
): boolean {
  const def = getCardDef(cardInst.cardId);
  const targetSide: PlayerSide = def.abilities.includes('spy') ? opponentOf(actor) : actor;
  const row: CombatRow =
    def.row === 'agile'
      ? chosenRow === 'ranged'
        ? 'ranged'
        : 'melee'
      : def.row === 'ranged' || def.row === 'siege'
        ? def.row
        : 'melee';

  state.players[targetSide].board[row].units.push(cardInst);

  if (depth === 0 && !def.abilities.includes('spy')) {
    const actorLabel = actor === 'player' ? '你' : '对手';
    makeLog(
      state,
      actor,
      'play',
      `${actorLabel}打出了「${def.nameZh}」`,
      `放置在${ROW_LABELS_ZH[row]}（基础战力 ${def.baseStrength}${def.isHero ? ' · 英雄免疫' : ''}）。`,
      { cardId: def.id }
    );
  }

  return triggerUnitOnPlayEffects(state, actor, cardInst, {
    preselectedMedicTargetId,
    depth,
  });
}

function hasAnyPlayableAction(state: GameState, side: PlayerSide): boolean {
  const player = state.players[side];
  if (player.passed) return false;
  if (canUseLeader(state, side).ok) return true;
  for (const card of player.hand) {
    const def = getCardDef(card.cardId);
    if (def.abilities.includes('decoy') && getDecoyableBoardUnits(player).length === 0) continue;
    if (def.abilities.includes('commanders_horn') && getAvailableHornRows(player).length === 0) continue;
    return true;
  }
  return false;
}

function advanceTurnOrEndRound(state: GameState): void {
  const p = state.players.player;
  const a = state.players.ai;

  // Auto-pass any side that has literally 0 legal actions (e.g. empty hand and leader used)
  if (!p.passed && !hasAnyPlayableAction(state, 'player')) {
    p.passed = true;
    makeLog(state, 'player', 'pass', '你已无牌可出，自动过牌', '本小局不再行动。');
  }
  if (!a.passed && !hasAnyPlayableAction(state, 'ai')) {
    a.passed = true;
    makeLog(state, 'ai', 'pass', '对手已无牌可出，自动过牌', '本小局对手不再行动。');
  }

  if (p.passed && a.passed) {
    resolveRound(state);
    return;
  }

  const nextSide = opponentOf(state.activeSide);
  if (!state.players[nextSide].passed) {
    state.activeSide = nextSide;
  }
  state.turn += 1;
  state.phase = state.activeSide === 'player' ? 'player_turn' : 'ai_turn';
}

function resolveRound(state: GameState): void {
  const pScore = computePlayerScore(state.players.player, state.weather).total;
  const aScore = computePlayerScore(state.players.ai, state.weather).total;

  let winner: PlayerSide | 'draw' = 'draw';
  let noteZh = '';

  if (pScore > aScore) {
    winner = 'player';
    state.players.ai.gems = Math.max(0, state.players.ai.gems - 1);
    noteZh = `你以 ${pScore} : ${aScore} 赢得第 ${state.round} 小局！`;
  } else if (aScore > pScore) {
    winner = 'ai';
    state.players.player.gems = Math.max(0, state.players.player.gems - 1);
    noteZh = `对手以 ${aScore} : ${pScore} 赢得第 ${state.round} 小局。`;
  } else {
    // Draw! Check Nilfgaardian Empire passive
    const pNilf = state.players.player.faction === 'nilfgaard';
    const aNilf = state.players.ai.faction === 'nilfgaard';
    if (pNilf && !aNilf) {
      winner = 'player';
      state.players.ai.gems = Math.max(0, state.players.ai.gems - 1);
      noteZh = `双方 ${pScore} : ${aScore} 打平，触发你的尼弗迦德被动「平局获胜」！`;
    } else if (aNilf && !pNilf) {
      winner = 'ai';
      state.players.player.gems = Math.max(0, state.players.player.gems - 1);
      noteZh = `双方 ${pScore} : ${aScore} 打平，对手触发尼弗迦德被动「平局获胜」。`;
    } else {
      winner = 'draw';
      state.players.player.gems = Math.max(0, state.players.player.gems - 1);
      state.players.ai.gems = Math.max(0, state.players.ai.gems - 1);
      noteZh = `双方 ${pScore} : ${aScore} 平局，双方各失去 1 颗生命宝石。`;
    }
  }

  const summary: RoundSummary = {
    round: state.round,
    playerScore: pScore,
    aiScore: aScore,
    winner,
    playerCardsPlayed: state.currentRoundCardsPlayed.player,
    aiCardsPlayed: state.currentRoundCardsPlayed.ai,
    playerHandRemaining: state.players.player.hand.length,
    aiHandRemaining: state.players.ai.hand.length,
    noteZh,
  };
  state.roundSummaries.push(summary);

  makeLog(state, 'system', 'round_end', `第 ${state.round} 小局结算`, noteZh, {
    coachExplainZh:
      winner === 'player'
        ? `你剩余 ${state.players.player.hand.length} 张手牌，对手剩余 ${state.players.ai.hand.length} 张。记住：下一局不会补满 10 张牌，手牌越多越占优！`
        : `输掉一小局并不可怕！只要你本局比对手少交了牌，就能带着手牌优势在后两局完成反超！`,
  });

  // Check match end
  const pGems = state.players.player.gems;
  const aGems = state.players.ai.gems;
  if (pGems === 0 && aGems === 0) {
    state.winner = 'draw';
    state.phase = 'match_end';
    makeLog(state, 'system', 'info', '整场对局结束：平局', '双方同时耗尽最后 1 颗生命宝石。');
  } else if (aGems === 0) {
    state.winner = 'player';
    state.phase = 'match_end';
    makeLog(state, 'system', 'info', '恭喜获胜！', '你成功拿下两小局，赢得本场昆特牌胜利！');
  } else if (pGems === 0) {
    state.winner = 'ai';
    state.phase = 'match_end';
    makeLog(state, 'system', 'info', '本场惜败', '电脑赢得了两小局。别气馁，查看复盘报告找出制胜关键！');
  } else {
    state.phase = 'round_end';
  }
}

function clearBoardForNextRound(state: GameState): void {
  const sides: PlayerSide[] = ['player', 'ai'];
  const rows: CombatRow[] = ['melee', 'ranged', 'siege'];

  for (const side of sides) {
    const player = state.players[side];

    // Monsters faction passive: keep 1 random non-Hero, non-Decoy unit on battlefield
    let keptInstanceId: string | null = null;
    if (player.faction === 'monsters') {
      const eligible: { row: CombatRow; unit: CardInstance }[] = [];
      for (const row of rows) {
        for (const unit of player.board[row].units) {
          const def = getCardDef(unit.cardId);
          if (!def.isHero && !def.abilities.includes('decoy')) {
            eligible.push({ row, unit });
          }
        }
      }
      if (eligible.length > 0) {
        const pick = randomInt(state.rngState, eligible.length);
        state.rngState = pick.nextState;
        const chosen = eligible[pick.index];
        keptInstanceId = chosen.unit.instanceId;
        makeLog(
          state,
          side,
          'passive',
          `${side === 'player' ? '你' : '对手'}触发怪兽被动`,
          `「${getCardDef(chosen.unit.cardId).nameZh}」将留在下一局战场上！`
        );
      }
    }

    for (const row of rows) {
      const remaining: CardInstance[] = [];
      for (const unit of player.board[row].units) {
        if (unit.instanceId === keptInstanceId) {
          remaining.push(unit);
        } else {
          player.discard.push(unit);
        }
      }
      player.board[row].units = remaining;
      if (player.board[row].hornCard) {
        player.discard.push(player.board[row].hornCard!);
        player.board[row].hornCard = null;
      }
      player.board[row].leaderHornActive = false;
    }
    player.passed = false;
  }

  // Clear weather cards
  state.weather = [];
  state.weatherCards = [];
}

function startNextRound(state: GameState): void {
  const lastSummary = state.roundSummaries[state.roundSummaries.length - 1];

  clearBoardForNextRound(state);

  // Northern Realms passive: draw 1 card on winning a round
  if (lastSummary?.winner === 'player' && state.players.player.faction === 'northern_realms') {
    const drawn = drawCards(state, 'player', 1);
    if (drawn.length > 0) {
      makeLog(
        state,
        'player',
        'passive',
        '触发北方领域被动：胜局抽牌',
        `赢得上一局，你额外抽到了「${getCardDef(drawn[0].cardId).nameZh}」！`,
        { cardId: drawn[0].cardId }
      );
    }
  } else if (lastSummary?.winner === 'ai' && state.players.ai.faction === 'northern_realms') {
    const drawn = drawCards(state, 'ai', 1);
    if (drawn.length > 0) {
      makeLog(state, 'ai', 'passive', '对手触发北方领域被动', '对手赢得上一局，额外抽取了 1 张牌。');
    }
  }

  state.round += 1;
  state.turn = 1;
  state.currentRoundCardsPlayed = { player: 0, ai: 0 };

  // Skellige passive: at start of Round 3, resurrect 2 random non-Hero units from discard
  if (state.round === 3) {
    (['player', 'ai'] as PlayerSide[]).forEach((side) => {
      const player = state.players[side];
      if (player.faction === 'skellige') {
        const revivedNames: string[] = [];
        for (let count = 0; count < 2; count++) {
          const candidates = getRevivableDiscardUnits(player);
          if (candidates.length === 0) break;
          const pick = randomInt(state.rngState, candidates.length);
          state.rngState = pick.nextState;
          const target = candidates[pick.index];
          const idx = player.discard.findIndex((c) => c.instanceId === target.instanceId);
          if (idx !== -1) {
            const [revived] = player.discard.splice(idx, 1);
            const rDef = getCardDef(revived.cardId);
            const row: CombatRow =
              rDef.row === 'ranged' || rDef.row === 'siege' ? rDef.row : 'melee';
            player.board[row].units.push(revived);
            revivedNames.push(`「${rDef.nameZh}」`);
          }
        }
        if (revivedNames.length > 0) {
          makeLog(
            state,
            side,
            'passive',
            `${side === 'player' ? '你' : '对手'}触发史凯利格第 3 局被动`,
            `英灵回归！从弃牌堆自动复活了 ${revivedNames.join('、')}！`
          );
        }
      }
    });
  }

  // Winner of previous round starts next round (on draw, alternate firstPlayer)
  if (lastSummary?.winner === 'player' || lastSummary?.winner === 'ai') {
    state.activeSide = lastSummary.winner;
  } else {
    state.activeSide = opponentOf(state.firstPlayer);
  }

  // Check if either side starts with 0 playable actions
  const pCan = hasAnyPlayableAction(state, 'player');
  const aCan = hasAnyPlayableAction(state, 'ai');
  if (!pCan) state.players.player.passed = true;
  if (!aCan) state.players.ai.passed = true;

  if (state.players.player.passed && state.players.ai.passed) {
    resolveRound(state);
    return;
  }
  if (state.players[state.activeSide].passed) {
    state.activeSide = opponentOf(state.activeSide);
  }

  state.phase = state.activeSide === 'player' ? 'player_turn' : 'ai_turn';
  makeLog(
    state,
    'system',
    'info',
    `第 ${state.round} 小局开始`,
    state.activeSide === 'player' ? '本局由你先手出牌。' : '本局由对手先手出牌。'
  );
}

function performAiMulligan(state: GameState): void {
  const ai = state.players.ai;
  let swaps = MAX_MULLIGAN_SWAPS;

  while (swaps > 0 && ai.deck.length > 0) {
    // Swap duplicate muster cards or lowest weak non-special unit
    const seenMuster = new Set<string>();
    let swapIdx = -1;
    for (let i = 0; i < ai.hand.length; i++) {
      const def = getCardDef(ai.hand[i].cardId);
      if (def.musterGroup) {
        if (seenMuster.has(def.musterGroup)) {
          swapIdx = i;
          break;
        }
        seenMuster.add(def.musterGroup);
      }
    }
    if (swapIdx === -1) {
      // Swap very low strength non-ability unit (like PFI 1 strength)
      swapIdx = ai.hand.findIndex((c) => {
        const d = getCardDef(c.cardId);
        return d.type === 'unit' && d.baseStrength <= 2 && d.abilities.includes('none');
      });
    }
    if (swapIdx === -1) break;

    const [returned] = ai.hand.splice(swapIdx, 1);
    ai.deck.push(returned);
    const shuffled = shuffleArray(ai.deck, state.rngState);
    ai.deck = shuffled.result;
    state.rngState = shuffled.nextState;
    const drawn = ai.deck.shift();
    if (drawn) ai.hand.push(drawn);
    swaps--;
  }
}

export function dispatchAction(prevState: GameState, action: GameAction): GameState {
  const validation = validateAction(prevState, action);
  if (!validation.valid) {
    throw new Error(validation.reasonZh ?? '非法操作');
  }

  const state = cloneState(prevState);

  switch (action.type) {
    case 'FORFEIT': {
      state.winner = opponentOf(action.side);
      state.players[action.side].gems = 0;
      state.phase = 'match_end';
      makeLog(
        state,
        action.side,
        'info',
        action.side === 'player' ? '你选择了认输整场比赛' : '对手认输',
        '对局已结束。注意：认输会直接结束整场比赛，而「过牌」只是放弃当前小局。'
      );
      return state;
    }

    case 'START_NEXT_ROUND': {
      startNextRound(state);
      return state;
    }

    case 'MULLIGAN_SWAP': {
      const player = state.players.player;
      const idx = player.hand.findIndex((c) => c.instanceId === action.instanceId);
      const [returned] = player.hand.splice(idx, 1);
      player.deck.push(returned);
      const shuffled = shuffleArray(player.deck, state.rngState);
      player.deck = shuffled.result;
      state.rngState = shuffled.nextState;
      const drawn = player.deck.shift()!;
      player.hand.push(drawn);
      state.mulliganSwapsLeft -= 1;

      makeLog(
        state,
        'player',
        'mulligan',
        '起手换牌',
        `将「${getCardDef(returned.cardId).nameZh}」换回牌组，抽到了「${getCardDef(drawn.cardId).nameZh}」。`
      );

      if (state.mulliganSwapsLeft <= 0) {
        performAiMulligan(state);
        state.phase = state.activeSide === 'player' ? 'player_turn' : 'ai_turn';
      }
      return state;
    }

    case 'MULLIGAN_DONE': {
      state.mulliganSwapsLeft = 0;
      performAiMulligan(state);
      state.phase = state.activeSide === 'player' ? 'player_turn' : 'ai_turn';
      makeLog(
        state,
        'system',
        'info',
        '换牌完成，第 1 小局正式开始',
        state.activeSide === 'player' ? '轮到你先手出牌！' : '轮到电脑先手出牌。'
      );
      return state;
    }

    case 'PASS': {
      const player = state.players[action.side];
      player.passed = true;
      const score = computePlayerScore(player, state.weather).total;
      makeLog(
        state,
        action.side,
        'pass',
        action.side === 'player' ? '你选择了过牌' : '对手选择了过牌',
        `当前锁定战力 ${score} 点，剩余 ${player.hand.length} 张手牌留待下一小局。`,
        {
          coachExplainZh:
            action.side === 'ai'
              ? '对手已经过牌，本小局不会再出任何牌！你现在可以精准算好需要多少分反超，或者直接过牌省手牌。'
              : '过牌不是认输！你保留了所有剩余手牌进入下一局，如果对手想赢这局就必须继续交牌。',
        }
      );
      advanceTurnOrEndRound(state);
      return state;
    }

    case 'PLAY_CARD': {
      const player = state.players[action.side];
      const idx = player.hand.findIndex((c) => c.instanceId === action.instanceId);
      const cardInst = player.hand[idx];
      const def = getCardDef(cardInst.cardId);

      // Interactive target selections when player didn't pass target directly
      if (def.row === 'agile' && !action.targetRow) {
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_row',
          actor: action.side,
          sourceCardInstanceId: cardInst.instanceId,
          allowedRows: ['melee', 'ranged'],
          promptZh: `敏捷单位「${def.nameZh}」：请选择要放置到近战排还是远程排！`,
        };
        return state;
      }

      if (def.abilities.includes('decoy') && !action.targetInstanceId) {
        const targets = getDecoyableBoardUnits(player);
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_decoy_target',
          actor: action.side,
          sourceCardInstanceId: cardInst.instanceId,
          allowedTargetIds: targets.map((t) => t.unit.instanceId),
          promptZh: '诱饵生效：请点击己方战场上要收回手牌的 1 张非英雄单位！',
        };
        return state;
      }

      if (def.abilities.includes('commanders_horn') && !action.targetRow) {
        const rows = getAvailableHornRows(player);
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_horn_row',
          actor: action.side,
          sourceCardInstanceId: cardInst.instanceId,
          allowedRows: rows,
          promptZh: '指挥官号角：请选择要战力翻倍的己方战斗排！',
        };
        return state;
      }

      // Remove from hand and record card played
      player.hand.splice(idx, 1);
      state.currentRoundCardsPlayed[action.side] += 1;

      // Resolve by card category
      if (def.abilities.includes('clear_weather')) {
        applyClearWeather(state, action.side, cardInst);
        advanceTurnOrEndRound(state);
        return state;
      }

      if (def.type === 'weather') {
        applyWeatherCard(state, action.side, cardInst);
        advanceTurnOrEndRound(state);
        return state;
      }

      if (def.type === 'special' && def.abilities.includes('scorch')) {
        player.discard.push(cardInst);
        executeScorch(state, action.side, { sourceName: '灼烧' });
        advanceTurnOrEndRound(state);
        return state;
      }

      if (def.abilities.includes('commanders_horn') && action.targetRow) {
        player.board[action.targetRow].hornCard = cardInst;
        makeLog(
          state,
          action.side,
          'ability',
          `${action.side === 'player' ? '你' : '对手'}吹响了指挥官号角`,
          `${ROW_LABELS_ZH[action.targetRow]}所有非英雄单位战力翻倍（×2）！`,
          { cardId: def.id }
        );
        advanceTurnOrEndRound(state);
        return state;
      }

      if (def.abilities.includes('decoy') && action.targetInstanceId) {
        const found = getDecoyableBoardUnits(player).find(
          (t) => t.unit.instanceId === action.targetInstanceId
        )!;
        const units = player.board[found.row].units;
        const uIdx = units.findIndex((u) => u.instanceId === found.unit.instanceId);
        const [pickedUp] = units.splice(uIdx, 1, cardInst);
        player.hand.push(pickedUp);
        const pDef = getCardDef(pickedUp.cardId);
        makeLog(
          state,
          action.side,
          'ability',
          `${action.side === 'player' ? '你' : '对手'}用诱饵收回了「${pDef.nameZh}」`,
          `「${pDef.nameZh}」已回到手牌，可再次打出！诱饵留在原位（0点）。`,
          {
            cardId: def.id,
            coachExplainZh: pDef.abilities.includes('spy')
              ? '太棒了！用诱饵回收对手送来的间谍，接下来你就可以反手把间谍打回去白嫖 2 张牌！'
              : '诱饵既能回收强力功能卡再次触发，也能让你在不亏损手牌的情况下多拖一回合。',
          }
        );
        advanceTurnOrEndRound(state);
        return state;
      }

      // Unit or Hero card
      const pausedForSelection = placeUnitOnBoard(
        state,
        action.side,
        cardInst,
        action.targetRow,
        0,
        action.targetInstanceId
      );
      if (!pausedForSelection) {
        advanceTurnOrEndRound(state);
      }
      return state;
    }

    case 'USE_LEADER': {
      const player = state.players[action.side];
      const opp = state.players[opponentOf(action.side)];
      const leaderDef = getCardDef(player.leaderId);
      const ability = leaderDef.leaderAbilityId!;

      // Selections needed for player
      if (ability === 'emhyr_relentless' && !action.targetInstanceId && action.side === 'player') {
        const targets = getRevivableDiscardUnits(opp);
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_enemy_discard',
          actor: 'player',
          allowedTargetIds: targets.map((c) => c.instanceId),
          promptZh: '恩希尔·冷酷无情：请从对手弃牌堆挑选 1 张非英雄单位加入你的手牌！',
        };
        return state;
      }

      if (ability === 'eredin_destroyer_of_worlds' && !action.targetInstanceId && action.side === 'player') {
        const targets = getRevivableDiscardUnits(player);
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_own_discard',
          actor: 'player',
          allowedTargetIds: targets.map((c) => c.instanceId),
          promptZh: '艾瑞汀·世界毁灭者：请从己方弃牌堆挑选 1 张非英雄单位收回手牌！',
        };
        return state;
      }

      if (ability === 'eredin_commander_red_riders' && !action.targetInstanceId && action.side === 'player') {
        const weathers = player.deck.filter(
          (c) => getCardDef(c.cardId).type === 'weather' && !getCardDef(c.cardId).abilities.includes('clear_weather')
        );
        state.phase = 'selecting_target';
        state.pendingSelection = {
          type: 'choose_deck_weather',
          actor: 'player',
          allowedTargetIds: weathers.map((c) => c.instanceId),
          promptZh: '艾瑞汀·狂猎骑士团指挥官：请从牌组选择 1 张天气卡立即打出！',
        };
        return state;
      }

      player.leaderUsed = true;
      const actorLabel = action.side === 'player' ? '你' : '对手';

      switch (ability) {
        case 'foltest_siege_master':
          player.board.siege.leaderHornActive = true;
          makeLog(state, action.side, 'leader', `${actorLabel}发动领袖「${leaderDef.nameZh}」`, '己方攻城排所有非英雄单位战力翻倍！', { cardId: leaderDef.id });
          break;
        case 'foltest_lord_commander':
          applyClearWeather(state, action.side);
          break;
        case 'foltest_king_of_temeria': {
          const idx = player.deck.findIndex((c) => c.cardId === 'sp_impenetrable_fog');
          if (idx !== -1) {
            const [fog] = player.deck.splice(idx, 1);
            applyWeatherCard(state, action.side, fog);
          }
          break;
        }
        case 'emhyr_his_imperial_majesty': {
          const shuffledHand = shuffleArray(opp.hand, state.rngState);
          state.rngState = shuffledHand.nextState;
          const revealed = shuffledHand.result.slice(0, 3);
          player.revealedEnemyInstanceIds = revealed.map((c) => c.instanceId);
          makeLog(
            state,
            action.side,
            'leader',
            `${actorLabel}发动领袖「${leaderDef.nameZh}」`,
            action.side === 'player'
              ? `窥视了对手 3 张手牌：${revealed.map((c) => `「${getCardDef(c.cardId).nameZh}」`).join('、')}。`
              : `对手查看了你手中的 ${revealed.length} 张牌。`,
            { cardId: leaderDef.id }
          );
          break;
        }
        case 'emhyr_relentless': {
          const targets = getRevivableDiscardUnits(opp);
          const pickId = action.targetInstanceId ?? targets[0]?.instanceId;
          const idx = opp.discard.findIndex((c) => c.instanceId === pickId);
          if (idx !== -1) {
            const [stolen] = opp.discard.splice(idx, 1);
            player.hand.push(stolen);
            makeLog(
              state,
              action.side,
              'leader',
              `${actorLabel}发动领袖「${leaderDef.nameZh}」`,
              `从对手弃牌堆抽取了「${getCardDef(stolen.cardId).nameZh}」加入手牌！`,
              { cardId: leaderDef.id }
            );
          }
          break;
        }
        case 'emhyr_white_flame': {
          const idx = player.deck.findIndex((c) => c.cardId === 'sp_torrential_rain');
          if (idx !== -1) {
            const [rain] = player.deck.splice(idx, 1);
            applyWeatherCard(state, action.side, rain);
          }
          break;
        }
        case 'eredin_bringer_of_death':
          player.board.melee.leaderHornActive = true;
          makeLog(state, action.side, 'leader', `${actorLabel}发动领袖「${leaderDef.nameZh}」`, '己方近战排所有非英雄单位战力翻倍！', { cardId: leaderDef.id });
          break;
        case 'eredin_commander_red_riders': {
          const idx = action.targetInstanceId
            ? player.deck.findIndex((c) => c.instanceId === action.targetInstanceId)
            : player.deck.findIndex((c) => getCardDef(c.cardId).type === 'weather');
          if (idx !== -1) {
            const [w] = player.deck.splice(idx, 1);
            applyWeatherCard(state, action.side, w);
          }
          break;
        }
        case 'eredin_destroyer_of_worlds': {
          const targets = getRevivableDiscardUnits(player);
          const pickId = action.targetInstanceId ?? targets[0]?.instanceId;
          const idx = player.discard.findIndex((c) => c.instanceId === pickId);
          if (idx !== -1) {
            const [restored] = player.discard.splice(idx, 1);
            player.hand.push(restored);
            makeLog(
              state,
              action.side,
              'leader',
              `${actorLabel}发动领袖「${leaderDef.nameZh}」`,
              `从己方弃牌堆回收了「${getCardDef(restored.cardId).nameZh}」回到手牌。`,
              { cardId: leaderDef.id }
            );
          }
          break;
        }
        case 'francesca_beautiful':
          player.board.ranged.leaderHornActive = true;
          makeLog(state, action.side, 'leader', `${actorLabel}发动领袖「${leaderDef.nameZh}」`, '己方远程排所有非英雄单位战力翻倍！', { cardId: leaderDef.id });
          break;
        case 'francesca_pureblood': {
          const idx = player.deck.findIndex((c) => c.cardId === 'sp_biting_frost');
          if (idx !== -1) {
            const [frost] = player.deck.splice(idx, 1);
            applyWeatherCard(state, action.side, frost);
          }
          break;
        }
        case 'francesca_queen':
          executeScorch(state, action.side, {
            side: opponentOf(action.side),
            row: 'melee',
            minRowStrength: 10,
            sourceName: leaderDef.nameZh,
          });
          break;
        case 'crach_an_craite': {
          (['player', 'ai'] as PlayerSide[]).forEach((s) => {
            const pl = state.players[s];
            pl.deck.push(...pl.discard);
            pl.discard = [];
            const sh = shuffleArray(pl.deck, state.rngState);
            pl.deck = sh.result;
            state.rngState = sh.nextState;
          });
          makeLog(state, action.side, 'leader', `${actorLabel}发动领袖「${leaderDef.nameZh}」`, '双方弃牌堆所有卡牌已洗回各自牌组！', { cardId: leaderDef.id });
          break;
        }
        default:
          break;
      }

      advanceTurnOrEndRound(state);
      return state;
    }

    case 'RESOLVE_SELECTION': {
      const sel = state.pendingSelection!;
      state.pendingSelection = null;

      if (sel.type === 'choose_scoiatael_first' && action.chosenFirst) {
        state.firstPlayer = action.chosenFirst;
        state.activeSide = action.chosenFirst;
        state.phase = 'mulligan';
        makeLog(
          state,
          'player',
          'passive',
          '松鼠党先手决定',
          action.chosenFirst === 'player' ? '你选择由自己先手出牌。' : '你选择让对手先手出牌，获得后手主动权！'
        );
        return state;
      }

      if (sel.type === 'choose_row' && sel.sourceCardInstanceId && action.chosenRow) {
        state.phase = sel.actor === 'player' ? 'player_turn' : 'ai_turn';
        return dispatchAction(state, {
          type: 'PLAY_CARD',
          side: sel.actor,
          instanceId: sel.sourceCardInstanceId,
          targetRow: action.chosenRow,
        });
      }

      if (sel.type === 'choose_horn_row' && sel.sourceCardInstanceId && action.chosenRow) {
        state.phase = sel.actor === 'player' ? 'player_turn' : 'ai_turn';
        return dispatchAction(state, {
          type: 'PLAY_CARD',
          side: sel.actor,
          instanceId: sel.sourceCardInstanceId,
          targetRow: action.chosenRow,
        });
      }

      if (sel.type === 'choose_decoy_target' && sel.sourceCardInstanceId && action.chosenInstanceId) {
        state.phase = sel.actor === 'player' ? 'player_turn' : 'ai_turn';
        return dispatchAction(state, {
          type: 'PLAY_CARD',
          side: sel.actor,
          instanceId: sel.sourceCardInstanceId,
          targetInstanceId: action.chosenInstanceId,
        });
      }

      if (sel.type === 'choose_medic_target' && action.chosenInstanceId) {
        const player = state.players[sel.actor];
        const idx = player.discard.findIndex((c) => c.instanceId === action.chosenInstanceId);
        const [revived] = player.discard.splice(idx, 1);
        const rDef = getCardDef(revived.cardId);
        makeLog(
          state,
          sel.actor,
          'ability',
          `医生复活了「${rDef.nameZh}」`,
          '从弃牌堆直接拉回战场并触发其能力！',
          { cardId: rDef.id }
        );
        const pausedAgain = placeUnitOnBoard(state, sel.actor, revived, undefined, 1);
        if (!pausedAgain) {
          advanceTurnOrEndRound(state);
        }
        return state;
      }

      if (
        (sel.type === 'choose_enemy_discard' ||
          sel.type === 'choose_own_discard' ||
          sel.type === 'choose_deck_weather') &&
        action.chosenInstanceId
      ) {
        state.phase = sel.actor === 'player' ? 'player_turn' : 'ai_turn';
        return dispatchAction(state, {
          type: 'USE_LEADER',
          side: sel.actor,
          targetInstanceId: action.chosenInstanceId,
        });
      }

      return state;
    }
  }
}
