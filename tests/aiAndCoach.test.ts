import { describe, expect, it } from 'vitest';
import { PRESET_DECKS } from '../src/data/decks/presets';
import { chooseAiAction } from '../src/game/ai/aiEngine';
import {
  analyzeMatchReplay,
  getCoachRecommendations,
  getPassAdvice,
  previewAction,
} from '../src/game/coach/coachEngine';
import {
  createCustomScenarioState,
  createMatch,
  dispatchAction,
  validateAction,
} from '../src/game/engine/engine';
import type { AIDifficulty } from '../src/types/game';

const nrDeck = PRESET_DECKS.find((d) => d.id === 'preset_northern_realms_starter')!;
const ngDeck = PRESET_DECKS.find((d) => d.id === 'preset_nilfgaard_starter')!;
const moDeck = PRESET_DECKS.find((d) => d.id === 'preset_monsters_starter')!;

describe('5-tier Local AI legality and full match simulation', () => {
  const difficulties: AIDifficulty[] = ['tutorial', 'easy', 'normal', 'hard', 'master'];

  for (const difficulty of difficulties) {
    it(`completes a full legal match on difficulty: ${difficulty}`, () => {
      let state = createMatch({
        playerDeck: nrDeck,
        aiDeck: difficulty === 'master' ? ngDeck : moDeck,
        difficulty,
        mode: 'free',
        seed: 2026 + difficulties.indexOf(difficulty),
      });

      state = dispatchAction(state, { type: 'MULLIGAN_DONE', side: 'player' });

      let safetySteps = 0;
      while (state.phase !== 'match_end' && safetySteps < 200) {
        safetySteps++;
        if (state.phase === 'round_end') {
          state = dispatchAction(state, { type: 'START_NEXT_ROUND' });
          continue;
        }
        if (state.phase === 'ai_turn') {
          const aiAction = chooseAiAction(state);
          expect(validateAction(state, aiAction).valid).toBe(true);
          state = dispatchAction(state, aiAction);
          continue;
        }
        if (state.phase === 'player_turn') {
          // Simple deterministic player bot to finish full simulation
          const playableCard = state.players.player.hand.find(
            (c) =>
              validateAction(state, {
                type: 'PLAY_CARD',
                side: 'player',
                instanceId: c.instanceId,
              }).valid
          );
          if (playableCard && state.currentRoundCardsPlayed.player < 4) {
            state = dispatchAction(state, {
              type: 'PLAY_CARD',
              side: 'player',
              instanceId: playableCard.instanceId,
            });
          } else {
            state = dispatchAction(state, { type: 'PASS', side: 'player' });
          }
          continue;
        }
        if (state.phase === 'selecting_target' && state.pendingSelection) {
          const sel = state.pendingSelection;
          if (sel.allowedRows && sel.allowedRows.length > 0) {
            state = dispatchAction(state, {
              type: 'RESOLVE_SELECTION',
              side: sel.actor,
              chosenRow: sel.allowedRows[0],
            });
          } else if (sel.allowedTargetIds && sel.allowedTargetIds.length > 0) {
            state = dispatchAction(state, {
              type: 'RESOLVE_SELECTION',
              side: sel.actor,
              chosenInstanceId: sel.allowedTargetIds[0],
            });
          }
        }
      }

      expect(state.phase).toBe('match_end');
      expect(['player', 'ai', 'draw']).toContain(state.winner);

      const replay = analyzeMatchReplay(state, nrDeck.name);
      expect(replay.rounds.length).toBeGreaterThanOrEqual(2);
      expect(replay.overallSummaryZh.length).toBeGreaterThan(10);
    });
  }
});

describe('Guided Coach Engine: recommendations, scorch/weather warnings, and pass advice', () => {
  it('warns player before self-scorching their own highest unit', () => {
    const state = createCustomScenarioState({
      id: 'coach_scorch',
      mode: 'guided',
      difficulty: 'tutorial',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'monsters',
      aiLeaderId: 'leader_eredin_bringer',
      playerHand: ['sp_scorch'],
      playerBoard: { siege: ['nr_catapult'] }, // 8 (highest!)
      aiBoard: { melee: ['mo_griffin'] }, // 5
    });

    const preview = previewAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: state.players.player.hand[0].instanceId,
    });
    expect(preview.valid).toBe(true);
    expect(preview.isRisky).toBe(true);
    expect(preview.warningsZh.some((w) => w.includes('摧毁己方单位'))).toBe(true);
  });

  it('recommends Decoy when enemy Spy sits on player board, and explains Spy play', () => {
    const state = createCustomScenarioState({
      id: 'coach_spy',
      mode: 'guided',
      difficulty: 'tutorial',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_lord_commander',
      playerHand: ['sp_decoy', 'nr_thaler'],
      playerDeck: ['nr_catapult', 'nr_ballista'],
      playerBoard: { melee: ['nr_dijkstra'] }, // Enemy spy sitting on our melee row!
      aiBoard: { melee: ['nr_ves'] },
      aiHand: ['nr_siegfried'],
    });

    const recs = getCoachRecommendations(state);
    expect(recs.length).toBeGreaterThanOrEqual(2);
    expect(recs.some((r) => r.titleZh.includes('诱饵') && r.titleZh.includes('间谍'))).toBe(true);
    expect(recs.some((r) => r.titleZh.includes('塔勒'))).toBe(true);
  });

  it('gives clear pass advice when ahead against passed opponent', () => {
    const state = createCustomScenarioState({
      id: 'coach_pass',
      mode: 'guided',
      difficulty: 'tutorial',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'monsters',
      aiLeaderId: 'leader_eredin_bringer',
      playerHand: ['nr_ves', 'nr_catapult'],
      playerBoard: { melee: ['neu_geralt'] }, // 15
      aiBoard: { melee: ['mo_fiend'] }, // 6
      aiPassed: true,
    });

    const advice = getPassAdvice(state);
    expect(advice.shouldConsiderPass).toBe(true);
    expect(advice.tone).toBe('recommend_pass');
  });
});
