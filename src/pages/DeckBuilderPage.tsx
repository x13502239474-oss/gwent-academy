import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Crown,
  Layers,
  Minus,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { CardDetailModal } from '../components/CardDetailModal';
import { GwentCard } from '../components/GwentCard';
import { getCardDef, getDeckEligibleCards, getLeadersForFaction } from '../data/cards';
import { FACTION_LIST, FACTIONS } from '../data/factions';
import { MAX_SPECIAL_CARDS, MIN_UNIT_CARDS, validateDeck } from '../game/rules/deckValidation';
import type { DeckDefinition, PlayableFactionId } from '../types/game';

interface DeckBuilderPageProps {
  decks: DeckDefinition[];
  defaultDeckId: string;
  initialDeckId?: string | null;
  onSaveDecks: (decks: DeckDefinition[], newDefaultId?: string) => void;
}

export const DeckBuilderPage: React.FC<DeckBuilderPageProps> = ({
  decks,
  defaultDeckId,
  initialDeckId,
  onSaveDecks,
}) => {
  const editableList = decks.filter((d) => d.id !== 'preset_northern_realms_tutorial_ai');
  const [selectedId, setSelectedId] = useState<string>(
    initialDeckId && editableList.some((d) => d.id === initialDeckId)
      ? initialDeckId
      : defaultDeckId || editableList[0].id
  );
  const [inspectCardId, setInspectCardId] = useState<string | null>(null);
  const [poolFilter, setPoolFilter] = useState<'all' | 'unit' | 'special'>('all');

  const activeDeck = editableList.find((d) => d.id === selectedId) ?? editableList[0];
  const validation = useMemo(() => validateDeck(activeDeck), [activeDeck]);
  const eligibleCards = useMemo(
    () => getDeckEligibleCards(activeDeck.faction),
    [activeDeck.faction]
  );
  const factionLeaders = useMemo(
    () => getLeadersForFaction(activeDeck.faction),
    [activeDeck.faction]
  );

  const countsByCardId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cid of activeDeck.cardIds) {
      map[cid] = (map[cid] ?? 0) + 1;
    }
    return map;
  }, [activeDeck.cardIds]);

  const updateActiveDeck = (updater: (d: DeckDefinition) => DeckDefinition) => {
    const next = decks.map((d) => (d.id === activeDeck.id ? { ...updater(d), updatedAt: Date.now() } : d));
    onSaveDecks(next);
  };

  const handleCreateDeck = (faction: PlayableFactionId) => {
    const leaders = getLeadersForFaction(faction);
    const starter = decks.find((d) => d.id === FACTIONS[faction].starterDeckId);
    const newId = `custom_${Date.now()}`;
    const newDeck: DeckDefinition = {
      id: newId,
      name: `${FACTIONS[faction].nameZh} · 自定义牌组`,
      faction,
      leaderId: leaders[0].id,
      cardIds: starter ? [...starter.cardIds] : [],
      isPreset: false,
      descriptionZh: '用户自定义牌组，可自由增删卡牌并验证是否符合经典版规则。',
      updatedAt: Date.now(),
    };
    onSaveDecks([...decks, newDeck]);
    setSelectedId(newId);
  };

  const handleDuplicateDeck = () => {
    const newId = `copy_${Date.now()}`;
    const copy: DeckDefinition = {
      ...structuredClone(activeDeck),
      id: newId,
      name: `${activeDeck.name} (副本)`,
      isPreset: false,
      isDefault: false,
      updatedAt: Date.now(),
    };
    onSaveDecks([...decks, copy]);
    setSelectedId(newId);
  };

  const handleDeleteDeck = () => {
    if (activeDeck.isPreset) return;
    const remaining = decks.filter((d) => d.id !== activeDeck.id);
    const nextDefault = defaultDeckId === activeDeck.id ? remaining[0].id : defaultDeckId;
    onSaveDecks(remaining, nextDefault);
    setSelectedId(remaining[0].id);
  };

  const addCard = (cardId: string) => {
    const def = getCardDef(cardId);
    const cur = countsByCardId[cardId] ?? 0;
    if (cur >= def.maxCopies) return;
    updateActiveDeck((d) => ({ ...d, cardIds: [...d.cardIds, cardId] }));
  };

  const removeCard = (cardId: string) => {
    const idx = activeDeck.cardIds.lastIndexOf(cardId);
    if (idx === -1) return;
    updateActiveDeck((d) => {
      const nextIds = [...d.cardIds];
      nextIds.splice(idx, 1);
      return { ...d, cardIds: nextIds };
    });
  };

  const filteredPool = eligibleCards.filter((c) => {
    if (poolFilter === 'unit') return c.type === 'unit' || c.type === 'hero';
    if (poolFilter === 'special') return c.type === 'special' || c.type === 'weather';
    return true;
  });

  return (
    <div style={{ maxWidth: 1140, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header & Deck Selector */}
      <div className="gwent-panel-gold" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, color: '#fde68a', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={20} /> 牌组构建与分析器（经典版规则）
          </h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn-gold" style={{ fontSize: '0.8rem', padding: '6px 10px' }} onClick={() => handleCreateDeck('northern_realms')}>
              <Plus size={14} /> 新建牌组
            </button>
            <button type="button" className="btn-bronze" style={{ fontSize: '0.8rem', padding: '6px 10px' }} onClick={handleDuplicateDeck}>
              <Copy size={14} /> 复制当前
            </button>
            <button
              type="button"
              className={defaultDeckId === activeDeck.id ? 'btn-emerald' : 'btn-bronze'}
              style={{ fontSize: '0.8rem', padding: '6px 10px' }}
              disabled={!validation.isValid}
              onClick={() => onSaveDecks(decks, activeDeck.id)}
            >
              <Star size={14} /> {defaultDeckId === activeDeck.id ? '当前默认牌组' : '设为默认牌组'}
            </button>
            {!activeDeck.isPreset && (
              <button type="button" className="btn-crimson" style={{ fontSize: '0.8rem', padding: '6px 10px' }} onClick={handleDeleteDeck}>
                <Trash2 size={14} /> 删除
              </button>
            )}
          </div>
        </div>

        {/* Deck Tabs */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {editableList.map((d) => (
            <button
              key={d.id}
              type="button"
              className={d.id === activeDeck.id ? 'btn-gold' : 'btn-bronze'}
              style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', padding: '6px 10px' }}
              onClick={() => setSelectedId(d.id)}
            >
              {d.id === defaultDeckId ? '★ ' : ''}
              {d.name}
            </button>
          ))}
        </div>
      </div>

      {/* Deck Name, Faction, Leader, Validation */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
        <div className="gwent-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label style={{ fontSize: '0.78rem', color: '#b8a384', display: 'block', marginBottom: 4 }}>牌组名称</label>
            <input
              type="text"
              value={activeDeck.name}
              onChange={(e) => updateActiveDeck((d) => ({ ...d, name: e.target.value }))}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 4,
                border: '1px solid var(--border-bronze)',
                background: '#16100b',
                color: '#fff7e0',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#b8a384', display: 'block', marginBottom: 4 }}>
              所属阵营（切换阵营将自动过滤不兼容的专属卡）
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {FACTION_LIST.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={activeDeck.faction === f.id ? 'btn-gold' : 'btn-bronze'}
                  style={{ fontSize: '0.76rem', padding: '5px 8px' }}
                  onClick={() => {
                    if (f.id === activeDeck.faction) return;
                    const newLeader = getLeadersForFaction(f.id)[0].id;
                    updateActiveDeck((d) => ({
                      ...d,
                      faction: f.id,
                      leaderId: newLeader,
                      cardIds: d.cardIds.filter((cid) => {
                        const def = getCardDef(cid);
                        return def.faction === 'neutral' || def.faction === f.id;
                      }),
                    }));
                  }}
                >
                  {f.nameZh}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#b8a384', display: 'block', marginBottom: 4 }}>
              <Crown size={13} style={{ verticalAlign: 'middle' }} /> 阵营领袖
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {factionLeaders.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={activeDeck.leaderId === l.id ? 'btn-gold' : 'btn-bronze'}
                  style={{ justifyContent: 'space-between', textAlign: 'left', fontSize: '0.8rem' }}
                  onClick={() => updateActiveDeck((d) => ({ ...d, leaderId: l.id }))}
                >
                  <span>{l.nameZh}</span>
                  <span style={{ fontSize: '0.72rem', opacity: 0.85 }} onClick={(e) => { e.stopPropagation(); setInspectCardId(l.id); }}>
                    查看技能
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Deck Analytics & Legal Status */}
        <div className="gwent-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: '#fde68a', fontSize: '0.94rem' }}>牌组实时体检</strong>
            {validation.isValid ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#4ade80', fontSize: '0.82rem', fontWeight: 700 }}>
                <CheckCircle2 size={15} /> 合法可出战
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f87171', fontSize: '0.82rem', fontWeight: 700 }}>
                <AlertTriangle size={15} /> 暂不合法
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, fontSize: '0.78rem' }}>
            <div className="gwent-panel" style={{ padding: 7, textAlign: 'center' }}>
              <div style={{ color: '#b8a384' }}>单位卡 (≥{MIN_UNIT_CARDS})</div>
              <strong style={{ fontSize: '1rem', color: validation.unitCount >= MIN_UNIT_CARDS ? '#4ade80' : '#f87171' }}>
                {validation.unitCount}
              </strong>
            </div>
            <div className="gwent-panel" style={{ padding: 7, textAlign: 'center' }}>
              <div style={{ color: '#b8a384' }}>特殊卡 (≤{MAX_SPECIAL_CARDS})</div>
              <strong style={{ fontSize: '1rem', color: validation.specialCount <= MAX_SPECIAL_CARDS ? '#fde68a' : '#f87171' }}>
                {validation.specialCount}
              </strong>
            </div>
            <div className="gwent-panel" style={{ padding: 7, textAlign: 'center' }}>
              <div style={{ color: '#b8a384' }}>总基础战力</div>
              <strong style={{ fontSize: '1rem', color: '#93c5fd' }}>{validation.totalBaseStrength}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.76rem', color: '#d6c3a5' }}>
            <span>近战：{validation.rowCounts.melee}</span>
            <span>远程：{validation.rowCounts.ranged}</span>
            <span>攻城：{validation.rowCounts.siege}</span>
            <span>敏捷：{validation.rowCounts.agile}</span>
            <span>英雄：{validation.heroCount}</span>
            <span>间谍：{validation.spyCount}</span>
            <span>医生：{validation.medicCount}</span>
            <span>天气：{validation.weatherCount}</span>
            <span style={{ color: '#fde68a' }}>上手难度：{validation.difficultyLabel}</span>
          </div>

          {validation.errors.map((err, i) => (
            <div key={i} style={{ fontSize: '0.78rem', color: '#fca5a5' }}>
              • {err}
            </div>
          ))}
          {validation.warnings.map((w, i) => (
            <div key={i} style={{ fontSize: '0.78rem', color: '#fef08a' }}>
              • {w}
            </div>
          ))}
        </div>
      </div>

      {/* Starter Deck Strategy Guide */}
      {activeDeck.guide && (
        <div className="gwent-panel" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.94rem', marginBottom: 8 }}>
            新手牌组打法说明书
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8, fontSize: '0.82rem', lineHeight: 1.55 }}>
            <div className="gwent-panel" style={{ padding: 9 }}>
              <strong style={{ color: '#93c5fd' }}>为什么这样组牌：</strong>
              <div style={{ marginTop: 3 }}>{activeDeck.guide.whyThisDeckZh}</div>
            </div>
            <div className="gwent-panel" style={{ padding: 9 }}>
              <strong style={{ color: '#86efac' }}>第 1 轮思路：</strong>
              <div style={{ marginTop: 3 }}>{activeDeck.guide.round1PlanZh}</div>
            </div>
            <div className="gwent-panel" style={{ padding: 9 }}>
              <strong style={{ color: '#fde68a' }}>第 2 轮思路：</strong>
              <div style={{ marginTop: 3 }}>{activeDeck.guide.round2PlanZh}</div>
            </div>
            <div className="gwent-panel" style={{ padding: 9 }}>
              <strong style={{ color: '#c084fc' }}>第 3 轮决胜与留牌：</strong>
              <div style={{ marginTop: 3 }}>
                {activeDeck.guide.round3PlanZh}（{activeDeck.guide.holdCardsZh}）
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card Pool Editor */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <strong style={{ color: '#fde68a' }}>
            可用卡池（{FACTIONS[activeDeck.faction].nameZh} + 中立 · 点击 + / - 调整牌组）
          </strong>
          <div style={{ display: 'flex', gap: 6 }}>
            {(
              [
                ['all', '全部'],
                ['unit', '单位/英雄'],
                ['special', '特殊/天气'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={poolFilter === k ? 'btn-gold' : 'btn-bronze'}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
                onClick={() => setPoolFilter(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="cards-grid">
          {filteredPool.map((c) => {
            const count = countsByCardId[c.id] ?? 0;
            return (
              <div
                key={c.id}
                className="gwent-panel"
                style={{
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  borderColor: count > 0 ? '#d4a64a' : undefined,
                }}
              >
                <GwentCard
                  cardId={c.id}
                  size="sm"
                  badgeText={count > 0 ? `×${count}` : undefined}
                  onClick={() => setInspectCardId(c.id)}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="btn-bronze"
                    style={{ padding: '3px 7px' }}
                    disabled={count <= 0}
                    onClick={() => removeCard(c.id)}
                    aria-label={`减少 ${c.nameZh}`}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontSize: '0.78rem', minWidth: 28, textAlign: 'center' }}>
                    {count}/{c.maxCopies}
                  </span>
                  <button
                    type="button"
                    className="btn-bronze"
                    style={{ padding: '3px 7px' }}
                    disabled={count >= c.maxCopies}
                    onClick={() => addCard(c.id)}
                    aria-label={`添加 ${c.nameZh}`}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <CardDetailModal cardId={inspectCardId} onClose={() => setInspectCardId(null)} />
    </div>
  );
};
