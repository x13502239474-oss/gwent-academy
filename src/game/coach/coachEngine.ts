import { getCardDef, ROW_LABELS_ZH } from '../../data/cards';
import type {
  ActionPreview,
  CoachRecommendation,
  CombatRow,
  GameAction,
  GameState,
  MatchReplayAnalysis,
  PassAdvice,
} from '../../types/game';
import {
  canUseLeader,
  dispatchAction,
  getAvailableHornRows,
  getDecoyableBoardUnits,
  getRevivableDiscardUnits,
  validateAction,
} from '../engine/engine';
import {
  computePlayerScore,
  computeRowScore,
  findHighestNonHeroUnits,
} from '../scoring/calculator';

export function previewAction(state: GameState, action: GameAction): ActionPreview {
  const currentPlayerScore = computePlayerScore(state.players.player, state.weather).total;
  const currentAiScore = computePlayerScore(state.players.ai, state.weather).total;

  const check = validateAction(state, action);
  if (!check.valid) {
    return {
      valid: false,
      errorZh: check.reasonZh,
      currentPlayerScore,
      currentAiScore,
      predictedPlayerScore: currentPlayerScore,
      predictedAiScore: currentAiScore,
      abilitiesTriggeredZh: [],
      warningsZh: [check.reasonZh ?? '该操作当前不合法。'],
      isRisky: true,
    };
  }

  const abilitiesTriggeredZh: string[] = [];
  const warningsZh: string[] = [];
  let needsTargetPromptZh: string | undefined;

  if (action.type === 'PLAY_CARD') {
    const inst = state.players.player.hand.find((c) => c.instanceId === action.instanceId)!;
    const def = getCardDef(inst.cardId);

    if (def.isHero) abilitiesTriggeredZh.push('英雄免疫：不受天气、灼烧、号角影响');
    if (def.abilities.includes('spy')) {
      abilitiesTriggeredZh.push(`间谍：给对手 +${def.baseStrength} 点，你抽 2 张牌`);
      if (state.players.ai.passed && currentPlayerScore <= currentAiScore + def.baseStrength) {
        warningsZh.push('提示：对手已经过牌，打间谍会给对手加分，请确认之后能否反超或计划放弃本局。');
      }
    }
    if (def.abilities.includes('medic')) {
      const rev = getRevivableDiscardUnits(state.players.player);
      if (rev.length === 0) {
        warningsZh.push('注意：你当前弃牌堆中没有可复活的非英雄单位，此时打出医生会浪费复活能力！');
      } else {
        abilitiesTriggeredZh.push(`医生：可从弃牌堆 ${rev.length} 名候选单位中复活 1 名`);
        needsTargetPromptZh = '确认打出后，将弹出弃牌堆供你挑选复活单位。';
      }
    }
    if (def.abilities.includes('muster') && def.musterGroup) {
      const countInDeckOrHand =
        state.players.player.deck.filter((c) => getCardDef(c.cardId).musterGroup === def.musterGroup).length +
        state.players.player.hand.filter(
          (c) => c.instanceId !== inst.instanceId && getCardDef(c.cardId).musterGroup === def.musterGroup
        ).length;
      if (countInDeckOrHand > 0) {
        abilitiesTriggeredZh.push(`集结：将额外召唤 ${countInDeckOrHand} 张同组同伴上场！`);
      }
    }
    if (def.abilities.includes('tight_bond')) {
      abilitiesTriggeredZh.push('紧密连携：同排存在同名卡牌时战力成倍提升');
    }
    if (def.abilities.includes('morale_boost')) {
      abilitiesTriggeredZh.push('士气鼓舞：同排其他所有非英雄队友 +1 战力');
    }
    if (def.abilities.includes('agile') && !action.targetRow) {
      needsTargetPromptZh = '敏捷单位：确认后可选择放置到近战排或远程排。';
    }
    if (def.abilities.includes('decoy') && !action.targetInstanceId) {
      needsTargetPromptZh = '诱饵：确认后请选择己方战场上 1 张非英雄单位收回手牌。';
    }
    if (def.abilities.includes('commanders_horn')) {
      if (!action.targetRow) {
        needsTargetPromptZh = '指挥官号角：确认后请选择要翻倍的己方战斗排。';
      } else if (computeRowScore(state.players.player, action.targetRow, state.weather) === 0) {
        warningsZh.push(`注意：你选择的${ROW_LABELS_ZH[action.targetRow]}目前没有非英雄战力，提前吹号角可能被对手天气针对。`);
      }
    }

    // Scorch self-damage check!
    if (def.abilities.includes('scorch')) {
      const { maxStrength, targets } = findHighestNonHeroUnits(
        state,
        def.type === 'unit' ? { excludeInstanceId: inst.instanceId } : undefined
      );
      const myHits = targets.filter((t) => t.side === 'player');
      const aiHits = targets.filter((t) => t.side === 'ai');
      if (targets.length === 0) {
        warningsZh.push('注意：战场上目前没有任何可被灼烧的非英雄单位，使用将直接空放！');
      } else if (myHits.length > 0) {
        const names = myHits.map((m) => `「${getCardDef(m.instance.cardId).nameZh}」(${m.strength}点)`).join('、');
        warningsZh.push(
          `高危提醒：你自己的战场上存在全场最高战力（${maxStrength}点）单位 ${names}！使用灼烧会同时摧毁己方单位${aiHits.length === 0 ? '，且不会伤到对手！' : '！'}`
        );
      } else {
        abilitiesTriggeredZh.push(
          `灼烧将精准摧毁对手 ${aiHits.length} 张 ${maxStrength} 点最高战力单位！`
        );
      }
    }

    // Row Scorch threshold check
    if (def.abilities.includes('scorch_melee') || def.abilities.includes('scorch_siege')) {
      const targetRow: CombatRow = def.abilities.includes('scorch_melee') ? 'melee' : 'siege';
      const oppRowScore = computeRowScore(state.players.ai, targetRow, state.weather);
      if (oppRowScore < 10) {
        warningsZh.push(
          `提示：对手${ROW_LABELS_ZH[targetRow]}当前总战力仅 ${oppRowScore} 点（需 ≥ 10 点才触发烧毁效果）。`
        );
      } else {
        abilitiesTriggeredZh.push(`满足 ≥ 10 点条件！将烧毁对手${ROW_LABELS_ZH[targetRow]}最高分非英雄单位！`);
      }
    }

    // Clear weather when no weather active
    if (def.abilities.includes('clear_weather') && state.weather.length === 0) {
      warningsZh.push('注意：当前战场没有任何恶劣天气，打出「晴天」不会产生效果。');
    }
  }

  // Simulate state for exact predicted score (if no target is pending)
  let predictedPlayerScore = currentPlayerScore;
  let predictedAiScore = currentAiScore;
  try {
    let simAction: GameAction = action;
    if (action.type === 'PLAY_CARD') {
      const inst = state.players.player.hand.find((c) => c.instanceId === action.instanceId);
      if (inst) {
        const def = getCardDef(inst.cardId);
        if (def.row === 'agile' && !action.targetRow) {
          simAction = { ...action, targetRow: 'melee' };
        }
        if (def.abilities.includes('commanders_horn') && !action.targetRow) {
          const rows = getAvailableHornRows(state.players.player);
          if (rows.length > 0) {
            const bestRow = [...rows].sort(
              (a, b) =>
                computeRowScore(state.players.player, b, state.weather) -
                computeRowScore(state.players.player, a, state.weather)
            )[0];
            simAction = { ...action, targetRow: bestRow };
          }
        }
      }
    }
    const next = dispatchAction(state, simAction);
    if (next.phase !== 'selecting_target') {
      predictedPlayerScore = computePlayerScore(next.players.player, next.weather).total;
      predictedAiScore = computePlayerScore(next.players.ai, next.weather).total;

      // Weather self-harm check
      if (action.type === 'PLAY_CARD') {
        const inst = state.players.player.hand.find((c) => c.instanceId === action.instanceId);
        if (
          inst &&
          getCardDef(inst.cardId).type === 'weather' &&
          !getCardDef(inst.cardId).abilities.includes('clear_weather')
        ) {
          const myLoss = currentPlayerScore - predictedPlayerScore;
          const aiLoss = currentAiScore - predictedAiScore;
          if (myLoss > 0 && myLoss >= aiLoss) {
            warningsZh.push(
              `天气反噬提醒：天气对双方同时生效！这张天气牌会让你损失 ${myLoss} 点，而对手只损失 ${aiLoss} 点！`
            );
          } else if (myLoss > 0) {
            warningsZh.push(`提示：这张天气会让对手损失 ${aiLoss} 点，但你也会损失 ${myLoss} 点。`);
          }
        }
      }
    }
  } catch {
    // Ignore simulation errors for incomplete multi-step targets
  }

  return {
    valid: true,
    currentPlayerScore,
    currentAiScore,
    predictedPlayerScore,
    predictedAiScore,
    abilitiesTriggeredZh,
    needsTargetPromptZh,
    warningsZh,
    isRisky: warningsZh.length > 0,
  };
}

export function getPassAdvice(state: GameState): PassAdvice {
  const p = state.players.player;
  const ai = state.players.ai;
  const pScore = computePlayerScore(p, state.weather).total;
  const aiScore = computePlayerScore(ai, state.weather).total;
  const diff = pScore - aiScore;
  const handDiff = p.hand.length - ai.hand.length;
  const nilfWinDraw = p.faction === 'nilfgaard' && ai.faction !== 'nilfgaard';
  const currentlyWinning = diff > 0 || (diff === 0 && nilfWinDraw);

  if (ai.passed) {
    if (currentlyWinning) {
      return {
        shouldConsiderPass: true,
        tone: 'recommend_pass',
        headlineZh: '强烈建议过牌：你已经稳赢本小局！',
        detailZh: `对手已经过牌无法再出牌，而你当前 ${pScore} : ${aiScore} 领先。现在立刻过牌就能赢下这一局并省下全部手牌！`,
      };
    }
    const need = aiScore - pScore + (nilfWinDraw ? 0 : 1);
    if (p.gems === 1) {
      return {
        shouldConsiderPass: false,
        tone: 'must_push',
        headlineZh: `本局不能放弃：还差 ${need} 点即可反超！`,
        detailZh: `你只剩最后 1 颗生命宝石，过牌会直接输掉整场比赛。对手已过牌不会再涨分，请用最少的牌凑够 ${need} 点赢下本局。`,
      };
    }
    if (need > 22 && handDiff <= 0) {
      return {
        shouldConsiderPass: true,
        tone: 'recommend_pass',
        headlineZh: `建议考虑战略过牌（差距 ${need} 点）`,
        detailZh: `追平需要大量手牌，但你还有 2 颗宝石。主动让出这一局并保留剩余 ${p.hand.length} 张手牌，后两局更容易反败为胜。`,
      };
    }
    return {
      shouldConsiderPass: false,
      tone: 'can_continue',
      headlineZh: `可精准反超：仅需补足 ${need} 点`,
      detailZh: `对手已经过牌锁定了 ${aiScore} 分，如果你能用 1~2 张牌补够 ${need} 点，拿下本局会非常划算。`,
    };
  }

  // Opponent hasn't passed yet
  if (p.gems === 1 && !currentlyWinning) {
    return {
      shouldConsiderPass: false,
      tone: 'must_push',
      headlineZh: '决胜局需坚持战斗',
      detailZh: '你目前只剩 1 颗生命宝石且暂时落后，不能轻易过牌，需努力追上比分。',
    };
  }

  if (state.round === 1 && diff <= -18 && state.currentRoundCardsPlayed.ai >= state.currentRoundCardsPlayed.player + 1) {
    return {
      shouldConsiderPass: true,
      tone: 'recommend_pass',
      headlineZh: '当前建议：可考虑战略性过牌',
      detailZh: `你虽然暂时以 ${pScore} : ${aiScore} 落后，但对方已经消耗了更多手牌（你还剩 ${p.hand.length} 张，对方剩 ${ai.hand.length} 张）。继续硬追可能导致后两局没牌可打。`,
    };
  }

  if (state.round === 1 && diff >= 16 && handDiff >= 0 && state.currentRoundCardsPlayed.player >= 2) {
    return {
      shouldConsiderPass: true,
      tone: 'recommend_pass',
      headlineZh: '可考虑过牌向对手施压',
      detailZh: `你领先 ${diff} 点且手牌不落下风。此时过牌，对手要么放弃第 1 局，要么被迫多交 2 张以上手牌来追分，无论哪种你都赚！`,
    };
  }

  if (state.round === 2 && p.gems === 2 && ai.gems === 1 && handDiff >= 1) {
    return {
      shouldConsiderPass: true,
      tone: 'can_continue',
      headlineZh: '你手握 1 局胜势，可自由掌控节奏',
      detailZh: `因为你赢了第 1 局，第 2 局既可以适当出低价值牌逼迫对手交出王牌，也可以直接过牌带着手牌优势进入第 3 局决胜。`,
    };
  }

  return {
    shouldConsiderPass: false,
    tone: 'neutral',
    headlineZh: '战局胶着，建议继续出牌观察',
    detailZh: `目前比分 ${pScore} : ${aiScore}，你手牌 ${p.hand.length} 张 vs 对手 ${ai.hand.length} 张，可优先打间谍或稳健单位争夺主动权。`,
  };
}

export function getCoachRecommendations(state: GameState): CoachRecommendation[] {
  if (state.phase !== 'player_turn' || state.activeSide !== 'player') return [];

  const recs: CoachRecommendation[] = [];
  const p = state.players.player;
  const ai = state.players.ai;
  const pScore = computePlayerScore(p, state.weather).total;
  const aiScore = computePlayerScore(ai, state.weather).total;
  const passAdvice = getPassAdvice(state);

  if (passAdvice.tone === 'recommend_pass') {
    recs.push({
      actionType: 'pass',
      titleZh: '考虑过牌（Pass）',
      reasonZh: passAdvice.detailZh,
      priority: 'high',
      predictedPlayerDelta: 0,
      predictedAiDelta: 0,
    });
  }

  // Check if player has Decoy and enemy Spy sits on player's board!
  const decoyCard = p.hand.find((c) => getCardDef(c.cardId).abilities.includes('decoy'));
  const spyOnMyBoard = getDecoyableBoardUnits(p).find((t) =>
    getCardDef(t.unit.cardId).abilities.includes('spy')
  );
  if (decoyCard && spyOnMyBoard) {
    const spyDef = getCardDef(spyOnMyBoard.unit.cardId);
    recs.push({
      actionType: 'play_card',
      instanceId: decoyCard.instanceId,
      cardId: decoyCard.cardId,
      titleZh: `用「诱饵」回收敌方间谍「${spyDef.nameZh}」`,
      reasonZh: `对手刚才把间谍放到了你的战场！现在用诱饵把它收回手牌，下回合就能反打回去白抽 2 张牌！`,
      priority: 'high',
      predictedPlayerDelta: -spyDef.baseStrength,
      predictedAiDelta: 0,
    });
  }

  // Evaluate each card in hand
  for (const card of p.hand) {
    const def = getCardDef(card.cardId);
    if (def.abilities.includes('decoy') && spyOnMyBoard) continue;

    const preview = previewAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: card.instanceId,
    });
    if (!preview.valid) continue;

    const pDelta = preview.predictedPlayerScore - preview.currentPlayerScore;
    const aiDelta = preview.predictedAiScore - preview.currentAiScore;
    const netSwing = pDelta - aiDelta;

    if (def.abilities.includes('spy') && !ai.passed) {
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: `打出间谍「${def.nameZh}」`,
        reasonZh: `虽然会给对手增加 ${def.baseStrength} 点战力，但你能立刻抽取 2 张新牌！手牌优势是赢得三局两胜的关键。`,
        priority: 'high',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
      continue;
    }

    if (def.abilities.includes('clear_weather') && state.weather.length > 0 && netSwing >= 6) {
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: '打出「晴天」解除恶劣天气',
        reasonZh: `清除天气后你的净战力优势将直接提升 +${netSwing} 点！`,
        priority: ai.passed ? 'high' : 'medium',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
      continue;
    }

    if (def.type === 'weather' && !def.abilities.includes('clear_weather') && !preview.isRisky && netSwing >= 8) {
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: `打出天气「${def.nameZh}」压制对手`,
        reasonZh: `对手该排战力密集，打出后对手大幅扣分，净赚 +${netSwing} 点差距！`,
        priority: 'high',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
      continue;
    }

    if (def.abilities.includes('scorch') && !preview.isRisky && aiDelta <= -8) {
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: `打出「${def.nameZh}」精准烧毁敌方主力`,
        reasonZh: `全场最高战力非英雄单位在对手那边，使用后不会误伤自己，直接削减对手 ${-aiDelta} 点！`,
        priority: 'high',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
      continue;
    }

    if (def.abilities.includes('medic') && getRevivableDiscardUnits(p).length > 0 && state.round >= 2) {
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: `打出医生「${def.nameZh}」复活墓地主力`,
        reasonZh: `你的弃牌堆中已有强力非英雄单位，一卡既加自身战力又能复活队友！`,
        priority: 'medium',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
      continue;
    }

    if (!preview.isRisky && netSwing >= 8) {
      const bondHint = def.abilities.includes('tight_bond')
        ? '可触发或准备紧密连携翻倍组合，'
        : def.abilities.includes('muster')
          ? '触发集结瞬间拉出同伴，'
          : def.isHero
            ? '金色英雄免疫天气与灼烧，'
            : '';
      recs.push({
        actionType: 'play_card',
        instanceId: card.instanceId,
        cardId: card.cardId,
        titleZh: `打出「${def.nameZh}」（预计 +${pDelta} 点）`,
        reasonZh: `${bondHint}能稳健提升你的战场战力${ai.passed && pScore + pDelta > aiScore ? '并直接反超对手！' : '。'}`,
        priority: netSwing >= 14 ? 'medium' : 'low',
        predictedPlayerDelta: pDelta,
        predictedAiDelta: aiDelta,
      });
    }
  }

  // Check leader recommendation
  if (canUseLeader(state, 'player').ok) {
    const lPreview = previewAction(state, { type: 'USE_LEADER', side: 'player' });
    const lNet =
      (lPreview.predictedPlayerScore - lPreview.currentPlayerScore) -
      (lPreview.predictedAiScore - lPreview.currentAiScore);
    if (lNet >= 10) {
      const leaderDef = getCardDef(p.leaderId);
      recs.push({
        actionType: 'use_leader',
        cardId: leaderDef.id,
        titleZh: `发动领袖「${leaderDef.nameZh}」`,
        reasonZh: `发动后预计立刻获得 +${lNet} 点净战力收益，且不消耗手牌！`,
        priority: 'high',
        predictedPlayerDelta: lPreview.predictedPlayerScore - lPreview.currentPlayerScore,
        predictedAiDelta: lPreview.predictedAiScore - lPreview.currentAiScore,
      });
    }
  }

  // Fallback recommendation if nothing matched high threshold
  if (recs.length === 0 && p.hand.length > 0) {
    const firstSafe = p.hand.find(
      (c) =>
        validateAction(state, { type: 'PLAY_CARD', side: 'player', instanceId: c.instanceId }).valid &&
        !getCardDef(c.cardId).abilities.includes('clear_weather') &&
        !getCardDef(c.cardId).abilities.includes('scorch')
    );
    if (firstSafe) {
      const def = getCardDef(firstSafe.cardId);
      recs.push({
        actionType: 'play_card',
        instanceId: firstSafe.instanceId,
        cardId: firstSafe.cardId,
        titleZh: `尝试打出「${def.nameZh}」`,
        reasonZh: '先稳妥出牌推进战局，同时观察对手的回应与手牌消耗。',
        priority: 'low',
        predictedPlayerDelta: def.baseStrength,
        predictedAiDelta: 0,
      });
    }
  }

  const priorityRank = { high: 3, medium: 2, low: 1 };
  return recs
    .sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority] || b.predictedPlayerDelta - a.predictedPlayerDelta)
    .slice(0, 3);
}

export function analyzeMatchReplay(state: GameState, deckName: string): MatchReplayAnalysis {
  const keyMomentsZh: string[] = [];
  const mistakesZh: string[] = [];
  const improvementsZh: string[] = [];

  for (const r of state.roundSummaries) {
    keyMomentsZh.push(
      `第 ${r.round} 小局：你 ${r.playerScore} : ${r.aiScore} 对手（${r.winner === 'player' ? '你获胜' : r.winner === 'ai' ? '对手获胜' : '平局'}），你消耗 ${r.playerCardsPlayed} 张牌，对手消耗 ${r.aiCardsPlayed} 张牌。`
    );

    if (r.round === 1 && r.winner === 'player' && r.playerCardsPlayed >= r.aiCardsPlayed + 3) {
      mistakesZh.push(
        `第 1 小局你使用了 ${r.playerCardsPlayed} 张牌，而对方只使用了 ${r.aiCardsPlayed} 张。虽然赢了第 1 局，但手牌大幅落后，导致后续轮次资源吃紧。`
      );
      improvementsZh.push('第 1 局如果发现需要多交 3 张以上手牌才能勉强赢下，可以果断选择过牌保留手牌优势。');
    }

    if (r.round === 1 && r.winner === 'ai' && r.playerCardsPlayed >= r.aiCardsPlayed + 2) {
      mistakesZh.push(
        `第 1 小局你多用了 ${r.playerCardsPlayed - r.aiCardsPlayed} 张牌却仍然输掉了该局，同时损失了小局和手牌资源。`
      );
      improvementsZh.push('当你已经明显落后且追分代价过大时，越早过牌越能保住后两局的翻盘资本。');
    }
  }

  // Scan actual game logs for verified tactical events
  for (const log of state.logs) {
    if (log.actor === 'player' && log.kind === 'ability' && log.titleZh.includes('灼烧') && log.detailZh.includes('我方')) {
      mistakesZh.push(`第 ${log.round} 小局：你的灼烧误伤了己方单位（${log.detailZh}）。`);
      improvementsZh.push('使用全场「灼烧」前，务必先核对全战场最高战力非英雄单位是不是在对手那边。');
    }
    if (log.actor === 'player' && log.kind === 'ability' && log.titleZh.includes('医生') && log.titleZh.includes('无复活目标')) {
      mistakesZh.push(`第 ${log.round} 小局：你在弃牌堆为空时打出了医生卡，浪费了宝贵的复活能力。`);
      improvementsZh.push('尽量把医生卡（如叶奈法、褐旗营医生）留到第 2 或第 3 小局复活高战力单位或间谍。');
    }
    if (log.actor === 'player' && log.kind === 'ability' && log.titleZh.includes('诱饵收回了')) {
      keyMomentsZh.push(`亮点操作：第 ${log.round} 小局你巧妙使用诱饵回收了场上单位！`);
    }
    if (log.actor === 'player' && log.kind === 'ability' && log.titleZh.includes('发动间谍')) {
      keyMomentsZh.push(`资源运营：第 ${log.round} 小局打出间谍扩大了手牌优势。`);
    }
  }

  if (!state.players.player.leaderUsed && getCardDef(state.players.player.leaderId).leaderAbilityId !== 'king_bran') {
    mistakesZh.push('整场比赛结束时你的主动领袖技能尚未使用，相当于白白浪费了一张免费强力底牌！');
    improvementsZh.push('每场比赛都有 1 次免费领袖技能，别忘了在关键小局点击左下角领袖卡发动！');
  }

  if (improvementsZh.length === 0) {
    improvementsZh.push(
      state.winner === 'player'
        ? '你的三轮资源分配相当稳健！可以尝试挑战更高难度的电脑，或去体验其他四个经典阵营的特色玩法。'
        : '可以去「战术训练场」专门练习过牌时机、间谍交换与防灼烧技巧，再来复仇！'
    );
  }

  const overallSummaryZh =
    state.winner === 'player'
      ? `本局表现出色！你共历时 ${state.roundSummaries.length} 个小局战胜了对手，对三轮节奏与手牌把控已初具功力。`
      : state.winner === 'draw'
        ? '双方势均力敌战成平手！记住尼弗迦德阵营拥有平局判胜的独特被动。'
        : '本局惜败但收获满满！昆特牌的精髓在于「舍得让出一局、用牌差赢下两局」，结合下方复盘点再战一局吧。';

  return {
    matchId: state.id,
    playedAt: Date.now(),
    mode: state.mode,
    difficulty: state.difficulty,
    playerFaction: state.players.player.faction,
    aiFaction: state.players.ai.faction,
    playerDeckName: deckName,
    winner: state.winner ?? 'draw',
    rounds: state.roundSummaries,
    keyMomentsZh: keyMomentsZh.slice(0, 6),
    mistakesZh,
    improvementsZh,
    overallSummaryZh,
  };
}
