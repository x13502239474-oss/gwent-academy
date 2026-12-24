import React, { useMemo, useState } from 'react';
import { Heart, Library, Search, Shield, Sparkles } from 'lucide-react';
import { CardDetailModal } from '../components/CardDetailModal';
import { GwentCard } from '../components/GwentCard';
import { ABILITY_META, ALL_CARDS, FACTION_LABELS_ZH, getLeadersForFaction } from '../data/cards';
import { FACTION_LIST } from '../data/factions';
import type { AbilityType, CardType, FactionId } from '../types/game';

interface GalleryPageProps {
  favoriteCardIds: string[];
  onToggleFavorite: (cardId: string) => void;
  onJumpToDeck?: (deckId: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({
  favoriteCardIds,
  onToggleFavorite,
  onJumpToDeck,
}) => {
  const [tab, setTab] = useState<'cards' | 'factions'>('cards');
  const [search, setSearch] = useState('');
  const [faction, setFaction] = useState<FactionId | 'all'>('all');
  const [rowFilter, setRowFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all');
  const [abilityFilter, setAbilityFilter] = useState<AbilityType | 'all'>('all');
  const [minStr, setMinStr] = useState<number>(0);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [inspectCardId, setInspectCardId] = useState<string | null>(null);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CARDS.filter((c) => {
      if (faction !== 'all' && c.faction !== faction) return false;
      if (rowFilter !== 'all' && c.row !== rowFilter) return false;
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (abilityFilter !== 'all' && !c.abilities.includes(abilityFilter)) return false;
      if (c.baseStrength < minStr) return false;
      if (onlyFavorites && !favoriteCardIds.includes(c.id)) return false;
      if (
        q &&
        !c.nameZh.toLowerCase().includes(q) &&
        !c.nameEn.toLowerCase().includes(q) &&
        !c.abilityDescZh.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, faction, rowFilter, typeFilter, abilityFilter, minStr, onlyFavorites, favoriteCardIds]);

  return (
    <div style={{ maxWidth: 1120, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gwent-panel-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, color: '#fde68a', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Library size={20} /> 卡牌图鉴与五大经典阵营
          </h2>
          <div style={{ fontSize: '0.8rem', color: '#cbb799', marginTop: 3 }}>
            共收录 {ALL_CARDS.length} 张经核对的《巫师3》经典昆特牌（含五大阵营、中立英雄、领袖与特殊卡）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={tab === 'cards' ? 'btn-gold' : 'btn-bronze'} onClick={() => setTab('cards')}>
            卡牌百科 ({ALL_CARDS.length})
          </button>
          <button type="button" className={tab === 'factions' ? 'btn-gold' : 'btn-bronze'} onClick={() => setTab('factions')}>
            五大阵营详解
          </button>
        </div>
      </div>

      {tab === 'cards' ? (
        <>
          {/* Filters */}
          <div className="gwent-panel" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 220px' }}>
                <Search size={15} color="#b8a384" style={{ position: 'absolute', left: 10, top: 10 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索中文名、英文名或能力说明（如 间谍 / Geralt）"
                  style={{
                    width: '100%',
                    padding: '8px 10px 8px 32px',
                    borderRadius: 4,
                    border: '1px solid var(--border-bronze)',
                    background: '#16100b',
                    color: 'var(--text-ivory)',
                    fontFamily: 'inherit',
                    fontSize: '0.86rem',
                  }}
                />
              </div>

              <button
                type="button"
                className={onlyFavorites ? 'btn-gold' : 'btn-bronze'}
                onClick={() => setOnlyFavorites((v) => !v)}
              >
                <Heart size={14} fill={onlyFavorites ? '#fff' : 'none'} /> 仅看收藏 ({favoriteCardIds.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: '0.8rem' }}>
              <select
                value={faction}
                onChange={(e) => setFaction(e.target.value as FactionId | 'all')}
                style={{ padding: '6px 8px', borderRadius: 4, background: '#16100b', color: '#f3e8d2', border: '1px solid var(--border-bronze)' }}
              >
                <option value="all">全部阵营</option>
                {(Object.keys(FACTION_LABELS_ZH) as FactionId[]).map((fid) => (
                  <option key={fid} value={fid}>
                    {FACTION_LABELS_ZH[fid]}
                  </option>
                ))}
              </select>

              <select
                value={rowFilter}
                onChange={(e) => setRowFilter(e.target.value)}
                style={{ padding: '6px 8px', borderRadius: 4, background: '#16100b', color: '#f3e8d2', border: '1px solid var(--border-bronze)' }}
              >
                <option value="all">全部战斗排</option>
                <option value="melee">近战排</option>
                <option value="ranged">远程排</option>
                <option value="siege">攻城排</option>
                <option value="agile">敏捷（近/远）</option>
                <option value="special">特殊卡</option>
                <option value="weather">天气卡</option>
                <option value="leader">领袖卡</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as CardType | 'all')}
                style={{ padding: '6px 8px', borderRadius: 4, background: '#16100b', color: '#f3e8d2', border: '1px solid var(--border-bronze)' }}
              >
                <option value="all">全部类型</option>
                <option value="unit">普通单位卡</option>
                <option value="hero">英雄卡</option>
                <option value="special">特殊卡</option>
                <option value="weather">天气卡</option>
                <option value="leader">领袖卡</option>
              </select>

              <select
                value={abilityFilter}
                onChange={(e) => setAbilityFilter(e.target.value as AbilityType | 'all')}
                style={{ padding: '6px 8px', borderRadius: 4, background: '#16100b', color: '#f3e8d2', border: '1px solid var(--border-bronze)' }}
              >
                <option value="all">全部能力</option>
                {(
                  [
                    'spy',
                    'medic',
                    'decoy',
                    'tight_bond',
                    'muster',
                    'morale_boost',
                    'agile',
                    'hero',
                    'scorch',
                    'scorch_melee',
                    'commanders_horn',
                    'horn_unit',
                    'biting_frost',
                    'impenetrable_fog',
                    'torrential_rain',
                    'clear_weather',
                  ] as AbilityType[]
                ).map((ab) => (
                  <option key={ab} value={ab}>
                    {ABILITY_META[ab].nameZh}
                  </option>
                ))}
              </select>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#cbb799' }}>
                最低战力 ≥ {minStr}
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={minStr}
                  onChange={(e) => setMinStr(Number(e.target.value))}
                />
              </label>
            </div>

            <div style={{ fontSize: '0.78rem', color: '#b8a384' }}>
              当前匹配：{filteredCards.length} 张卡牌（点击任意卡牌查看通俗解释、组合与克制关系）
            </div>
          </div>

          {/* Card Grid */}
          <div className="cards-grid">
            {filteredCards.map((c) => (
              <div key={c.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <GwentCard
                  cardId={c.id}
                  size="md"
                  badgeText={favoriteCardIds.includes(c.id) ? '★' : undefined}
                  onClick={() => setInspectCardId(c.id)}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        /* FIVE FACTIONS GUIDE */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {FACTION_LIST.map((f) => {
            const leaders = getLeadersForFaction(f.id);
            return (
              <div
                key={f.id}
                className="gwent-panel"
                style={{
                  padding: 16,
                  borderLeft: `4px solid ${f.accentColor}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Shield size={18} color={f.accentColor} />
                      <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff7e0' }}>
                        {f.nameZh} <span style={{ fontSize: '0.8rem', color: '#b8a384' }}>({f.nameEn})</span>
                      </h3>
                      {f.recommendedForBeginners && (
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '2px 7px',
                            borderRadius: 4,
                            background: 'rgba(22, 101, 52, 0.5)',
                            border: '1px solid #4ade80',
                            color: '#bbf7d0',
                          }}
                        >
                          新手首选推荐
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: f.accentColor, marginTop: 3 }}>
                      「{f.mottoZh}」 · 新手友好度：{'★'.repeat(f.beginnerRating)}
                      {'☆'.repeat(5 - f.beginnerRating)}
                    </div>
                  </div>
                  {onJumpToDeck && (
                    <button type="button" className="btn-gold" onClick={() => onJumpToDeck(f.starterDeckId)}>
                      查看入门牌组
                    </button>
                  )}
                </div>

                <div className="gwent-panel" style={{ padding: 10, borderColor: f.accentColor }}>
                  <strong style={{ color: '#fde68a' }}>阵营被动 · {f.passiveTitleZh}：</strong>
                  <span style={{ fontSize: '0.88rem' }}>{f.passiveDescZh}</span>
                </div>

                <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: '#e5d4b7' }}>{f.introZh}</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                  <div className="gwent-panel" style={{ padding: 10 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#86efac', marginBottom: 4 }}>阵营优势</div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', lineHeight: 1.55 }}>
                      {f.prosZh.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="gwent-panel" style={{ padding: 10 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fca5a5', marginBottom: 4 }}>需要注意的短板</div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', lineHeight: 1.55 }}>
                      {f.consZh.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Recommended Combos */}
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fde68a', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Sparkles size={14} /> 招牌组合技
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
                    {f.recommendedCombosZh.map((combo, idx) => (
                      <div key={idx} className="gwent-panel" style={{ padding: 9, fontSize: '0.8rem' }}>
                        <div style={{ fontWeight: 700, color: '#fde68a' }}>{combo.title}</div>
                        <div style={{ color: '#93c5fd', fontSize: '0.74rem', margin: '2px 0' }}>{combo.cards.join(' + ')}</div>
                        <div style={{ color: '#d6c3a5', lineHeight: 1.5 }}>{combo.explain}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Leaders & Key Cards */}
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fde68a', marginBottom: 6 }}>
                    可选领袖与推荐核心卡（点击查看详情）
                  </div>
                  <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                    {leaders.map((l) => (
                      <GwentCard key={l.id} cardId={l.id} size="sm" onClick={() => setInspectCardId(l.id)} />
                    ))}
                    {f.recommendedCardIds.map((cid) => (
                      <GwentCard key={cid} cardId={cid} size="sm" onClick={() => setInspectCardId(cid)} />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CardDetailModal
        cardId={inspectCardId}
        isFavorite={inspectCardId ? favoriteCardIds.includes(inspectCardId) : false}
        onToggleFavorite={onToggleFavorite}
        onClose={() => setInspectCardId(null)}
      />
    </div>
  );
};
