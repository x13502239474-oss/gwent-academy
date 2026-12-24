import { describe, expect, it } from 'vitest';
import { PRESET_DECKS } from '../src/data/decks/presets';
import {
  createCustomScenarioState,
  createMatch,
  dispatchAction,
  validateAction,
} from '../src/game/engine/engine';
import { validateDeck } from '../src/game/rules/deckValidation';
import {
  computeAllBreakdowns,
  computePlayerScore,
  computeRowScore,
} from '../src/game/scoring/calculator';
import type { DeckDefinition, GameState } from '../src/types/game';

const nrDeck = PRESET_DECKS.find((d) => d.id === 'preset_northern_realms_starter')!;
const ngDeck = PRESET_DECKS.find((d) => d.id === 'preset_nilfgaard_starter')!;
const moDeck = PRESET_DECKS.find((d) => d.id === 'preset_monsters_starter')!;
const scDeck = PRESET_DECKS.find((d) => d.id === 'preset_scoiatael_starter')!;
const skDeck = PRESET_DECKS.find((d) => d.id === 'preset_skellige_starter')!;

describe('Deck validation rules (classic Witcher 3)', () => {
  it('validates all preset decks as strictly legal', () => {
    for (const deck of PRESET_DECKS) {
      const res = validateDeck(deck);
      expect(res.isValid, `${deck.name}: ${res.errors.join('; ')}`).toBe(true);
      expect(res.unitCount).toBeGreaterThanOrEqual(22);
      expect(res.specialCount).toBeLessThanOrEqual(10);
    }
  });

  it('rejects decks with < 22 units, > 10 specials, wrong faction cards, or copy limit violations', () => {
    const invalidDeck: DeckDefinition = {
      id: 'bad',
      name: 'Invalid',
      faction: 'northern_realms',
      leaderId: 'leader_emhyr_majesty',
      cardIds: [
        'nr_catapult',
        'nr_catapult',
        'nr_catapult', // max 2
        'ng_black_archer', // wrong faction
        ...Array(11).fill('sp_clear_weather'), // > 10 specials & > 3 copies
      ],
      updatedAt: 0,
    };
    const res = validateDeck(invalidDeck);
    expect(res.isValid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);
  });
});

describe('Initial draw, coin flip, mulligan, and illegal action interception', () => {
  it('deals 10 cards to both players, deterministically flips coin, and enforces max 2 mulligans', () => {
    const s1 = createMatch({
      playerDeck: nrDeck,
      aiDeck: ngDeck,
      difficulty: 'normal',
      mode: 'free',
      seed: 12345,
    });
    const s2 = createMatch({
      playerDeck: nrDeck,
      aiDeck: ngDeck,
      difficulty: 'normal',
      mode: 'free',
      seed: 12345,
    });
    expect(s1.players.player.hand).toHaveLength(10);
    expect(s1.players.ai.hand).toHaveLength(10);
    expect(s1.firstPlayer).toBe(s2.firstPlayer);
    expect(s1.mulliganSwapsLeft).toBe(2);

    const after1 = dispatchAction(s1, {
      type: 'MULLIGAN_SWAP',
      side: 'player',
      instanceId: s1.players.player.hand[0].instanceId,
    });
    expect(after1.mulliganSwapsLeft).toBe(1);
    expect(after1.players.player.hand).toHaveLength(10);

    const after2 = dispatchAction(after1, {
      type: 'MULLIGAN_SWAP',
      side: 'player',
      instanceId: after1.players.player.hand[0].instanceId,
    });
    expect(after2.mulliganSwapsLeft).toBe(0);
    expect(['player_turn', 'ai_turn']).toContain(after2.phase);

    // 3rd swap rejected
    expect(
      validateAction(after2, {
        type: 'MULLIGAN_SWAP',
        side: 'player',
        instanceId: after2.players.player.hand[0].instanceId,
      }).valid
    ).toBe(false);
  });

  it('intercepts illegal row placement, empty-board decoy, and playing after pass', () => {
    const state = createCustomScenarioState({
      id: 'illegal_check',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'monsters',
      aiLeaderId: 'leader_eredin_bringer',
      playerHand: ['nr_catapult', 'sp_decoy', 'nr_ves'],
      aiHand: ['mo_fiend'],
    });

    // Wrong row for catapult (siege card placed on melee)
    expect(
      validateAction(state, {
        type: 'PLAY_CARD',
        side: 'player',
        instanceId: state.players.player.hand[0].instanceId,
        targetRow: 'melee',
      }).valid
    ).toBe(false);

    // Decoy with no units on board
    expect(
      validateAction(state, {
        type: 'PLAY_CARD',
        side: 'player',
        instanceId: state.players.player.hand[1].instanceId,
      }).valid
    ).toBe(false);

    // Pass and verify player cannot act again
    const passed = dispatchAction(state, { type: 'PASS', side: 'player' });
    expect(passed.players.player.passed).toBe(true);
    expect(
      validateAction(passed, {
        type: 'PLAY_CARD',
        side: 'player',
        instanceId: passed.players.player.hand[2].instanceId,
      }).valid
    ).toBe(false);
  });
});

describe('Classic strength calculation order & breakdowns', () => {
  it('computes exact order: base -> weather -> tight bond -> morale -> horn, with hero immunity', () => {
    const state = createCustomScenarioState({
      id: 'calc_order',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_lord_commander',
      playerHand: [],
      playerBoard: {
        siege: ['nr_catapult', 'nr_catapult', 'nr_kaedweni_siege_expert'],
        melee: ['neu_geralt', 'nr_blue_stripes', 'nr_blue_stripes'],
      },
      playerHorns: { siege: true },
      weather: ['biting_frost', 'torrential_rain'],
    });

    const breakdowns = computeAllBreakdowns(state);
    const siegeUnits = state.players.player.board.siege.units;
    // Under Torrential Rain:
    // Catapult: base 8 -> weather 1 -> tight bond (2x) 2 -> morale (+1 from expert) 3 -> horn (2x) 6!
    expect(breakdowns[siegeUnits[0].instanceId].final).toBe(6);
    expect(breakdowns[siegeUnits[1].instanceId].final).toBe(6);
    // Kaedweni Siege Expert: base 1 -> weather 1 -> morale (does not buff self) 1 -> horn (2x) 2!
    expect(breakdowns[siegeUnits[2].instanceId].final).toBe(2);
    expect(computeRowScore(state.players.player, 'siege', state.weather)).toBe(14);

    // Under Biting Frost:
    // Geralt (Hero): stays 15!
    // Blue Stripes x2: base 4 -> weather 1 -> tight bond (2x) 2 each!
    const meleeUnits = state.players.player.board.melee.units;
    expect(breakdowns[meleeUnits[0].instanceId].final).toBe(15);
    expect(breakdowns[meleeUnits[0].instanceId].isHeroImmune).toBe(true);
    expect(breakdowns[meleeUnits[1].instanceId].final).toBe(2);
    expect(breakdowns[meleeUnits[2].instanceId].final).toBe(2);

    // Clear weather restores:
    // Catapult: 8 * 2 = 16, +1 morale = 17, *2 horn = 34 each!
    // Expert: 1 * 2 = 2
    const clearState = createCustomScenarioState({
      id: 'calc_clear',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_lord_commander',
      playerHand: [],
      playerBoard: {
        siege: ['nr_catapult', 'nr_catapult', 'nr_kaedweni_siege_expert'],
      },
      playerHorns: { siege: true },
    });
    expect(computeRowScore(clearState.players.player, 'siege', [])).toBe(34 + 34 + 2);
  });

  it('does not double-stack Commander Horn with Dandelion/Leader Horn, and applies King Bran passive', () => {
    const state = createCustomScenarioState({
      id: 'horn_bran',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'skellige',
      playerLeaderId: 'leader_king_bran',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_siege_master',
      playerHand: [],
      playerBoard: {
        melee: ['sk_blueboy_lugos', 'neu_dandelion'],
      },
      playerHorns: { melee: true },
      weather: ['biting_frost'],
    });
    // King Bran: Blueboy Lugos (6) under Frost halves to 3, horn doubles ONCE to 6 (not 12!)
    // Dandelion (2) under Frost halves to 1, row horn doubles to 2
    expect(computeRowScore(state.players.player, 'melee', state.weather)).toBe(8);
  });
});

describe('Special abilities: Spy, Decoy, Medic, Scorch, Weather, Clear Weather, Muster, Leader', () => {
  it('Spy places on opponent board and draws 2 cards; Decoy recovers enemy spy cleanly', () => {
    const state = createCustomScenarioState({
      id: 'spy_decoy',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'nilfgaard',
      aiLeaderId: 'leader_emhyr_majesty',
      playerHand: ['nr_dijkstra', 'nr_ves'],
      playerDeck: ['nr_catapult', 'nr_ballista'],
      aiHand: ['sp_decoy', 'ng_cahir'],
      aiDeck: ['ng_black_archer', 'ng_tibor'],
    });

    // Player plays Dijkstra
    const afterSpy = dispatchAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: state.players.player.hand[0].instanceId,
    });
    expect(afterSpy.players.player.hand).toHaveLength(3); // 2 - 1 + 2
    expect(afterSpy.players.ai.board.melee.units).toHaveLength(1);
    expect(computePlayerScore(afterSpy.players.ai, []).total).toBe(4);

    // AI plays Decoy on Dijkstra sitting on AI board
    const dijkstraInstId = afterSpy.players.ai.board.melee.units[0].instanceId;
    const afterDecoy = dispatchAction(afterSpy, {
      type: 'PLAY_CARD',
      side: 'ai',
      instanceId: afterSpy.players.ai.hand[0].instanceId,
      targetInstanceId: dijkstraInstId,
    });
    expect(afterDecoy.players.ai.hand.some((c) => c.cardId === 'nr_dijkstra')).toBe(true);
    expect(computePlayerScore(afterDecoy.players.ai, []).total).toBe(0);
  });

  it('Scorch destroys tied highest non-Hero units across BOTH sides while Heroes stay immune', () => {
    const state = createCustomScenarioState({
      id: 'scorch_tie',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'nilfgaard',
      aiLeaderId: 'leader_emhyr_majesty',
      playerHand: ['sp_scorch'],
      playerBoard: {
        melee: ['neu_geralt'], // 15 Hero - immune!
        siege: ['nr_catapult'], // 8 non-hero
      },
      aiBoard: {
        ranged: ['nr_catapult'], // 8 non-hero (tied!)
      },
      aiHand: ['ng_cahir'],
    });

    const after = dispatchAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: state.players.player.hand[0].instanceId,
    });
    expect(after.players.player.board.melee.units).toHaveLength(1); // Geralt survived
    expect(after.players.player.board.siege.units).toHaveLength(0); // Destroyed
    expect(after.players.ai.board.ranged.units).toHaveLength(0); // Destroyed
  });

  it('Medic resurrects non-Hero unit from discard and chains its ability (e.g. revived Spy draws 2)', () => {
    const state = createCustomScenarioState({
      id: 'medic_chain',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'monsters',
      aiLeaderId: 'leader_eredin_bringer',
      playerHand: ['nr_dun_banner_medic'],
      playerDeck: ['nr_ves', 'nr_siegfried'],
      playerDiscard: ['neu_geralt', 'nr_thaler'], // Hero cannot be revived, Spy can!
      aiHand: ['mo_fiend'],
    });

    const selecting = dispatchAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: state.players.player.hand[0].instanceId,
    });
    expect(selecting.phase).toBe('selecting_target');
    expect(selecting.pendingSelection?.type).toBe('choose_medic_target');
    expect(selecting.pendingSelection?.allowedTargetIds).toHaveLength(1); // Only Thaler, NOT Geralt!

    // Serialize & restore mid-selection (testing page refresh during target selection!)
    const restored: GameState = JSON.parse(JSON.stringify(selecting));
    const afterRevive = dispatchAction(restored, {
      type: 'RESOLVE_SELECTION',
      side: 'player',
      chosenInstanceId: restored.pendingSelection!.allowedTargetIds![0],
    });
    expect(afterRevive.players.player.hand).toHaveLength(2); // Revived Thaler drew 2 cards!
    expect(afterRevive.players.ai.board.siege.units).toHaveLength(1); // Thaler went to AI siege
  });

  it('Muster summons matching cards from BOTH deck and hand', () => {
    const state = createCustomScenarioState({
      id: 'muster_test',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'monsters',
      playerLeaderId: 'leader_eredin_bringer',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_siege_master',
      playerHand: ['mo_crone_brewess', 'mo_crone_weavess'],
      playerDeck: ['mo_crone_whispess'],
      aiHand: ['nr_ves'],
    });

    const after = dispatchAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: state.players.player.hand[0].instanceId,
    });
    expect(after.players.player.board.melee.units).toHaveLength(3);
    expect(after.players.player.hand).toHaveLength(0);
    expect(after.players.player.deck).toHaveLength(0);
    expect(computePlayerScore(after.players.player, []).total).toBe(18);
  });

  it('Weather + Clear Weather + Foltest Siege Master Leader work accurately', () => {
    const state = createCustomScenarioState({
      id: 'weather_leader',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_lord_commander',
      playerHand: ['sp_clear_weather'],
      playerBoard: { siege: ['nr_trebuchet'] }, // 6
      aiHand: ['sp_torrential_rain'],
      aiBoard: { siege: ['nr_ballista'] }, // 6
      activeSide: 'ai',
    });

    const rained = dispatchAction(state, {
      type: 'PLAY_CARD',
      side: 'ai',
      instanceId: state.players.ai.hand[0].instanceId,
    });
    expect(computePlayerScore(rained.players.player, rained.weather).total).toBe(1);
    expect(computePlayerScore(rained.players.ai, rained.weather).total).toBe(1);

    const cleared = dispatchAction(rained, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: rained.players.player.hand[0].instanceId,
    });
    expect(cleared.weather).toHaveLength(0);
    expect(computePlayerScore(cleared.players.player, cleared.weather).total).toBe(6);

    // AI passes, then Player uses Foltest Siege Master
    const aiPassed = dispatchAction(cleared, { type: 'PASS', side: 'ai' });
    const horned = dispatchAction(aiPassed, { type: 'USE_LEADER', side: 'player' });
    expect(horned.players.player.leaderUsed).toBe(true);
    expect(computePlayerScore(horned.players.player, horned.weather).total).toBe(12);
  });
});

describe('All 5 Faction Passives & Round/Match Resolution', () => {
  it('Northern Realms draws 1 on round win; does NOT refill hand to 10', () => {
    const state = createCustomScenarioState({
      id: 'nr_passive',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'monsters',
      aiLeaderId: 'leader_eredin_bringer',
      playerHand: ['nr_ves'],
      playerDeck: ['nr_catapult', 'nr_ballista'],
      playerBoard: { melee: ['neu_geralt'] },
      aiHand: ['mo_fiend'],
      aiBoard: { melee: ['mo_griffin'] },
      aiPassed: true,
    });

    const roundEnd = dispatchAction(state, { type: 'PASS', side: 'player' });
    expect(roundEnd.phase).toBe('round_end');
    expect(roundEnd.players.ai.gems).toBe(1);

    const r2 = dispatchAction(roundEnd, { type: 'START_NEXT_ROUND' });
    expect(r2.round).toBe(2);
    expect(r2.players.player.hand).toHaveLength(2); // 1 kept + 1 NR passive draw (NOT 10!)
    // Monsters passive kept mo_griffin on board!
    expect(r2.players.ai.board.melee.units).toHaveLength(1);
    expect(r2.players.ai.board.melee.units[0].cardId).toBe('mo_griffin');
  });

  it('Nilfgaardian Empire wins drawn rounds automatically', () => {
    const state = createCustomScenarioState({
      id: 'ng_draw',
      mode: 'free',
      difficulty: 'normal',
      playerFaction: 'nilfgaard',
      playerLeaderId: 'leader_emhyr_majesty',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_siege_master',
      playerHand: ['ng_cahir'],
      playerBoard: { melee: ['neu_vesemir'] }, // 6
      aiHand: ['nr_ves'],
      aiBoard: { siege: ['nr_trebuchet'] }, // 6
      aiPassed: true,
    });

    const roundEnd = dispatchAction(state, { type: 'PASS', side: 'player' });
    expect(roundEnd.roundSummaries[0].winner).toBe('player');
    expect(roundEnd.players.player.gems).toBe(2);
    expect(roundEnd.players.ai.gems).toBe(1);
  });

  it('Scoia-tael passive prompts player to choose starting player', () => {
    const s = createMatch({
      playerDeck: scDeck,
      aiDeck: moDeck,
      difficulty: 'normal',
      mode: 'free',
      seed: 77,
    });
    expect(s.phase).toBe('selecting_target');
    expect(s.pendingSelection?.type).toBe('choose_scoiatael_first');

    const chosen = dispatchAction(s, {
      type: 'RESOLVE_SELECTION',
      side: 'player',
      chosenFirst: 'ai',
    });
    expect(chosen.firstPlayer).toBe('ai');
    expect(chosen.phase).toBe('mulligan');
  });

  it('Skellige passive automatically resurrects 2 random non-Hero units at Round 3 start', () => {
    const state = createCustomScenarioState({
      id: 'sk_r3',
      mode: 'free',
      difficulty: 'normal',
      round: 2,
      playerGems: 1,
      aiGems: 2,
      playerFaction: 'skellige',
      playerLeaderId: 'leader_king_bran',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_siege_master',
      playerHand: ['sk_blueboy_lugos'],
      playerDiscard: ['sk_olaf', 'sk_war_longship', 'sk_cerys'], // cerys is hero -> excluded!
      playerBoard: { melee: ['neu_geralt'] },
      aiHand: ['nr_ves'],
      aiBoard: { melee: ['nr_ves'] },
      aiPassed: true,
    });

    const r2End = dispatchAction(state, { type: 'PASS', side: 'player' });
    expect(r2End.phase).toBe('round_end');
    const r3 = dispatchAction(r2End, { type: 'START_NEXT_ROUND' });
    expect(r3.round).toBe(3);
    const totalBoardUnits =
      r3.players.player.board.melee.units.length +
      r3.players.player.board.ranged.units.length +
      r3.players.player.board.siege.units.length;
    expect(totalBoardUnits).toBe(2); // Revived 2 non-Hero units!
    expect(r3.players.player.discard.some((c) => c.cardId === 'sk_cerys')).toBe(true);
  });

  it('handles extreme edge case: empty hand, empty deck, empty discard auto-passes cleanly to match_end', () => {
    const state = createCustomScenarioState({
      id: 'empty_edge',
      mode: 'free',
      difficulty: 'normal',
      round: 3,
      playerGems: 1,
      aiGems: 1,
      playerFaction: 'northern_realms',
      playerLeaderId: 'leader_foltest_siege_master',
      aiFaction: 'northern_realms',
      aiLeaderId: 'leader_foltest_lord_commander',
      playerHand: [],
      playerDeck: [],
      playerDiscard: [],
      playerBoard: { melee: ['neu_geralt'] },
      aiHand: [],
      aiDeck: [],
      aiDiscard: [],
      aiBoard: { melee: ['nr_ves'] },
    });
    // Mark leaders used so neither side can act
    state.players.player.leaderUsed = true;
    state.players.ai.leaderUsed = true;

    const ended = dispatchAction(state, { type: 'PASS', side: 'player' });
    expect(ended.phase).toBe('match_end');
    expect(ended.winner).toBe('player');
  });

  it('verifies Skellige preset deck plays cleanly', () => {
    const m = createMatch({
      playerDeck: skDeck,
      aiDeck: nrDeck,
      difficulty: 'normal',
      mode: 'free',
      seed: 99,
    });
    expect(m.players.player.hand).toHaveLength(10);
  });
});
