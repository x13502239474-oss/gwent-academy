import { getCardDef } from '../../data/cards';
import type { CombatRow, GameAction, GameState } from '../../types/game';
import {
  canUseLeader,
  dispatchAction,
  getAvailableHornRows,
  getDecoyableBoardUnits,
  getRevivableDiscardUnits,
  validateAction,
} from '../engine/engine';
import { computePlayerScore, computeRowScore, findHighestNonHeroUnits } from '../scoring/calculator';

/**
 * Masks the player's hidden hand & deck before AI simulation so the AI
 * strictly operates only on public information + its own private hand.
 */
function maskOpponentPrivateInfo(state: GameState): GameState {
  const masked = structuredClone(state);
  const revealedSet = new Set(masked.players.ai.revealedEnemyInstanceIds);
  masked.players.player.hand = masked.players.player.hand.map((c, i) =>
    revealedSet.has(c.instanceId)
      ? c
      : { instanceId: `hidden_hand_${i}`, cardId: 'nr_ves' }
  );
  masked.players.player.deck = masked.players.player.deck.map((_, i) => ({
    instanceId: `hidden_deck_${i}`,
    cardId: 'nr_ves',
  }));
  return masked;
}

export function enumerateAiLegalActions(state: GameState): GameAction[] {
  if (state.phase !== 'ai_turn' || state.activeSide !== 'ai') return [];
  const ai = state.players.ai;
  const actions: GameAction[] = [{ type: 'PASS', side: 'ai' }];

  for (const card of ai.hand) {
    const def = getCardDef(card.cardId);

    if (def.abilities.includes('decoy')) {
      const targets = getDecoyableBoardUnits(ai);
      for (const t of targets) {
        actions.push({
          type: 'PLAY_CARD',
          side: 'ai',
          instanceId: card.instanceId,
          targetInstanceId: t.unit.instanceId,
        });
      }
      continue;
    }

    if (def.abilities.includes('commanders_horn')) {
      const rows = getAvailableHornRows(ai);
      for (const row of rows) {
        actions.push({
          type: 'PLAY_CARD',
          side: 'ai',
          instanceId: card.instanceId,
          targetRow: row,
        });
      }
      continue;
    }

    if (def.row === 'agile') {
      (['melee', 'ranged'] as CombatRow[]).forEach((row) => {
        actions.push({
          type: 'PLAY_CARD',
          side: 'ai',
          instanceId: card.instanceId,
          targetRow: row,
        });
      });
      continue;
    }

    actions.push({
      type: 'PLAY_CARD',
      side: 'ai',
      instanceId: card.instanceId,
    });
  }

  if (canUseLeader(state, 'ai').ok) {
    actions.push({ type: 'USE_LEADER', side: 'ai' });
  }

  return actions.filter((a) => validateAction(state, a).valid);
}

function estimateHandReserveValue(state: GameState): number {
  const ai = state.players.ai;
  let value = ai.hand.length * 9;
  for (const c of ai.hand) {
    const def = getCardDef(c.cardId);
    if (def.isHero) value += 5;
    if (def.abilities.includes('spy')) value += 10;
    if (def.abilities.includes('medic')) value += state.round < 3 ? 6 : 2;
    if (def.abilities.includes('decoy')) value += 4;
  }
  return value;
}

function shouldAiPass(state: GameState): boolean {
  const ai = state.players.ai;
  const player = state.players.player;
  const aiScore = computePlayerScore(ai, state.weather).total;
  const pScore = computePlayerScore(player, state.weather).total;
  const diff = aiScore - pScore;
  const handDiff = ai.hand.length - player.hand.length;
  const diffLevel = state.difficulty;

  // Must NOT pass if opponent has already passed and AI is losing and this is a must-win round (ai has 1 gem)
  if (player.passed) {
    const nilfgaardDrawWin = ai.faction === 'nilfgaard' && player.faction !== 'nilfgaard';
    const alreadyWinning = diff > 0 || (diff === 0 && nilfgaardDrawWin);
    if (alreadyWinning) return true; // Never waste extra cards when already winning against a passed opponent!
    // If AI only has 1 gem left, fight if possible
    if (ai.gems === 1) return false;
    // In Round 1 or with 2 gems, if deficit is huge (> 24) and hand isn't huge, concede round to save cards
    if (diff < -24 && diffLevel !== 'tutorial') return true;
    return false;
  }

  // Opponent hasn't passed yet
  if (ai.hand.length === 0 && !canUseLeader(state, 'ai').ok) return true;

  // Tutorial AI passes gently once it has played ~4-5 cards in R1/R2
  if (diffLevel === 'tutorial') {
    if (state.round === 1 && state.currentRoundCardsPlayed.ai >= 4 && (diff >= 8 || diff <= -14)) {
      return true;
    }
    if (state.round === 2 && ai.gems === 2 && state.currentRoundCardsPlayed.ai >= 3 && diff <= -10) {
      return true;
    }
    return false;
  }

  // Never voluntarily give up if on last gem (unless 0 cards)
  if (ai.gems === 1) {
    if (diff >= 28 && state.round === 2 && player.gems === 2 && ai.hand.length <= 3) {
      return true;
    }
    return false;
  }

  // Round 1 strategic passing
  if (state.round === 1) {
    // Huge lead + opponent already down on cards -> force opponent to burn cards to catch up
    if (diff >= (diffLevel === 'master' ? 14 : 18) && state.currentRoundCardsPlayed.ai >= 2 && handDiff >= 0) {
      return true;
    }
    // Deep deficit -> cut losses and preserve card advantage!
    if (diff <= (diffLevel === 'master' ? -18 : -24) && state.currentRoundCardsPlayed.player >= 2) {
      // Only pass if we don't have a spy we want to drop first
      const hasSpy = ai.hand.some((c) => getCardDef(c.cardId).abilities.includes('spy'));
      if (!hasSpy || diffLevel === 'easy') return true;
    }
  }

  // Round 2 when AI won Round 1 (ai.gems === 2, player.gems === 1):
  // Hard/Master can either dry-pass to go into R3 with card advantage, or bleed a bit
  if (state.round === 2 && ai.gems === 2 && player.gems === 1) {
    const hasSpy = ai.hand.some((c) => getCardDef(c.cardId).abilities.includes('spy'));
    if (diffLevel === 'master' && !hasSpy && state.currentRoundCardsPlayed.ai === 0 && handDiff >= 0) {
      // Dry-pass R2 to preserve full card advantage for R3!
      return true;
    }
    if (state.currentRoundCardsPlayed.ai >= 2 && diff <= -12 && !hasSpy) {
      return true;
    }
  }

  return false;
}

function scoreCandidateAction(baseState: GameState, action: GameAction): number {
  if (action.type === 'PASS') return -9999;

  const diffLevel = baseState.difficulty;
  const aiBefore = computePlayerScore(baseState.players.ai, baseState.weather).total;
  const pBefore = computePlayerScore(baseState.players.player, baseState.weather).total;
  const aiHandBefore = baseState.players.ai.hand.length;

  let nextState: GameState;
  try {
    nextState = dispatchAction(baseState, action);
  } catch {
    return -99999;
  }

  const aiAfter = computePlayerScore(nextState.players.ai, nextState.weather).total;
  const pAfter = computePlayerScore(nextState.players.player, nextState.weather).total;
  const netScoreSwing = (aiAfter - aiBefore) - (pAfter - pBefore);
  const handChange = nextState.players.ai.hand.length - aiHandBefore; // e.g., Spy: -1 + 2 = +1; Decoy: -1 + 1 = 0; Normal: -1

  let score = netScoreSwing * 1.4;

  // Card advantage weighting increases with AI difficulty
  const cardWeight =
    diffLevel === 'tutorial'
      ? 4
      : diffLevel === 'easy'
        ? 8
        : diffLevel === 'normal'
          ? 14
          : diffLevel === 'hard'
            ? 20
            : 26;
  score += handChange * cardWeight;

  if (action.type === 'PLAY_CARD') {
    const card = baseState.players.ai.hand.find((c) => c.instanceId === action.instanceId);
    if (card) {
      const def = getCardDef(card.cardId);

      // Spies are golden early/mid game, especially when not trying to close out a passed opponent
      if (def.abilities.includes('spy')) {
        if (!baseState.players.player.passed) {
          score += diffLevel === 'tutorial' ? 6 : 22;
        } else {
          // Only play spy against passed opponent if we still win or are conceding
          score -= 10;
        }
      }

      // Decoy strategy
      if (def.abilities.includes('decoy') && action.targetInstanceId) {
        const target = getDecoyableBoardUnits(baseState.players.ai).find(
          (t) => t.unit.instanceId === action.targetInstanceId
        );
        if (target) {
          const tDef = getCardDef(target.unit.cardId);
          if (tDef.abilities.includes('spy')) {
            score += diffLevel === 'tutorial' ? 5 : 42; // Huge priority to recycle enemy spy!
          } else if (tDef.abilities.includes('medic') || tDef.abilities.includes('scorch_melee')) {
            score += 18;
          } else if (baseState.players.player.passed) {
            score -= 25; // Don't decoy away points when trying to catch passed opponent
          } else {
            score -= 6;
          }
        }
      }

      // Medic conservation: don't waste medic when discard has no good revivable units
      if (def.abilities.includes('medic')) {
        const revivable = getRevivableDiscardUnits(baseState.players.ai);
        if (revivable.length === 0) {
          score -= diffLevel === 'tutorial' ? 5 : 28;
        } else {
          score += 8;
        }
      }

      // Scorch risk check: strongly penalize self-scorch in normal+
      if (def.type === 'special' && def.abilities.includes('scorch')) {
        const { targets } = findHighestNonHeroUnits(baseState);
        const hitsSelf = targets.some((t) => t.side === 'ai');
        const hitsEnemy = targets.some((t) => t.side === 'player');
        if (hitsSelf && !hitsEnemy) score -= 80;
        else if (hitsSelf && hitsEnemy) score -= 20;
        else if (!hitsEnemy) score -= 50;
      }

      // Clear weather: don't play when no weather or when clearing helps opponent more
      if (def.abilities.includes('clear_weather')) {
        if (baseState.weather.length === 0) {
          score -= 90;
        } else if (netScoreSwing <= 2) {
          score -= 35;
        }
      }

      // Weather cards: don't play duplicate weather or self-harming weather
      if (def.type === 'weather' && !def.abilities.includes('clear_weather')) {
        const wType = def.abilities[0];
        if (baseState.weather.includes(wType as never)) {
          score -= 90;
        } else if (netScoreSwing < 4) {
          score -= 22;
        }
      }

      // Commander's Horn: prefer when row already has meaningful points
      if (def.abilities.includes('commanders_horn') && action.targetRow) {
        const rowScore = computeRowScore(baseState.players.ai, action.targetRow, baseState.weather);
        if (rowScore < 8) score -= 24;
      }

      // Save big heroes & high bond pairs in Round 1 for Hard/Master if a cheaper play suffices
      if (baseState.round === 1 && (diffLevel === 'hard' || diffLevel === 'master')) {
        if (def.isHero && !def.abilities.includes('spy')) {
          score -= 7;
        }
      }

      // If opponent already passed, prefer the SMALLEST winning play so we don't overkill!
      if (baseState.players.player.passed) {
        const nilfDrawWin =
          baseState.players.ai.faction === 'nilfgaard' &&
          baseState.players.player.faction !== 'nilfgaard';
        const winsNow = aiAfter > pAfter || (aiAfter === pAfter && nilfDrawWin);
        if (winsNow) {
          const overkill = Math.max(0, aiAfter - pAfter);
          score += 35 - overkill * (diffLevel === 'master' ? 1.1 : 0.6);
        }
      }
    }
  }

  if (action.type === 'USE_LEADER') {
    if (netScoreSwing < 6 && baseState.round < 3) {
      score -= 18;
    }
    if (baseState.round === 3) {
      score += 6;
    }
  }

  // Master tier: consider remaining reserve quality & scorch exposure
  if (diffLevel === 'master') {
    score += (estimateHandReserveValue(nextState) - estimateHandReserveValue(baseState)) * 0.25;
    // Penalize creating an exposed massive single non-hero target early in Round 1
    if (baseState.round === 1 && !baseState.players.player.passed) {
      const high = findHighestNonHeroUnits(nextState);
      if (high.maxStrength >= 16 && high.targets.every((t) => t.side === 'ai')) {
        score -= 6;
      }
    }
  }

  return score;
}

export function chooseAiAction(state: GameState): GameAction {
  const masked = maskOpponentPrivateInfo(state);
  const candidates = enumerateAiLegalActions(masked);

  if (candidates.length === 0) {
    return { type: 'PASS', side: 'ai' };
  }

  if (candidates.length === 1 || shouldAiPass(masked)) {
    return { type: 'PASS', side: 'ai' };
  }

  const playable = candidates.filter((a) => a.type !== 'PASS');
  if (playable.length === 0) {
    return { type: 'PASS', side: 'ai' };
  }

  const scored = playable
    .map((action) => ({
      action,
      score: scoreCandidateAction(masked, action),
    }))
    .sort((a, b) => b.score - a.score);

  // If best non-pass action is actively harmful (e.g. only card left is self-scorch or useless clear weather)
  if (scored[0].score < -25) {
    const aiScore = computePlayerScore(masked.players.ai, masked.weather).total;
    const pScore = computePlayerScore(masked.players.player, masked.weather).total;
    if (aiScore >= pScore || masked.players.ai.gems > 1 || scored[0].score < -50) {
      return { type: 'PASS', side: 'ai' };
    }
  }

  // Tutorial and Easy tiers occasionally pick 2nd best non-harmful move for natural variety
  if (state.difficulty === 'tutorial' && scored.length > 1 && scored[1].score > 0) {
    const pickIdx = (state.turn + state.round) % 2 === 0 ? 0 : 1;
    return scored[pickIdx].action;
  }

  if (state.difficulty === 'easy' && scored.length > 1 && scored[1].score >= scored[0].score - 5) {
    const pickIdx = (state.turn + state.rngSeed) % 2;
    return scored[pickIdx].action;
  }

  return scored[0].action;
}
