import React from 'react';
import { Heart, Sparkles, X } from 'lucide-react';
import { ABILITY_META, CARD_MAP, FACTION_LABELS_ZH, getCardDef, ROW_LABELS_ZH } from '../data/cards';
import type { StrengthBreakdown } from '../types/game';
import { GwentCard } from './GwentCard';

interface CardDetailModalProps {
  cardId: string | null;
  breakdown?: StrengthBreakdown;
  isFavorite?: boolean;
  onToggleFavorite?: (cardId: string) => void;
  onClose: () => void;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  cardId,
  breakdown,
  isFavorite = false,
  onToggleFavorite,
  onClose,
}) => {
  if (!cardId) return null;
  const def = getCardDef(cardId);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="gwent-panel-gold modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fde68a' }}>{def.nameZh}</h2>
            <div style={{ fontSize: '0.8rem', color: '#b8a384' }}>
              {def.nameEn} · {FACTION_LABELS_ZH[def.faction]} · {ROW_LABELS_ZH[def.row]}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {onToggleFavorite && (
              <button
                type="button"
                className="btn-bronze"
                onClick={() => onToggleFavorite(def.id)}
                title="收藏卡牌"
              >
                <Heart size={15} fill={isFavorite ? '#ef4444' : 'none'} color={isFavorite ? '#ef4444' : '#f3e8d2'} />
                {isFavorite ? '已收藏' : '收藏'}
              </button>
            )}
            <button type="button" className="btn-bronze" onClick={onClose} aria-label="关闭">
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <GwentCard cardId={def.id} size="lg" breakdown={breakdown} />
            <div style={{ fontSize: '0.75rem', color: '#b8a384' }}>
              卡组上限：最多 {def.maxCopies} 张
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 230, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Live Strength Breakdown when inspecting card on board */}
            {breakdown && (
              <div
                className="gwent-panel"
                style={{ padding: 10, borderColor: '#d4a64a', background: 'rgba(20, 14, 8, 0.9)' }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fde68a', marginBottom: 6 }}>
                  当前实时战力明细：最终 {breakdown.final} 点
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: '#f3e8d2', lineHeight: 1.6 }}>
                  {breakdown.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ability Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {def.abilities.map((ab) => (
                <span
                  key={ab}
                  style={{
                    fontSize: '0.76rem',
                    padding: '3px 8px',
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.06)',
                    border: `1px solid ${ABILITY_META[ab].badgeColor}`,
                    color: ABILITY_META[ab].badgeColor,
                    fontWeight: 700,
                  }}
                >
                  {ABILITY_META[ab].nameZh}
                </span>
              ))}
            </div>

            <div className="gwent-panel" style={{ padding: 10 }}>
              <div style={{ fontSize: '0.78rem', color: '#d4a64a', fontWeight: 700, marginBottom: 4 }}>
                规则效果
              </div>
              <div style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>{def.abilityDescZh}</div>
            </div>

            <div className="gwent-panel" style={{ padding: 10, borderColor: '#3da86d' }}>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: '#6ee7b7',
                  fontWeight: 700,
                  marginBottom: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Sparkles size={14} /> 新手通俗解释
              </div>
              <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{def.beginnerExplainZh}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="gwent-panel" style={{ padding: 9 }}>
                <div style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700 }}>使用技巧</div>
                <div style={{ fontSize: '0.82rem', color: '#e5d4b7', marginTop: 3, lineHeight: 1.5 }}>
                  {def.tipsZh}
                </div>
              </div>
              <div className="gwent-panel" style={{ padding: 9 }}>
                <div style={{ fontSize: '0.74rem', color: '#93c5fd', fontWeight: 700 }}>推荐使用时机</div>
                <div style={{ fontSize: '0.82rem', color: '#e5d4b7', marginTop: 3, lineHeight: 1.5 }}>
                  {def.bestTimingZh}
                </div>
              </div>
            </div>

            {def.synergyIds.length > 0 && (
              <div style={{ fontSize: '0.8rem', color: '#b8a384' }}>
                <strong style={{ color: '#fde68a' }}>常见配合：</strong>
                {def.synergyIds
                  .map((id) => CARD_MAP[id]?.nameZh)
                  .filter(Boolean)
                  .join('、')}
              </div>
            )}

            {def.counterIds.length > 0 && (
              <div style={{ fontSize: '0.8rem', color: '#b8a384' }}>
                <strong style={{ color: '#f87171' }}>需防克制：</strong>
                {def.counterIds
                  .map((id) => CARD_MAP[id]?.nameZh)
                  .filter(Boolean)
                  .join('、')}
              </div>
            )}

            <div style={{ fontSize: '0.72rem', color: '#8a775d', borderTop: '1px solid rgba(180,140,80,0.2)', paddingTop: 6 }}>
              数据来源：{def.sourceNote}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
