import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CloudFog,
  CloudRain,
  Crown,
  Flag,
  HelpCircle,
  Layers,
  Megaphone,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Settings2,
  SkipForward,
  Snowflake,
  Sparkles,
  Swords,
  Target,
  Shield,
  X,
} from 'lucide-react';
import { getCardDef, ROW_LABELS_ZH } from '../data/cards';
import { FACTIONS } from '../data/factions';
import { chooseAiAction } from '../game/ai/aiEngine';
import {
  analyzeMatchReplay,
  getCoachRecommendations,
  getPassAdvice,
  previewAction,
} from '../game/coach/coachEngine';
import { canUseLeader, dispatchAction, validateAction } from '../game/engine/engine';
import {
  computeAllBreakdowns,
  computePlayerScore,
  isRowAffectedByWeather,
} from '../game/scoring/calculator';
import type {
  CombatRow,
  GameAction,
  GameState,
  GuideSettings,
  MatchReplayAnalysis,
  PlayerSide,
} from '../types/game';
import { CardDetailModal } from './CardDetailModal';
import { GwentCard } from './GwentCard';
import { ReplayReportModal } from './ReplayReportModal';

interface BattleBoardProps {
  state: GameState;
  deckName: string;
  guideSettings: GuideSettings;
  onUpdateGuideSettings: (next: GuideSettings) => void;
  onStateChange: (next: GameState) => void;
  onMatchFinished?: (replay: MatchReplayAnalysis) => void;
  onRestart?: () => void;
  onExit?: () => void;
  onOpenRules?: () => void;
  compactSandbox?: boolean;
  disableAiAutoTurn?: boolean;
}

const WEATHER_LABELS: Record<string, { label: string; color: string }> = {
  biting_frost: { label: '刺骨严寒（近战→1）', color: '#60a5fa' },
  impenetrable_fog: { label: '蔽日浓雾（远程→1）', color: '#cbd5e1' },
  torrential_rain: { label: '倾盆大雨（攻城→1）', color: '#818cf8' },
  skellige_storm: { label: '史凯利格风暴（远/攻→1）', color: '#c084fc' },
};

export const BattleBoard: React.FC<BattleBoardProps> = ({
  state,
  deckName,
  guideSettings,
  onUpdateGuideSettings,
  onStateChange,
  onMatchFinished,
  onRestart,
  onExit,
  onOpenRules,
  compactSandbox = false,
  disableAiAutoTurn = false,
}) => {
  const [selectedHandInstId, setSelectedHandInstId] = useState<string | null>(null);
  const [inspectCard, setInspectCard] = useState<{ cardId: string; instanceId?: string } | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [showDiscardSide, setShowDiscardSide] = useState<PlayerSide | null>(null);
  const [showGuideControls, setShowGuideControls] = useState(false);
  const [showForfeitConfirm, setShowForfeitConfirm] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reportedMatchId, setReportedMatchId] = useState<string | null>(null);
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [toastError, setToastError] = useState<string | null>(null);

  const isGuided = state.mode === 'guided';
  const breakdowns = useMemo(() => computeAllBreakdowns(state), [state]);
  const playerScores = useMemo(
    () => computePlayerScore(state.players.player, state.weather),
    [state.players.player, state.weather]
  );
  const aiScores = useMemo(
    () => computePlayerScore(state.players.ai, state.weather),
    [state.players.ai, state.weather]
  );

  const recommendations = useMemo(
    () => (isGuided && guideSettings.showRecommendations ? getCoachRecommendations(state) : []),
    [isGuided, guideSettings.showRecommendations, state]
  );

  const passAdvice = useMemo(
    () => (isGuided && guideSettings.showPassAdvice ? getPassAdvice(state) : null),
    [isGuided, guideSettings.showPassAdvice, state]
  );

  const selectedCardInst = useMemo(
    () => state.players.player.hand.find((c) => c.instanceId === selectedHandInstId) ?? null,
    [state.players.player.hand, selectedHandInstId]
  );

  const selectedPreview = useMemo(() => {
    if (!selectedCardInst || state.phase !== 'player_turn') return null;
    return previewAction(state, {
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: selectedCardInst.instanceId,
    });
  }, [selectedCardInst, state]);

  const replayReport = useMemo(() => {
    if (state.phase !== 'match_end') return null;
    return analyzeMatchReplay(state, deckName);
  }, [state, deckName]);

  // Notify parent once when a full match finishes
  useEffect(() => {
    if (state.phase === 'match_end' && replayReport && reportedMatchId !== state.id) {
      setReportedMatchId(state.id);
      if (!compactSandbox) {
        setShowReplayModal(true);
        onMatchFinished?.(replayReport);
      }
    }
  }, [state.phase, state.id, replayReport, reportedMatchId, compactSandbox, onMatchFinished]);

  // Automatic AI turn execution with natural readable delay
  useEffect(() => {
    if (paused || disableAiAutoTurn) return;
    if (state.phase !== 'ai_turn' || state.activeSide !== 'ai') return;

    const timer = window.setTimeout(() => {
      try {
        const aiAction = chooseAiAction(state);
        const next = dispatchAction(state, aiAction);
        onStateChange(next);
      } catch (err) {
        setToastError(err instanceof Error ? err.message : '电脑行动出现异常');
      }
    }, 680);

    return () => window.clearTimeout(timer);
  }, [state, paused, disableAiAutoTurn, onStateChange]);

  const safeDispatch = (action: GameAction) => {
    const check = validateAction(state, action);
    if (!check.valid) {
      setToastError(check.reasonZh ?? '当前无法执行该操作');
      window.setTimeout(() => setToastError(null), 3200);
      return;
    }
    const next = dispatchAction(state, action);
    setSelectedHandInstId(null);
    setToastError(null);
    onStateChange(next);
  };

  const handlePlaySelected = (targetRow?: CombatRow) => {
    if (!selectedCardInst) return;
    safeDispatch({
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: selectedCardInst.instanceId,
      targetRow,
    });
  };

  const handleRowDrop = (row: CombatRow, e: React.DragEvent) => {
    e.preventDefault();
    const instId = e.dataTransfer.getData('text/plain');
    if (!instId) return;
    const card = state.players.player.hand.find((c) => c.instanceId === instId);
    if (!card) return;
    const def = getCardDef(card.cardId);
    const passRow =
      def.row === 'agile' || def.abilities.includes('commanders_horn') ? row : undefined;
    safeDispatch({
      type: 'PLAY_CARD',
      side: 'player',
      instanceId: instId,
      targetRow: passRow,
    });
  };

  const leaderCheck = canUseLeader(state, 'player');
  const playerLeaderDef = getCardDef(state.players.player.leaderId);
  const aiLeaderDef = getCardDef(state.players.ai.leaderId);

  const latestCoachLog = useMemo(() => {
    for (let i = state.logs.length - 1; i >= 0; i--) {
      if (state.logs[i].coachExplainZh) return state.logs[i];
    }
    return state.logs[state.logs.length - 1] ?? null;
  }, [state.logs]);

  const recommendedInstIds = new Set(
    recommendations.map((r) => r.instanceId).filter((id): id is string => Boolean(id))
  );

  const renderRowIcon = (row: CombatRow) => {
    if (row === 'melee') return <Swords size={14} color="#e5c17b" />;
    if (row === 'ranged') return <Target size={14} color="#e5c17b" />;
    return <Shield size={14} color="#e5c17b" />;
  };

  const getWeatherClass = (row: CombatRow): string => {
    if (!isRowAffectedByWeather(row, state.weather)) return '';
    if (row === 'melee') return 'weather-frost';
    if (row === 'ranged') return 'weather-fog';
    return 'weather-rain';
  };

  const renderBoardRow = (side: PlayerSide, row: CombatRow) => {
    const rowState = state.players[side].board[row];
    const rowScore = side === 'player' ? playerScores[row] : aiScores[row];
    const hasHorn = rowState.hornCard !== null || rowState.leaderHornActive;
    const isDropTarget =
      side === 'player' &&
      state.phase === 'player_turn' &&
      selectedCardInst !== null &&
      (() => {
        const d = getCardDef(selectedCardInst.cardId);
        return (
          d.row === row ||
          (d.row === 'agile' && (row === 'melee' || row === 'ranged')) ||
          (d.abilities.includes('commanders_horn') && rowState.hornCard === null)
        );
      })();

    const isDecoySelecting =
      side === 'player' &&
      state.phase === 'selecting_target' &&
      state.pendingSelection?.type === 'choose_decoy_target';

    return (
      <div
        key={`${side}_${row}`}
        className={`battle-row ${getWeatherClass(row)} ${isDropTarget ? 'drop-ready' : ''}`}
        onDragOver={(e) => {
          if (side === 'player' && state.phase === 'player_turn') e.preventDefault();
        }}
        onDrop={(e) => {
          if (side === 'player' && state.phase === 'player_turn') handleRowDrop(row, e);
        }}
        onClick={() => {
          if (isDropTarget && selectedCardInst) {
            const d = getCardDef(selectedCardInst.cardId);
            if (d.row === 'agile' || d.abilities.includes('commanders_horn')) {
              handlePlaySelected(row);
            } else if (!selectedPreview?.isRisky) {
              handlePlaySelected();
            }
          }
        }}
      >
        {/* Row Score + Row Type */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, zIndex: 2, width: 38 }}>
          <div className="row-score-pill">{rowScore}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: '0.62rem', color: '#b8a384' }}>
            {renderRowIcon(row)}
            <span>{row === 'melee' ? '近' : row === 'ranged' ? '远' : '攻'}</span>
          </div>
        </div>

        {/* Horn Slot Indicator */}
        <div
          title={hasHorn ? '本排号角翻倍生效中（×2）' : '号角槽（空）'}
          style={{
            width: 24,
            height: 54,
            borderRadius: 4,
            border: `1px dashed ${hasHorn ? '#facc15' : 'rgba(180,140,80,0.3)'}`,
            background: hasHorn ? 'rgba(250, 204, 21, 0.2)' : 'rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            zIndex: 2,
          }}
        >
          <Megaphone size={13} color={hasHorn ? '#facc15' : '#6c5a44'} />
        </div>

        {/* Units Strip */}
        <div className={`row-cards-strip ${rowState.units.length >= 6 ? 'compact' : ''}`}>
          {rowState.units.length === 0 ? (
            <div style={{ fontSize: '0.72rem', color: 'rgba(184, 163, 132, 0.45)', paddingLeft: 8 }}>
              {side === 'player' ? `我方${ROW_LABELS_ZH[row]}` : `敌方${ROW_LABELS_ZH[row]}`}
            </div>
          ) : (
            rowState.units.map((unit) => {
              const targetable =
                isDecoySelecting &&
                Boolean(state.pendingSelection?.allowedTargetIds?.includes(unit.instanceId));
              return (
                <GwentCard
                  key={unit.instanceId}
                  cardId={unit.cardId}
                  size="xs"
                  breakdown={breakdowns[unit.instanceId]}
                  targetable={targetable}
                  onClick={() => {
                    if (targetable) {
                      safeDispatch({
                        type: 'RESOLVE_SELECTION',
                        side: 'player',
                        chosenInstanceId: unit.instanceId,
                      });
                    } else {
                      setInspectCard({ cardId: unit.cardId, instanceId: unit.instanceId });
                    }
                  }}
                />
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="battle-arena">
      {/* Top Action Bar for Full Matches */}
      {!compactSandbox && (
        <div
          className="gwent-panel"
          style={{
            padding: '6px 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 4,
                background: 'rgba(212, 166, 74, 0.18)',
                border: '1px solid var(--border-gold)',
                color: '#fde68a',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              第 {state.round} 小局
            </span>
            <span style={{ fontSize: '0.8rem', color: state.activeSide === 'player' ? '#4ade80' : '#fca5a5', fontWeight: 700 }}>
              {state.phase === 'mulligan'
                ? '起手换牌阶段'
                : state.phase === 'round_end'
                  ? '本小局结算完成'
                  : state.phase === 'match_end'
                    ? '整场比赛已结束'
                    : state.activeSide === 'player'
                      ? '轮到你行动'
                      : '电脑思考中...'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {isGuided && (
              <button
                type="button"
                className="btn-bronze"
                style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                onClick={() => setShowGuideControls((v) => !v)}
              >
                <Settings2 size={13} /> 辅助开关
              </button>
            )}
            <button
              type="button"
              className="btn-bronze"
              style={{ padding: '4px 8px', fontSize: '0.76rem' }}
              onClick={() => setShowLogs(true)}
            >
              <ScrollText size={13} /> 日志
            </button>
            {onOpenRules && (
              <button
                type="button"
                className="btn-bronze"
                style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                onClick={onOpenRules}
              >
                <BookOpen size={13} /> 规则
              </button>
            )}
            <button
              type="button"
              className="btn-bronze"
              style={{ padding: '4px 8px', fontSize: '0.76rem' }}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? '继续' : '暂停'}
            </button>
            {onRestart && (
              <button
                type="button"
                className="btn-bronze"
                style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                onClick={onRestart}
              >
                <RotateCcw size={13} /> 重开
              </button>
            )}
            {state.phase !== 'match_end' && (
              <button
                type="button"
                className="btn-crimson"
                style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                onClick={() => setShowForfeitConfirm(true)}
                title="认输会直接结束整场比赛（区别于只放弃本小局的「过牌」）"
              >
                <Flag size={13} /> 认输整场
              </button>
            )}
            {onExit && (
              <button
                type="button"
                className="btn-bronze"
                style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                onClick={onExit}
              >
                退出
              </button>
            )}
          </div>
        </div>
      )}

      {/* Guided Mode Settings Toggles Drawer */}
      {isGuided && showGuideControls && (
        <div className="gwent-panel-gold" style={{ padding: 10 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fde68a', marginBottom: 6 }}>
            新手引导辅助开关（可逐项关闭，逐步过渡到独立实战）
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.8rem' }}>
            {(
              [
                ['showRecommendations', '出牌推荐'],
                ['showScorePrediction', '分数预测'],
                ['showCardExplanations', '卡牌解释'],
                ['showRiskWarnings', '风险提醒'],
                ['showPassAdvice', '过牌建议'],
                ['showTacticalAnalysis', '战局分析'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={guideSettings[key]}
                  onChange={(e) =>
                    onUpdateGuideSettings({ ...guideSettings, [key]: e.target.checked })
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Error Toast */}
      {toastError && (
        <div
          className="gwent-panel"
          style={{
            padding: '8px 12px',
            borderColor: '#ef4444',
            color: '#fecaca',
            fontSize: '0.84rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <AlertTriangle size={16} color="#ef4444" />
          <span>{toastError}</span>
        </div>
      )}

      {/* 1. OPPONENT INFO HEADER */}
      <div
        className="gwent-panel"
        style={{
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn-bronze"
            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
            onClick={() => setInspectCard({ cardId: aiLeaderDef.id })}
            title="点击查看对手领袖技能"
          >
            <Crown size={13} color={state.players.ai.leaderUsed ? '#78716c' : '#f5d278'} />
            {aiLeaderDef.nameZh.split('·')[0]}
            {state.players.ai.leaderUsed ? '（已用）' : ''}
          </button>
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{state.players.ai.name}</span>
              <span style={{ display: 'inline-flex', gap: 4 }}>
                <span className={`gem-dot ${state.players.ai.gems >= 1 ? 'alive' : 'lost'}`} />
                <span className={`gem-dot ${state.players.ai.gems >= 2 ? 'alive' : 'lost'}`} />
              </span>
              {state.players.ai.passed && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '1px 6px',
                    borderRadius: 3,
                    background: '#7f1d1d',
                    color: '#fecaca',
                    border: '1px solid #ef4444',
                  }}
                >
                  已过牌
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#b8a384' }}>
              {FACTIONS[state.players.ai.faction].nameZh} · 手牌 {state.players.ai.hand.length} 张 · 牌组{' '}
              {state.players.ai.deck.length}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn-bronze"
            style={{ padding: '4px 8px', fontSize: '0.74rem' }}
            onClick={() => setShowDiscardSide('ai')}
          >
            <Layers size={13} /> 敌弃牌({state.players.ai.discard.length})
          </button>
          <div
            style={{
              minWidth: 46,
              height: 36,
              borderRadius: 6,
              background: aiScores.total > playerScores.total ? 'rgba(220,38,38,0.28)' : 'rgba(20,14,8,0.85)',
              border: `1.5px solid ${aiScores.total > playerScores.total ? '#f87171' : '#7c5c34'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#fff',
            }}
          >
            {aiScores.total}
          </div>
        </div>
      </div>

      {/* 2. OPPONENT 3 ROWS (Siege -> Ranged -> Melee) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {renderBoardRow('ai', 'siege')}
        {renderBoardRow('ai', 'ranged')}
        {renderBoardRow('ai', 'melee')}
      </div>

      {/* 3. CENTER WEATHER & LIVE STATUS DIVIDER */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '4px 8px',
          borderTop: '1px solid rgba(212,166,74,0.45)',
          borderBottom: '1px solid rgba(212,166,74,0.45)',
          background: 'rgba(18, 12, 8, 0.88)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.74rem', color: '#b8a384', fontWeight: 700 }}>天气区：</span>
          {state.weather.length === 0 ? (
            <span style={{ fontSize: '0.74rem', color: '#6ee7b7' }}>晴朗无天气</span>
          ) : (
            state.weather.map((w) => (
              <span
                key={w}
                style={{
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: 4,
                  background: 'rgba(255,255,255,0.08)',
                  border: `1px solid ${WEATHER_LABELS[w].color}`,
                  color: WEATHER_LABELS[w].color,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {w === 'biting_frost' ? (
                  <Snowflake size={12} />
                ) : w === 'impenetrable_fog' ? (
                  <CloudFog size={12} />
                ) : (
                  <CloudRain size={12} />
                )}
                {WEATHER_LABELS[w].label}
              </span>
            ))
          )}
        </div>

        <div style={{ fontSize: '0.75rem', color: '#e5d4b7', maxWidth: 460 }}>
          {state.lastActionSummaryZh}
        </div>
      </div>

      {/* 4. PLAYER 3 ROWS (Melee -> Ranged -> Siege) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {renderBoardRow('player', 'melee')}
        {renderBoardRow('player', 'ranged')}
        {renderBoardRow('player', 'siege')}
      </div>

      {/* 5. PLAYER STATUS BAR + LEADER + PASS BUTTON */}
      <div
        className="gwent-panel-gold"
        style={{
          padding: '7px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={leaderCheck.ok && state.phase === 'player_turn' ? 'btn-gold' : 'btn-bronze'}
            style={{ padding: '6px 10px', fontSize: '0.78rem' }}
            onClick={() => {
              if (leaderCheck.ok && state.phase === 'player_turn') {
                safeDispatch({ type: 'USE_LEADER', side: 'player' });
              } else {
                setInspectCard({ cardId: playerLeaderDef.id });
              }
            }}
            title={leaderCheck.ok ? `点击发动领袖技能：${playerLeaderDef.abilityDescZh}` : leaderCheck.reasonZh}
          >
            <Crown size={14} />
            <span>
              {playerLeaderDef.nameZh.split('·')[1] ?? playerLeaderDef.nameZh}
              {state.players.player.leaderUsed ? '（已用）' : leaderCheck.ok ? ' · 发动' : ''}
            </span>
          </button>

          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{state.players.player.name}</span>
              <span style={{ display: 'inline-flex', gap: 4 }}>
                <span className={`gem-dot ${state.players.player.gems >= 1 ? 'alive' : 'lost'}`} />
                <span className={`gem-dot ${state.players.player.gems >= 2 ? 'alive' : 'lost'}`} />
              </span>
              {state.players.player.passed && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '1px 6px',
                    borderRadius: 3,
                    background: '#713f12',
                    color: '#fef08a',
                    border: '1px solid #eab308',
                  }}
                >
                  你已过牌
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#b8a384' }}>
              {FACTIONS[state.players.player.faction].nameZh} · 手牌 {state.players.player.hand.length} 张 · 牌组{' '}
              {state.players.player.deck.length}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn-bronze"
            style={{ padding: '5px 9px', fontSize: '0.75rem' }}
            onClick={() => setShowDiscardSide('player')}
          >
            <Layers size={13} /> 我弃牌({state.players.player.discard.length})
          </button>

          <button
            type="button"
            className={passAdvice?.tone === 'recommend_pass' ? 'btn-emerald' : 'btn-bronze'}
            style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            disabled={state.phase !== 'player_turn' || state.players.player.passed}
            onClick={() => safeDispatch({ type: 'PASS', side: 'player' })}
            title="放弃本小局不再出牌，保留所有剩余手牌进入下一局（绝不是整场认输）"
          >
            <SkipForward size={15} /> 过牌（结束本小局）
          </button>

          <div
            style={{
              minWidth: 50,
              height: 38,
              borderRadius: 6,
              background:
                playerScores.total > aiScores.total
                  ? 'rgba(34, 197, 94, 0.25)'
                  : 'rgba(20, 14, 8, 0.9)',
              border: `2px solid ${playerScores.total > aiScores.total ? '#4ade80' : '#d4a64a'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 800,
              color: '#fde68a',
            }}
          >
            {playerScores.total}
          </div>
        </div>
      </div>

      {/* 6. GUIDED BATTLE COACH PANEL */}
      {isGuided &&
        state.phase === 'player_turn' &&
        (guideSettings.showRecommendations ||
          guideSettings.showPassAdvice ||
          guideSettings.showTacticalAnalysis) && (
          <div
            className="gwent-panel"
            style={{
              padding: '9px 12px',
              borderColor: 'rgba(74, 222, 128, 0.5)',
              background: 'linear-gradient(180deg, rgba(16, 36, 26, 0.92), rgba(14, 22, 18, 0.96))',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 6,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#86efac',
                }}
              >
                <Sparkles size={15} /> 昆特学院实时教练 · 轮到你行动（可出牌 / 开领袖 / 过牌）
              </div>
              {passAdvice && (
                <span
                  style={{
                    fontSize: '0.74rem',
                    padding: '2px 8px',
                    borderRadius: 4,
                    background:
                      passAdvice.tone === 'recommend_pass'
                        ? 'rgba(234, 179, 8, 0.22)'
                        : 'rgba(255, 255, 255, 0.08)',
                    border: `1px solid ${passAdvice.tone === 'recommend_pass' ? '#facc15' : '#64748b'}`,
                    color: passAdvice.tone === 'recommend_pass' ? '#fef08a' : '#e2e8f0',
                  }}
                >
                  {passAdvice.headlineZh}
                </span>
              )}
            </div>

            {guideSettings.showTacticalAnalysis && latestCoachLog?.coachExplainZh && (
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#dbeafe',
                  background: 'rgba(30, 58, 138, 0.25)',
                  borderLeft: '3px solid #60a5fa',
                  padding: '5px 8px',
                  borderRadius: 3,
                  marginBottom: 6,
                  lineHeight: 1.5,
                }}
              >
                <strong>局势解读：</strong>
                {latestCoachLog.coachExplainZh}
              </div>
            )}

            {guideSettings.showRecommendations && recommendations.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {recommendations.map((rec, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (rec.actionType === 'pass') {
                        safeDispatch({ type: 'PASS', side: 'player' });
                      } else if (rec.actionType === 'use_leader') {
                        safeDispatch({ type: 'USE_LEADER', side: 'player' });
                      } else if (rec.instanceId) {
                        setSelectedHandInstId(rec.instanceId);
                      }
                    }}
                    style={{
                      flex: '1 1 220px',
                      textAlign: 'left',
                      background: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${rec.priority === 'high' ? '#4ade80' : 'rgba(180,140,80,0.4)'}`,
                      borderRadius: 4,
                      padding: '6px 9px',
                      color: '#f3e8d2',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#bbf7d0' }}>
                      推荐 {idx + 1}：{rec.titleZh}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#d1d5db', marginTop: 2, lineHeight: 1.45 }}>
                      {rec.reasonZh}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

      {/* 7. SELECTED CARD PREVIEW & RISK CONFIRMATION BAR */}
      {selectedCardInst && selectedPreview && state.phase === 'player_turn' && (
        <div
          className="gwent-panel-gold"
          style={{
            padding: '10px 12px',
            borderColor: selectedPreview.isRisky ? '#ef4444' : '#f5d278',
          }}
        >
          {(() => {
            const def = getCardDef(selectedCardInst.cardId);
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ color: '#fde68a', fontSize: '0.92rem' }}>{def.nameZh}</strong>
                    <span style={{ fontSize: '0.76rem', color: '#b8a384', marginLeft: 8 }}>
                      {ROW_LABELS_ZH[def.row]} · 基础战力 {def.baseStrength}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-bronze"
                      style={{ padding: '4px 9px', fontSize: '0.76rem' }}
                      onClick={() => setInspectCard({ cardId: def.id })}
                    >
                      <HelpCircle size={13} /> 详情
                    </button>
                    <button
                      type="button"
                      className="btn-bronze"
                      style={{ padding: '4px 9px', fontSize: '0.76rem' }}
                      onClick={() => setSelectedHandInstId(null)}
                    >
                      取消
                    </button>
                  </div>
                </div>

                {(!isGuided || guideSettings.showCardExplanations) && (
                  <div style={{ fontSize: '0.8rem', color: '#e5d4b7', lineHeight: 1.45 }}>
                    {def.beginnerExplainZh}
                  </div>
                )}

                {(!isGuided || guideSettings.showScorePrediction) && selectedPreview.valid && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.8rem' }}>
                    <span style={{ color: '#86efac' }}>
                      预计我方：{selectedPreview.currentPlayerScore} →{' '}
                      <strong>{selectedPreview.predictedPlayerScore}</strong>
                    </span>
                    <span style={{ color: '#fca5a5' }}>
                      预计敌方：{selectedPreview.currentAiScore} →{' '}
                      <strong>{selectedPreview.predictedAiScore}</strong>
                    </span>
                    {selectedPreview.abilitiesTriggeredZh.map((ab, i) => (
                      <span key={i} style={{ color: '#fde68a' }}>
                        • {ab}
                      </span>
                    ))}
                  </div>
                )}

                {(!isGuided || guideSettings.showRiskWarnings) && selectedPreview.warningsZh.length > 0 && (
                  <div
                    style={{
                      background: 'rgba(127, 29, 29, 0.55)',
                      border: '1px solid #ef4444',
                      borderRadius: 4,
                      padding: '6px 9px',
                      fontSize: '0.8rem',
                      color: '#fecaca',
                    }}
                  >
                    {selectedPreview.warningsZh.map((w, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  {selectedPreview.valid ? (
                    <button
                      type="button"
                      className={selectedPreview.isRisky ? 'btn-crimson' : 'btn-gold'}
                      onClick={() => handlePlaySelected()}
                    >
                      {selectedPreview.isRisky ? '我已了解风险，坚持打出' : `确认打出「${def.nameZh}」`}
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: '#fca5a5' }}>{selectedPreview.errorZh}</span>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 8. HAND TRAY */}
      <div className="gwent-panel" style={{ padding: '4px 6px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '2px 6px',
            fontSize: '0.73rem',
            color: '#b8a384',
          }}
        >
          <span>我的手牌（{state.players.player.hand.length} 张 · 点击选中/预览，长按看百科，也可拖拽到战斗排）</span>
          {state.players.player.revealedEnemyInstanceIds.length > 0 && (
            <span style={{ color: '#fde68a' }}>
              已窥视敌牌：
              {state.players.ai.hand
                .filter((c) => state.players.player.revealedEnemyInstanceIds.includes(c.instanceId))
                .map((c) => getCardDef(c.cardId).nameZh)
                .join('、') || '对方已打出'}
            </span>
          )}
        </div>
        <div className="hand-tray">
          {state.players.player.hand.length === 0 ? (
            <div style={{ padding: 14, color: '#8a775d', fontSize: '0.84rem' }}>
              手牌已空（可查看左下角领袖技能是否可用，或点击过牌结束本小局）
            </div>
          ) : (
            state.players.player.hand.map((inst) => (
              <GwentCard
                key={inst.instanceId}
                cardId={inst.cardId}
                size="sm"
                selected={selectedHandInstId === inst.instanceId}
                recommended={recommendedInstIds.has(inst.instanceId)}
                badgeText={recommendedInstIds.has(inst.instanceId) ? '推荐' : undefined}
                draggable={state.phase === 'player_turn'}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', inst.instanceId);
                }}
                onClick={() => {
                  if (state.phase === 'player_turn') {
                    setSelectedHandInstId((cur) => (cur === inst.instanceId ? null : inst.instanceId));
                  } else {
                    setInspectCard({ cardId: inst.cardId });
                  }
                }}
                onLongPress={() => setInspectCard({ cardId: inst.cardId })}
              />
            ))
          )}
        </div>
      </div>

      {/* === OVERLAY: MULLIGAN === */}
      {state.phase === 'mulligan' && (
        <div className="modal-backdrop">
          <div className="gwent-panel-gold modal-card">
            <h2 style={{ margin: '0 0 6px', color: '#fde68a', fontSize: '1.2rem' }}>
              起手换牌（剩余 {state.mulliganSwapsLeft} 次）
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: '#e5d4b7', lineHeight: 1.55 }}>
              经典昆特牌开局抽 10 张牌，最多可换 2 张不理想的牌放回牌组重抽。
              <strong>新手建议：</strong>保留间谍、英雄、诱饵和连携对子；换掉多余的重复集结牌或 1 点弱卡！
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
              {state.players.player.hand.map((inst) => (
                <div key={inst.instanceId} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <GwentCard
                    cardId={inst.cardId}
                    size="sm"
                    onClick={() =>
                      safeDispatch({
                        type: 'MULLIGAN_SWAP',
                        side: 'player',
                        instanceId: inst.instanceId,
                      })
                    }
                    onLongPress={() => setInspectCard({ cardId: inst.cardId })}
                  />
                  <span style={{ fontSize: '0.66rem', color: '#fbbf24' }}>点击换掉</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-gold"
                onClick={() => safeDispatch({ type: 'MULLIGAN_DONE', side: 'player' })}
              >
                完成换牌，开始第 1 小局
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === OVERLAY: TARGET SELECTION === */}
      {state.phase === 'selecting_target' &&
        state.pendingSelection &&
        state.pendingSelection.type !== 'choose_decoy_target' && (
          <div className="modal-backdrop">
            <div className="gwent-panel-gold modal-card">
              <h3 style={{ margin: '0 0 8px', color: '#fde68a' }}>请选择目标</h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.9rem', lineHeight: 1.55 }}>
                {state.pendingSelection.promptZh}
              </p>

              {state.pendingSelection.type === 'choose_scoiatael_first' && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-gold"
                    onClick={() =>
                      safeDispatch({
                        type: 'RESOLVE_SELECTION',
                        side: 'player',
                        chosenFirst: 'ai',
                      })
                    }
                  >
                    让对手先手（推荐 · 获取后手优势）
                  </button>
                  <button
                    type="button"
                    className="btn-bronze"
                    onClick={() =>
                      safeDispatch({
                        type: 'RESOLVE_SELECTION',
                        side: 'player',
                        chosenFirst: 'player',
                      })
                    }
                  >
                    由我方先手
                  </button>
                </div>
              )}

              {(state.pendingSelection.type === 'choose_row' ||
                state.pendingSelection.type === 'choose_horn_row') && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {state.pendingSelection.allowedRows?.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="btn-gold"
                      onClick={() =>
                        safeDispatch({
                          type: 'RESOLVE_SELECTION',
                          side: 'player',
                          chosenRow: r,
                        })
                      }
                    >
                      放置到{ROW_LABELS_ZH[r]}（当前 {playerScores[r]} 点）
                    </button>
                  ))}
                </div>
              )}

              {(state.pendingSelection.type === 'choose_medic_target' ||
                state.pendingSelection.type === 'choose_own_discard' ||
                state.pendingSelection.type === 'choose_enemy_discard' ||
                state.pendingSelection.type === 'choose_deck_weather') && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                  {(() => {
                    const pool =
                      state.pendingSelection.type === 'choose_enemy_discard'
                        ? state.players.ai.discard
                        : state.pendingSelection.type === 'choose_deck_weather'
                          ? state.players.player.deck
                          : state.players.player.discard;
                    return pool
                      .filter((c) => state.pendingSelection?.allowedTargetIds?.includes(c.instanceId))
                      .map((c) => (
                        <GwentCard
                          key={c.instanceId}
                          cardId={c.cardId}
                          size="md"
                          targetable
                          onClick={() =>
                            safeDispatch({
                              type: 'RESOLVE_SELECTION',
                              side: 'player',
                              chosenInstanceId: c.instanceId,
                            })
                          }
                        />
                      ));
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

      {/* Floating banner when picking decoy target directly on board */}
      {state.phase === 'selecting_target' && state.pendingSelection?.type === 'choose_decoy_target' && (
        <div
          className="gwent-panel-gold"
          style={{
            position: 'fixed',
            top: 'calc(64px + var(--safe-top))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 70,
            padding: '10px 16px',
            borderColor: '#4ade80',
            textAlign: 'center',
            maxWidth: '92vw',
          }}
        >
          <strong style={{ color: '#86efac' }}>诱饵目标选择中：</strong>
          {state.pendingSelection.promptZh}
        </div>
      )}

      {/* === OVERLAY: ROUND END === */}
      {state.phase === 'round_end' && !compactSandbox && (
        <div className="modal-backdrop">
          <div className="gwent-panel-gold modal-card" style={{ maxWidth: 460, textAlign: 'center' }}>
            {(() => {
              const last = state.roundSummaries[state.roundSummaries.length - 1];
              return (
                <>
                  <h2 style={{ margin: '0 0 8px', color: '#fde68a' }}>第 {last.round} 小局结束</h2>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>
                    你 {last.playerScore} : {last.aiScore} 对手
                  </div>
                  <p style={{ fontSize: '0.9rem', color: '#e5d4b7', lineHeight: 1.6 }}>{last.noteZh}</p>
                  <div style={{ fontSize: '0.82rem', color: '#b8a384', marginBottom: 16 }}>
                    剩余手牌：你 {last.playerHandRemaining} 张 vs 对手 {last.aiHandRemaining} 张（不会自动补满 10 张）
                  </div>
                  <button
                    type="button"
                    className="btn-gold"
                    onClick={() => safeDispatch({ type: 'START_NEXT_ROUND' })}
                  >
                    进入第 {state.round + 1} 小局
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* === OVERLAY: DISCARD PILE VIEWER === */}
      {showDiscardSide && (
        <div className="modal-backdrop" onClick={() => setShowDiscardSide(null)}>
          <div className="gwent-panel-gold modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, color: '#fde68a' }}>
                {showDiscardSide === 'player' ? '我方弃牌堆（墓地）' : '敌方弃牌堆（公开信息）'}
              </h3>
              <button type="button" className="btn-bronze" onClick={() => setShowDiscardSide(null)}>
                <X size={15} />
              </button>
            </div>
            {state.players[showDiscardSide].discard.length === 0 ? (
              <p style={{ color: '#b8a384', fontSize: '0.88rem' }}>弃牌堆目前为空。</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {state.players[showDiscardSide].discard.map((c) => (
                  <GwentCard
                    key={c.instanceId}
                    cardId={c.cardId}
                    size="sm"
                    onClick={() => setInspectCard({ cardId: c.cardId })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* === OVERLAY: BATTLE LOGS === */}
      {showLogs && (
        <div className="modal-backdrop" onClick={() => setShowLogs(false)}>
          <div className="gwent-panel-gold modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, color: '#fde68a' }}>对战行动日志</h3>
              <button type="button" className="btn-bronze" onClick={() => setShowLogs(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[...state.logs].reverse().map((log) => (
                <div key={log.id} className="gwent-panel" style={{ padding: '7px 10px', fontSize: '0.82rem' }}>
                  <div style={{ fontWeight: 700, color: '#fde68a' }}>
                    [R{log.round}·T{log.turn}] {log.titleZh}
                  </div>
                  <div style={{ color: '#e5d4b7', marginTop: 2 }}>{log.detailZh}</div>
                  {log.coachExplainZh && (
                    <div style={{ color: '#86efac', marginTop: 3, fontSize: '0.78rem' }}>
                      教练解析：{log.coachExplainZh}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === OVERLAY: FORFEIT CONFIRM === */}
      {showForfeitConfirm && (
        <div className="modal-backdrop" onClick={() => setShowForfeitConfirm(false)}>
          <div className="gwent-panel-gold modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px', color: '#fca5a5' }}>确认认输整场比赛？</h3>
            <p style={{ fontSize: '0.86rem', color: '#e5d4b7', lineHeight: 1.6 }}>
              注意区分：<strong>认输</strong>会立刻判你输掉整场比赛；如果你只是想放弃当前这一小局保留手牌，请点「取消」，然后使用战桌上的<strong>「过牌（Pass）」</strong>按钮！
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-bronze" onClick={() => setShowForfeitConfirm(false)}>
                取消
              </button>
              <button
                type="button"
                className="btn-crimson"
                onClick={() => {
                  setShowForfeitConfirm(false);
                  safeDispatch({ type: 'FORFEIT', side: 'player' });
                }}
              >
                确认认输整场
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === CARD DETAIL MODAL === */}
      <CardDetailModal
        cardId={inspectCard?.cardId ?? null}
        breakdown={inspectCard?.instanceId ? breakdowns[inspectCard.instanceId] : undefined}
        onClose={() => setInspectCard(null)}
      />

      {/* === MATCH END REPLAY MODAL === */}
      {showReplayModal && replayReport && (
        <ReplayReportModal
          replay={replayReport}
          onClose={() => setShowReplayModal(false)}
          onPlayAgain={onRestart}
          onGoHome={onExit}
        />
      )}
    </div>
  );
};
