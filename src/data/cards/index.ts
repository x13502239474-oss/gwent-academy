import type { AbilityType, CardDefinition, FactionId, PlayableFactionId } from '../../types/game';
import {
  MONSTERS_CARDS,
  NILFGAARD_CARDS,
  NORTHERN_REALMS_CARDS,
  SCOIATAEL_CARDS,
  SKELLIGE_CARDS,
} from './factionCards';
import { NEUTRAL_AND_SPECIAL_CARDS } from './neutralAndSpecial';

export const ALL_CARDS: CardDefinition[] = [
  ...NEUTRAL_AND_SPECIAL_CARDS,
  ...NORTHERN_REALMS_CARDS,
  ...NILFGAARD_CARDS,
  ...MONSTERS_CARDS,
  ...SCOIATAEL_CARDS,
  ...SKELLIGE_CARDS,
];

export const CARD_MAP: Record<string, CardDefinition> = Object.fromEntries(
  ALL_CARDS.map((card) => [card.id, card])
);

export function getCardDef(cardId: string): CardDefinition {
  const def = CARD_MAP[cardId];
  if (!def) {
    throw new Error(`Unknown cardId: ${cardId}`);
  }
  return def;
}

export function getLeadersForFaction(faction: PlayableFactionId): CardDefinition[] {
  return ALL_CARDS.filter((c) => c.type === 'leader' && c.faction === faction);
}

export function getDeckEligibleCards(faction: PlayableFactionId): CardDefinition[] {
  return ALL_CARDS.filter(
    (c) => c.type !== 'leader' && (c.faction === faction || c.faction === 'neutral')
  );
}

export const ABILITY_META: Record<
  AbilityType,
  { nameZh: string; shortDescZh: string; badgeColor: string }
> = {
  none: { nameZh: '普通', shortDescZh: '无特殊能力，纯粹提供战力点数。', badgeColor: '#78716c' },
  spy: {
    nameZh: '间谍',
    shortDescZh: '放到对手对应排（给对方加分），自己立刻从牌组抽 2 张牌。',
    badgeColor: '#38bdf8',
  },
  medic: {
    nameZh: '医生',
    shortDescZh: '打出时从己方弃牌堆选择 1 张非英雄单位直接复活上场。',
    badgeColor: '#34d399',
  },
  muster: {
    nameZh: '集结',
    shortDescZh: '打出时自动把牌组和手牌中的同组同伴一起拉上战场。',
    badgeColor: '#f97316',
  },
  tight_bond: {
    nameZh: '紧密连携',
    shortDescZh: '同排有 N 张同组连携卡时，每张战力乘以 N（如 2 张 ×2，3 张 ×3）。',
    badgeColor: '#eab308',
  },
  morale_boost: {
    nameZh: '士气鼓舞',
    shortDescZh: '为同排所有其他非英雄单位提供 +1 战力（不加成自己）。',
    badgeColor: '#a3e635',
  },
  agile: {
    nameZh: '敏捷',
    shortDescZh: '打出时可自由选择放到近战排或远程排。',
    badgeColor: '#2dd4bf',
  },
  hero: {
    nameZh: '英雄',
    shortDescZh: '免疫一切天气、灼烧、号角、士气鼓舞、诱饵和医生复活。',
    badgeColor: '#f59e0b',
  },
  scorch: {
    nameZh: '灼烧',
    shortDescZh: '摧毁全场（包括双方！）战力最高的非英雄单位（并列最高全毁）。',
    badgeColor: '#ef4444',
  },
  scorch_melee: {
    nameZh: '近战灼烧',
    shortDescZh: '若对手近战排总分 ≥ 10，摧毁对手近战排战力最高的非英雄单位。',
    badgeColor: '#f87171',
  },
  scorch_ranged: {
    nameZh: '远程灼烧',
    shortDescZh: '若对手远程排总分 ≥ 10，摧毁对手远程排战力最高的非英雄单位。',
    badgeColor: '#f87171',
  },
  scorch_siege: {
    nameZh: '攻城灼烧',
    shortDescZh: '若对手攻城排总分 ≥ 10，摧毁对手攻城排战力最高的非英雄单位。',
    badgeColor: '#f87171',
  },
  commanders_horn: {
    nameZh: '号角',
    shortDescZh: '使己方指定战斗排所有非英雄单位战力翻倍（×2）。',
    badgeColor: '#facc15',
  },
  horn_unit: {
    nameZh: '号角单位',
    shortDescZh: '为所在战斗排所有其他非英雄单位提供战力翻倍（×2）。',
    badgeColor: '#fbbf24',
  },
  decoy: {
    nameZh: '诱饵',
    shortDescZh: '将己方场上 1 张非英雄单位收回手牌，诱饵留在原位（0点）。',
    badgeColor: '#c084fc',
  },
  biting_frost: {
    nameZh: '刺骨严寒',
    shortDescZh: '天气：双方近战排非英雄单位战力降至 1。',
    badgeColor: '#60a5fa',
  },
  impenetrable_fog: {
    nameZh: '蔽日浓雾',
    shortDescZh: '天气：双方远程排非英雄单位战力降至 1。',
    badgeColor: '#94a3b8',
  },
  torrential_rain: {
    nameZh: '倾盆大雨',
    shortDescZh: '天气：双方攻城排非英雄单位战力降至 1。',
    badgeColor: '#818cf8',
  },
  skellige_storm: {
    nameZh: '史凯利格风暴',
    shortDescZh: '双重天气：双方远程排与攻城排非英雄单位战力降至 1。',
    badgeColor: '#a78bfa',
  },
  clear_weather: {
    nameZh: '晴天',
    shortDescZh: '清除战场上所有生效中的天气效果，恢复单位原战力。',
    badgeColor: '#fde047',
  },
};

export const FACTION_LABELS_ZH: Record<FactionId, string> = {
  northern_realms: '北方领域',
  nilfgaard: '尼弗迦德帝国',
  monsters: '怪兽',
  scoiatael: '松鼠党',
  skellige: '史凯利格群岛',
  neutral: '中立',
};

export const ROW_LABELS_ZH: Record<string, string> = {
  melee: '近战排',
  ranged: '远程排',
  siege: '攻城排',
  agile: '敏捷（近战/远程）',
  special: '特殊卡',
  weather: '天气区',
  leader: '领袖卡',
};

export const GWENT_GLOSSARY: { term: string; en: string; explain: string }[] = [
  {
    term: '小局 / 轮次（Round）',
    en: 'Round',
    explain: '一场昆特牌采用三局两胜制，每方有 2 颗生命宝石，输掉一个小局扣 1 颗宝石，先扣光者败。',
  },
  {
    term: '过牌（Pass）',
    en: 'Pass',
    explain: '宣布本小局不再出牌，保留剩下所有手牌进入下一局。过牌绝不等于整场投降！',
  },
  {
    term: '手牌优势（Card Advantage）',
    en: 'Card Advantage',
    explain: '你的手牌数量比对手多。因为每局结束后不会自动补满 10 张牌，手牌多意味着能掌控后手与决胜局。',
  },
  {
    term: '起手换牌（Mulligan）',
    en: 'Mulligan',
    explain: '开局抽到 10 张牌后，经典规则允许你最多把 2 张不想要的牌放回牌组并重新抽牌。',
  },
  {
    term: '战斗排（Combat Row）',
    en: 'Combat Row',
    explain: '战场分为近战排（剑）、远程排（弓）、攻城排（投石机），绝大多数单位只能放到指定排。',
  },
  {
    term: '英雄卡（Hero）',
    en: 'Hero Card',
    explain: '金色边框的强力单位，完全免疫天气、灼烧、号角、士气鼓舞、诱饵和医生复活。',
  },
  {
    term: '间谍（Spy）',
    en: 'Spy',
    explain: '打到对手战场给对方加分，换取自己立刻抽 2 张牌，是经典昆特牌最重要的手牌引擎。',
  },
  {
    term: '紧密连携（Tight Bond）',
    en: 'Tight Bond',
    explain: '同排出现 N 张相同连携组卡牌时，每张牌的战力都乘以 N（2 张 ×2，3 张 ×3）。',
  },
  {
    term: '集结（Muster）',
    en: 'Muster',
    explain: '打出一张卡，自动把牌组和手牌中的同组同伴一起拉上战场，瞬间爆分且压缩牌库。',
  },
  {
    term: '弃牌堆 / 墓地（Discard Pile）',
    en: 'Discard Pile',
    explain: '已结束小局的单位、被灼烧消灭的单位和用过的特殊卡会进入弃牌堆，医生可以从中复活非英雄单位。',
  },
];
