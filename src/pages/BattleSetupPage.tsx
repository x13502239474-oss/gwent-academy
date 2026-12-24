import React, { useState } from 'react';
import { Crown, Play, Sparkles, Swords } from 'lucide-react';
import { getCardDef } from '../data/cards';
import { PRESET_DECKS } from '../data/decks/presets';
import { FACTION_LIST, FACTIONS } from '../data/factions';
import { validateDeck } from '../game/rules/deckValidation';
import type { AIDifficulty, DeckDefinition, MatchMode, PlayableFactionId } from '../types/game';

interface BattleSetupPageProps {
  decks: DeckDefinition[];
  lastDeckId: string;
  onStartMatch: (config: {
    mode: MatchMode;
    playerDeck: DeckDefinition;
    aiDeck: DeckDefinition;
    difficulty: AIDifficulty;
  }) => void;
}

const AI_TIERS: { id: AIDifficulty; name: string; desc: string }[] = [
  { id: 'tutorial', name: '难度一 · 教学电脑', desc: '温和简洁的陪练牌组，出牌直观，不刻意压制，最适合刚学完规则的新手。' },
  { id: 'easy', name: '难度二 · 简单', desc: '合法出牌并懂得基础战力与特殊卡使用，具备初步过牌意识。' },
  { id: 'normal', name: '难度三 · 普通', desc: '理解连携与间谍手牌管理，会利用阵营特色并规划后两局。' },
  { id: 'hard', name: '难度四 · 困难', desc: '精确计算净战力收益、主动识别灼烧与天气风险，懂得主动控局逼牌。' },
  { id: 'master', name: '难度五 · 大师', desc: '仅凭公开信息做多维资源与手牌价值评估、间谍诱饵博弈与三轮全局策略。' },
];

export const BattleSetupPage: React.FC<BattleSetupPageProps> = ({
  decks,
  lastDeckId,
  onStartMatch,
}) => {
  const validDecks = decks.filter((d) => validateDeck(d).isValid);
  const initialDeck = validDecks.find((d) => d.id === lastDeckId) ?? validDecks[0];

  const [mode, setMode] = useState<MatchMode>('guided');
  const [selectedDeckId, setSelectedDeckId] = useState<string>(initialDeck.id);
  const [aiFaction, setAiFaction] = useState<PlayableFactionId>('northern_realms');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('tutorial');

  const chosenPlayerDeck = validDecks.find((d) => d.id === selectedDeckId) ?? validDecks[0];

  const resolveAiDeck = (): DeckDefinition => {
    if (difficulty === 'tutorial' && aiFaction === 'northern_realms') {
      return (
        PRESET_DECKS.find((d) => d.id === 'preset_northern_realms_tutorial_ai') ?? PRESET_DECKS[0]
      );
    }
    return (
      PRESET_DECKS.find((d) => d.id === FACTIONS[aiFaction].starterDeckId) ?? PRESET_DECKS[0]
    );
  };

  return (
    <div style={{ maxWidth: 960, width: '100%', margin: '0 auto', padding: '14px 12px 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="gwent-panel-gold" style={{ padding: 16 }}>
        <h2 style={{ margin: '0 0 6px', color: '#fde68a', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Swords size={20} /> 对战大厅 · 准备出征
        </h2>
        <p style={{ margin: 0, fontSize: '0.86rem', color: '#cbb799' }}>
          所有电脑对手均在本地运行，严格遵守与玩家完全相同的规则，绝不偷看隐藏手牌或作弊加分。
        </p>
      </div>

      {/* Mode Selection */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
        <button
          type="button"
          className={mode === 'guided' ? 'gwent-panel-gold' : 'gwent-panel'}
          style={{ padding: 14, textAlign: 'left', cursor: 'pointer', color: 'var(--text-ivory)', fontFamily: 'inherit' }}
          onClick={() => setMode('guided')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#86efac', fontSize: '1rem' }}>
            <Sparkles size={18} /> 新手引导对战模式（强烈推荐）
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#d6c3a5', lineHeight: 1.55 }}>
            内置实时昆特学院教练：提供推荐出牌理由、出牌前后分数预测、灼烧/天气误伤风险预警、过牌建议与对手行动解读（可随时单独开关）。
          </p>
        </button>

        <button
          type="button"
          className={mode === 'free' ? 'gwent-panel-gold' : 'gwent-panel'}
          style={{ padding: 14, textAlign: 'left', cursor: 'pointer', color: 'var(--text-ivory)', fontFamily: 'inherit' }}
          onClick={() => setMode('free')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#fde68a', fontSize: '1rem' }}>
            <Swords size={18} /> 经典自由对战模式
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#d6c3a5', lineHeight: 1.55 }}>
            无实时教练提示，纯粹沉浸式检验你的真实牌技与三轮大局观，赛后依然会生成详尽的本地复盘报告！
          </p>
        </button>
      </div>

      {/* Player Deck Picker */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.94rem', marginBottom: 10 }}>
          1. 选择你的出战牌组（新手默认推荐「北方领域」）
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
          {validDecks
            .filter((d) => d.id !== 'preset_northern_realms_tutorial_ai')
            .map((deck) => {
              const selected = deck.id === chosenPlayerDeck.id;
              const fInfo = FACTIONS[deck.faction];
              const leader = getCardDef(deck.leaderId);
              return (
                <button
                  key={deck.id}
                  type="button"
                  className={selected ? 'gwent-panel-gold' : 'gwent-panel'}
                  style={{ padding: 10, textAlign: 'left', cursor: 'pointer', color: 'var(--text-ivory)', fontFamily: 'inherit' }}
                  onClick={() => setSelectedDeckId(deck.id)}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: selected ? '#fde68a' : '#f3e8d2' }}>
                    {deck.name}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: fInfo.accentColor, marginTop: 3 }}>
                    {fInfo.nameZh} · {deck.cardIds.length} 张牌
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#b8a384', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Crown size={12} /> {leader.nameZh}
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Opponent Faction + AI Tier */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.94rem', marginBottom: 10 }}>
          2. 选择电脑对手阵营
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {FACTION_LIST.map((f) => (
            <button
              key={f.id}
              type="button"
              className={aiFaction === f.id ? 'btn-gold' : 'btn-bronze'}
              onClick={() => setAiFaction(f.id)}
            >
              {f.nameZh}
            </button>
          ))}
        </div>

        <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.94rem', marginBottom: 8 }}>
          3. 选择本地电脑 AI 难度
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
          {AI_TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={difficulty === t.id ? 'gwent-panel-gold' : 'gwent-panel'}
              style={{ padding: 10, textAlign: 'left', cursor: 'pointer', color: 'var(--text-ivory)', fontFamily: 'inherit' }}
              onClick={() => setDifficulty(t.id)}
            >
              <div style={{ fontWeight: 700, fontSize: '0.86rem', color: difficulty === t.id ? '#fde68a' : '#f3e8d2' }}>
                {t.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#b8a384', marginTop: 4, lineHeight: 1.45 }}>
                {t.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          className="btn-gold"
          style={{ padding: '13px 32px', fontSize: '1.05rem' }}
          onClick={() =>
            onStartMatch({
              mode,
              playerDeck: chosenPlayerDeck,
              aiDeck: resolveAiDeck(),
              difficulty,
            })
          }
        >
          <Play size={18} /> 开始昆特牌对局
        </button>
      </div>
    </div>
  );
};
