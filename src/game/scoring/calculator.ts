import { getCardDef } from '../../data/cards';
import type {
  BoardRowState,
  CardInstance,
  CombatRow,
  GameState,
  PlayerSide,
  PlayerState,
  StrengthBreakdown,
  WeatherType,
} from '../../types/game';

export function isRowAffectedByWeather(row: CombatRow, weather: readonly WeatherType[]): boolean {
  if (row === 'melee') return weather.includes('biting_frost');
  if (row === 'ranged') {
    return weather.includes('impenetrable_fog') || weather.includes('skellige_storm');
  }
  return weather.includes('torrential_rain') || weather.includes('skellige_storm');
}

export function getWeatherNameForRow(row: CombatRow, weather: readonly WeatherType[]): string | null {
  if (row === 'melee' && weather.includes('biting_frost')) return '刺骨严寒';
  if (row === 'ranged') {
    if (weather.includes('impenetrable_fog')) return '蔽日浓雾';
    if (weather.includes('skellige_storm')) return '史凯利格风暴';
  }
  if (row === 'siege') {
    if (weather.includes('torrential_rain')) return '倾盆大雨';
    if (weather.includes('skellige_storm')) return '史凯利格风暴';
  }
  return null;
}

export function computeUnitStrength(
  unit: CardInstance,
  row: CombatRow,
  rowState: BoardRowState,
  player: PlayerState,
  weather: readonly WeatherType[]
): StrengthBreakdown {
  const def = getCardDef(unit.cardId);

  // Decoy sitting on the board has 0 strength
  if (def.abilities.includes('decoy')) {
    return {
      base: 0,
      afterWeather: 0,
      bondMultiplier: 1,
      moraleBonus: 0,
      hornMultiplier: 1,
      final: 0,
      isHeroImmune: false,
      isWeatherAffected: false,
      reasons: ['诱饵卡留在原位：战力固定为 0'],
    };
  }

  const base = def.baseStrength;
  const reasons: string[] = [`基础战力：${base}`];

  // Classic W3 rule: Heroes are completely immune to weather, tight bond, morale boost, and horn
  if (def.isHero) {
    reasons.push('英雄免疫：不受天气、号角、士气与灼烧影响');
    return {
      base,
      afterWeather: base,
      bondMultiplier: 1,
      moraleBonus: 0,
      hornMultiplier: 1,
      final: base,
      isHeroImmune: true,
      isWeatherAffected: false,
      reasons,
    };
  }

  // Step 1: Weather
  const weatherAffected = isRowAffectedByWeather(row, weather);
  const weatherName = getWeatherNameForRow(row, weather);
  const isKingBran =
    player.faction === 'skellige' &&
    getCardDef(player.leaderId).leaderAbilityId === 'king_bran';

  let current = base;
  if (weatherAffected && base > 0) {
    if (isKingBran) {
      current = Math.max(1, Math.ceil(base / 2));
      reasons.push(`${weatherName} + 布兰王被动：战力减半至 ${current}`);
    } else {
      current = Math.min(base, 1);
      reasons.push(`${weatherName}影响：降至 ${current}`);
    }
  }
  const afterWeather = current;

  // Step 2: Tight Bond (multiply by N matching non-hero units on same row)
  let bondMultiplier = 1;
  if (def.abilities.includes('tight_bond') && def.bondGroup) {
    const sameBondCount = rowState.units.filter((u) => {
      const uDef = getCardDef(u.cardId);
      return !uDef.isHero && uDef.abilities.includes('tight_bond') && uDef.bondGroup === def.bondGroup;
    }).length;
    if (sameBondCount >= 2) {
      bondMultiplier = sameBondCount;
      current *= bondMultiplier;
      reasons.push(`紧密连携（${sameBondCount}张）：×${bondMultiplier} → ${current}`);
    }
  }

  // Step 3: Morale Boost (+1 from each OTHER unit with morale_boost on the same row)
  let moraleBonus = 0;
  for (const other of rowState.units) {
    if (other.instanceId === unit.instanceId) continue;
    const otherDef = getCardDef(other.cardId);
    if (otherDef.abilities.includes('morale_boost')) {
      moraleBonus += 1;
    }
  }
  if (moraleBonus > 0) {
    current += moraleBonus;
    reasons.push(`士气鼓舞：+${moraleBonus} → ${current}`);
  }

  // Step 4: Commander's Horn (×2, does not stack twice on same row; horn_unit does not double itself unless row horn exists)
  const hasRowHorn = rowState.hornCard !== null || rowState.leaderHornActive;
  const hasOtherHornUnit = rowState.units.some((other) => {
    if (other.instanceId === unit.instanceId) return false;
    return getCardDef(other.cardId).abilities.includes('horn_unit');
  });

  let hornMultiplier = 1;
  if (hasRowHorn || hasOtherHornUnit) {
    hornMultiplier = 2;
    current *= 2;
    reasons.push(
      hasRowHorn
        ? `号角加成：×2 → ${current}`
        : `号角单位加成：×2 → ${current}`
    );
  }

  return {
    base,
    afterWeather,
    bondMultiplier,
    moraleBonus,
    hornMultiplier,
    final: current,
    isHeroImmune: false,
    isWeatherAffected: weatherAffected && base > 0,
    reasons,
  };
}

export function computeRowScore(
  player: PlayerState,
  row: CombatRow,
  weather: readonly WeatherType[]
): number {
  const rowState = player.board[row];
  let sum = 0;
  for (const unit of rowState.units) {
    sum += computeUnitStrength(unit, row, rowState, player, weather).final;
  }
  return sum;
}

export function computePlayerScore(
  player: PlayerState,
  weather: readonly WeatherType[]
): { melee: number; ranged: number; siege: number; total: number } {
  const melee = computeRowScore(player, 'melee', weather);
  const ranged = computeRowScore(player, 'ranged', weather);
  const siege = computeRowScore(player, 'siege', weather);
  return { melee, ranged, siege, total: melee + ranged + siege };
}

export function computeAllBreakdowns(
  state: GameState
): Record<string, StrengthBreakdown> {
  const map: Record<string, StrengthBreakdown> = {};
  const sides: PlayerSide[] = ['player', 'ai'];
  const rows: CombatRow[] = ['melee', 'ranged', 'siege'];

  for (const side of sides) {
    const player = state.players[side];
    for (const row of rows) {
      const rowState = player.board[row];
      for (const unit of rowState.units) {
        map[unit.instanceId] = computeUnitStrength(
          unit,
          row,
          rowState,
          player,
          state.weather
        );
      }
    }
  }
  return map;
}

export interface ScorchTarget {
  side: PlayerSide;
  row: CombatRow;
  instance: CardInstance;
  strength: number;
}

export function findHighestNonHeroUnits(
  state: GameState,
  filter?: { side?: PlayerSide; row?: CombatRow; excludeInstanceId?: string }
): { maxStrength: number; targets: ScorchTarget[] } {
  const sides: PlayerSide[] = filter?.side ? [filter.side] : ['player', 'ai'];
  const rows: CombatRow[] = filter?.row ? [filter.row] : ['melee', 'ranged', 'siege'];

  let maxStrength = 0;
  let targets: ScorchTarget[] = [];

  for (const side of sides) {
    const player = state.players[side];
    for (const row of rows) {
      const rowState = player.board[row];
      for (const unit of rowState.units) {
        if (filter?.excludeInstanceId && unit.instanceId === filter.excludeInstanceId) {
          continue;
        }
        const def = getCardDef(unit.cardId);
        if (def.isHero || def.abilities.includes('decoy')) continue;
        const strength = computeUnitStrength(unit, row, rowState, player, state.weather).final;
        if (strength <= 0) continue;
        if (strength > maxStrength) {
          maxStrength = strength;
          targets = [{ side, row, instance: unit, strength }];
        } else if (strength === maxStrength) {
          targets.push({ side, row, instance: unit, strength });
        }
      }
    }
  }

  return { maxStrength, targets };
}
