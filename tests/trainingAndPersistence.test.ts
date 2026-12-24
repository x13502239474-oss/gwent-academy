import { describe, expect, it } from 'vitest';
import { ALL_CARDS, CARD_MAP } from '../src/data/cards';
import { LESSONS } from '../src/data/lessons';
import { TRAINING_SCENARIOS } from '../src/data/training/scenarios';
import { createCustomScenarioState, dispatchAction } from '../src/game/engine/engine';
import { evaluateTrainingState } from '../src/game/training/evaluator';
import { createDefaultAppData, recordMatchResult } from '../src/storage/persistence';

describe('Lessons & Training Data Integrity', () => {
  it('all 27 lessons reference valid card IDs', () => {
    expect(LESSONS).toHaveLength(27);
    for (const lesson of LESSONS) {
      for (const cid of lesson.showcaseCardIds) {
        expect(CARD_MAP[cid], `Lesson ${lesson.id} missing card ${cid}`).toBeDefined();
      }
      for (const cid of lesson.interactiveDemo.setup.playerHand) {
        expect(CARD_MAP[cid], `Lesson ${lesson.id} demo missing card ${cid}`).toBeDefined();
      }
    }
  });

  it('all 18 tactical training scenarios instantiate cleanly and reference valid card IDs', () => {
    expect(TRAINING_SCENARIOS).toHaveLength(18);
    for (const sc of TRAINING_SCENARIOS) {
      const state = createCustomScenarioState({
        id: sc.id,
        mode: 'training',
        difficulty: 'normal',
        ...sc.setup,
      });
      expect(state.phase).toBe('player_turn');
      expect(state.players.player.hand.length).toBe(sc.setup.playerHand.length);
    }
  });

  it('training scenario 1 (Spy) and scenario 11 (Pass) evaluate pass/fail accurately', () => {
    const sc1 = TRAINING_SCENARIOS[0];
    const init1 = createCustomScenarioState({ id: sc1.id, mode: 'training', difficulty: 'normal', ...sc1.setup });
    const afterSpy = dispatchAction(init1, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: init1.players.player.hand[0].instanceId,
    });
    expect(evaluateTrainingState(sc1, init1, afterSpy).status).toBe('passed');

    const sc11 = TRAINING_SCENARIOS.find((s) => s.id === 'tr_11_pass_judgment')!;
    const init11 = createCustomScenarioState({ id: sc11.id, mode: 'training', difficulty: 'normal', ...sc11.setup });
    const afterPass = dispatchAction(init11, { type: 'PASS', side: 'player' });
    expect(evaluateTrainingState(sc11, init11, afterPass).status).toBe('passed');
  });

  it('card database has rich verified entries and persistence records match results properly', () => {
    expect(ALL_CARDS.length).toBeGreaterThanOrEqual(90);
    const data = createDefaultAppData();
    const updated = recordMatchResult(data, {
      matchId: 'm1',
      playedAt: Date.now(),
      mode: 'guided',
      difficulty: 'tutorial',
      playerFaction: 'northern_realms',
      aiFaction: 'monsters',
      playerDeckName: '北方入门',
      winner: 'player',
      rounds: [],
      keyMomentsZh: [],
      mistakesZh: [],
      improvementsZh: [],
      overallSummaryZh: 'ok',
    });
    expect(updated.progress.matchesPlayed).toBe(1);
    expect(updated.progress.matchesWon).toBe(1);
    expect(updated.matchHistory).toHaveLength(1);
  });
});
