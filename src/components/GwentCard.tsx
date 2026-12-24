import React, { useRef } from 'react';
import {
  CloudFog,
  CloudRain,
  Crown,
  Eye,
  Flame,
  HeartPulse,
  Leaf,
  Megaphone,
  Shield,
  Ship,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Target,
  Theater,
  Wand2,
} from 'lucide-react';
import { ABILITY_META, getCardDef, ROW_LABELS_ZH } from '../data/cards';
import type { ArtIcon, CardDefinition, StrengthBreakdown } from '../types/game';

interface GwentCardProps {
  cardId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  breakdown?: StrengthBreakdown;
  selected?: boolean;
  recommended?: boolean;
  targetable?: boolean;
  dimmed?: boolean;
  draggable?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  badgeText?: string;
}

const FACTION_BAR_COLORS: Record<string, string> = {
  northern_realms: '#3b82f6',
  nilfgaard: '#d9a441',
  monsters: '#dc2626',
  scoiatael: '#22c55e',
  skellige: '#a855f7',
  neutral: '#a8a29e',
};

const BG_GRADIENTS: Record<string, string> = {
  northern_realms: 'linear-gradient(155deg, #162944 0%, #0f1b2e 55%, #1d150e 100%)',
  nilfgaard: 'linear-gradient(155deg, #2d2412 0%, #1a150b 55%, #0d0b08 100%)',
  monsters: 'linear-gradient(155deg, #421414 0%, #240c0c 55%, #120909 100%)',
  scoiatael: 'linear-gradient(155deg, #13351f 0%, #0d2115 55%, #12140d 100%)',
  skellige: 'linear-gradient(155deg, #2b1847 0%, #190f2b 55%, #0f0b14 100%)',
  neutral: 'linear-gradient(155deg, #2e251c 0%, #1d1711 55%, #120e0a 100%)',
};

function renderArtIcon(icon: ArtIcon, size: number, color: string) {
  const props = { size, strokeWidth: 1.7, color };
  switch (icon) {
    case 'sword':
      return <Swords {...props} />;
    case 'bow':
      return <Target {...props} />;
    case 'catapult':
      return <Shield {...props} />;
    case 'crown':
      return <Crown {...props} />;
    case 'dragon':
      return <Flame {...props} />;
    case 'skull':
      return <Skull {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'ship':
      return <Ship {...props} />;
    case 'frost':
      return <Snowflake {...props} />;
    case 'fog':
      return <CloudFog {...props} />;
    case 'rain':
      return <CloudRain {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'horn':
      return <Megaphone {...props} />;
    case 'mask':
      return <Theater {...props} />;
    case 'medic':
      return <HeartPulse {...props} />;
    case 'eye':
      return <Eye {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'wolf':
      return <Sparkles {...props} />;
    case 'mage':
      return <Wand2 {...props} />;
  }
}

function getPrimaryAbilityLabel(def: CardDefinition): { text: string; color: string } | null {
  const nonHero = def.abilities.find((a) => a !== 'none' && a !== 'hero');
  if (nonHero) {
    return {
      text: ABILITY_META[nonHero].nameZh,
      color: ABILITY_META[nonHero].badgeColor,
    };
  }
  if (def.isHero) {
    return { text: '英雄免疫', color: '#f59e0b' };
  }
  return null;
}

export const GwentCard: React.FC<GwentCardProps> = ({
  cardId,
  size = 'md',
  breakdown,
  selected = false,
  recommended = false,
  targetable = false,
  dimmed = false,
  draggable = false,
  onClick,
  onLongPress,
  onDragStart,
  badgeText,
}) => {
  const def = getCardDef(cardId);
  const timerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  const currentStr = breakdown ? breakdown.final : def.baseStrength;
  const isBuffed = breakdown ? breakdown.final > breakdown.base : false;
  const isWeakened = breakdown ? breakdown.final < breakdown.base : false;

  const factionColor = FACTION_BAR_COLORS[def.faction] ?? '#a8a29e';
  const abilityBadge = getPrimaryAbilityLabel(def);
  const iconSize = size === 'xs' ? 18 : size === 'sm' ? 22 : size === 'md' ? 30 : 44;

  const handlePointerDown = () => {
    if (!onLongPress) return;
    longPressedRef.current = false;
    timerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onLongPress();
    }, 450);
  };

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onClick?.();
  };

  const showStrength = def.type === 'unit' || def.type === 'hero';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${def.nameZh} ${showStrength ? `战力 ${currentStr}` : def.abilityDescZh}`}
      className={[
        'gwent-card',
        `size-${size}`,
        def.isHero ? 'hero' : '',
        selected ? 'selected' : '',
        recommended ? 'recommended' : '',
        targetable ? 'targetable' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        background: BG_GRADIENTS[def.faction] ?? BG_GRADIENTS.neutral,
        opacity: dimmed ? 0.55 : 1,
      }}
      draggable={draggable}
      onDragStart={onDragStart}
      onPointerDown={handlePointerDown}
      onPointerUp={clearTimer}
      onPointerLeave={clearTimer}
      onPointerCancel={clearTimer}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Left Faction Ribbon */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: size === 'xs' ? 3 : 4,
          background: def.isHero ? '#f5c85b' : factionColor,
          zIndex: 2,
        }}
      />

      {/* Strength Orb */}
      {showStrength && (
        <div
          className={[
            'card-strength-orb',
            def.isHero ? 'hero-orb' : '',
            isBuffed ? 'buffed' : '',
            isWeakened ? 'weakened' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {currentStr}
        </div>
      )}

      {/* Top-right Row / Special Indicator */}
      <div
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          fontSize: size === 'xs' ? '0.56rem' : '0.62rem',
          padding: '1px 4px',
          borderRadius: 3,
          background: 'rgba(12, 9, 6, 0.82)',
          color: '#e5d4b7',
          border: '1px solid rgba(180, 140, 80, 0.4)',
          zIndex: 3,
        }}
      >
        {def.row === 'melee'
          ? '近'
          : def.row === 'ranged'
            ? '远'
            : def.row === 'siege'
              ? '攻'
              : def.row === 'agile'
                ? '敏'
                : def.row === 'weather'
                  ? '天'
                  : def.row === 'leader'
                    ? '领'
                    : '特'}
      </div>

      {/* Central Medieval Crest Art */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          paddingTop: size === 'xs' ? 12 : 16,
        }}
      >
        <div
          style={{
            width: iconSize + 14,
            height: iconSize + 14,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: def.isHero
              ? 'radial-gradient(circle, rgba(245, 200, 91, 0.25), rgba(20, 14, 8, 0.5))'
              : 'radial-gradient(circle, rgba(255, 255, 255, 0.08), rgba(15, 11, 8, 0.55))',
            border: `1px solid ${def.isHero ? 'rgba(245, 200, 91, 0.65)' : 'rgba(180, 140, 80, 0.35)'}`,
          }}
        >
          {renderArtIcon(def.artIcon, iconSize, def.isHero ? '#fcd34d' : '#eadbc2')}
        </div>
      </div>

      {/* Bottom Nameplate */}
      <div
        style={{
          background: 'linear-gradient(180deg, rgba(16, 12, 8, 0.72), rgba(12, 8, 5, 0.96))',
          borderTop: '1px solid rgba(180, 140, 80, 0.3)',
          padding: size === 'xs' ? '2px 3px' : '4px 5px',
          textAlign: 'center',
          zIndex: 2,
        }}
      >
        <div
          style={{
            fontSize: size === 'xs' ? '0.58rem' : size === 'sm' ? '0.66rem' : size === 'md' ? '0.73rem' : '0.88rem',
            fontWeight: 700,
            lineHeight: 1.15,
            color: def.isHero ? '#fde68a' : '#f3e8d2',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {def.nameZh}
        </div>
        {size !== 'xs' && abilityBadge && (
          <div
            style={{
              marginTop: 2,
              fontSize: size === 'sm' ? '0.56rem' : '0.62rem',
              color: abilityBadge.color,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {abilityBadge.text}
          </div>
        )}
        {size === 'lg' && (
          <div style={{ marginTop: 2, fontSize: '0.68rem', color: '#a8967d' }}>
            {ROW_LABELS_ZH[def.row]}
          </div>
        )}
      </div>

      {/* Optional corner badge (e.g., Recommended or copy count) */}
      {badgeText && (
        <div
          style={{
            position: 'absolute',
            top: size === 'xs' ? 20 : 24,
            right: 3,
            background: '#166534',
            color: '#dcfce7',
            border: '1px solid #4ade80',
            borderRadius: 3,
            fontSize: '0.58rem',
            fontWeight: 700,
            padding: '1px 4px',
            zIndex: 4,
            lineHeight: 1.15,
          }}
        >
          {badgeText}
        </div>
      )}
    </div>
  );
};
