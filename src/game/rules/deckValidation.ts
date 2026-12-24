import { CARD_MAP } from '../../data/cards';
import type { DeckDefinition, DeckValidationResult } from '../../types/game';

export const MIN_UNIT_CARDS = 22;
export const MAX_SPECIAL_CARDS = 10;

export function validateDeck(deck: DeckDefinition): DeckValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  let unitCount = 0;
  let specialCount = 0;
  let heroCount = 0;
  let spyCount = 0;
  let weatherCount = 0;
  let medicCount = 0;
  let totalBaseStrength = 0;

  const rowCounts = {
    melee: 0,
    ranged: 0,
    siege: 0,
    agile: 0,
  };

  const leaderDef = CARD_MAP[deck.leaderId];
  if (!leaderDef || leaderDef.type !== 'leader') {
    errors.push('必须选择一张有效的领袖卡。');
  } else if (leaderDef.faction !== deck.faction) {
    errors.push(`领袖「${leaderDef.nameZh}」不属于当前所选阵营。`);
  }

  const countsByCard: Record<string, number> = {};

  for (const cardId of deck.cardIds) {
    const def = CARD_MAP[cardId];
    if (!def) {
      errors.push(`发现未知卡牌 ID：${cardId}`);
      continue;
    }
    if (def.type === 'leader') {
      errors.push(`领袖卡「${def.nameZh}」不能放入主牌组。`);
      continue;
    }
    if (def.faction !== 'neutral' && def.faction !== deck.faction) {
      errors.push(`卡牌「${def.nameZh}」属于其他阵营，不能加入当前牌组。`);
    }

    countsByCard[cardId] = (countsByCard[cardId] ?? 0) + 1;
    if (countsByCard[cardId] > def.maxCopies) {
      errors.push(`卡牌「${def.nameZh}」超过同名上限（最多 ${def.maxCopies} 张）。`);
    }

    if (def.type === 'unit' || def.type === 'hero') {
      unitCount++;
      totalBaseStrength += def.baseStrength;
      if (def.isHero) heroCount++;
      if (def.abilities.includes('spy')) spyCount++;
      if (def.abilities.includes('medic')) medicCount++;
      if (def.row === 'melee' || def.row === 'ranged' || def.row === 'siege' || def.row === 'agile') {
        rowCounts[def.row]++;
      }
    } else {
      specialCount++;
      if (def.type === 'weather') weatherCount++;
    }
  }

  if (unitCount < MIN_UNIT_CARDS) {
    errors.push(`单位卡不足：经典规则要求至少 ${MIN_UNIT_CARDS} 张单位卡（当前 ${unitCount} 张）。`);
  }
  if (specialCount > MAX_SPECIAL_CARDS) {
    errors.push(`特殊卡超限：经典规则最多 ${MAX_SPECIAL_CARDS} 张特殊/天气卡（当前 ${specialCount} 张）。`);
  }

  if (unitCount > 26) {
    warnings.push('单位卡偏多（超过 26 张）会降低抽到核心英雄与间谍的概率，建议精简至 22~24 张。');
  }
  if (specialCount > 7) {
    warnings.push('特殊卡较多，起手可能出现单位不足的情况，建议控制在 4~7 张。');
  }

  const totalCount = unitCount + specialCount;
  const difficultyLabel =
    deck.faction === 'northern_realms'
      ? '新手友好'
      : deck.faction === 'nilfgaard' || deck.faction === 'monsters'
        ? '中等上手'
        : '进阶策略';

  return {
    isValid: errors.length === 0,
    unitCount,
    specialCount,
    totalCount,
    heroCount,
    spyCount,
    weatherCount,
    medicCount,
    totalBaseStrength,
    rowCounts,
    errors,
    warnings,
    difficultyLabel,
  };
}
