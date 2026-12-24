import React from 'react';
import { Award, CheckCircle2, AlertTriangle, Lightbulb, RotateCcw, Home, X } from 'lucide-react';
import { FACTIONS } from '../data/factions';
import type { MatchReplayAnalysis } from '../types/game';

interface ReplayReportModalProps {
  replay: MatchReplayAnalysis;
  onClose: () => void;
  onPlayAgain?: () => void;
  onGoHome?: () => void;
}

const DIFF_LABELS: Record<string, string> = {
  tutorial: '难度一 · 教学电脑',
  easy: '难度二 · 简单',
  normal: '难度三 · 普通',
  hard: '难度四 · 困难',
  master: '难度五 · 大师',
};

export const ReplayReportModal: React.FC<ReplayReportModalProps> = ({
  replay,
  onClose,
  onPlayAgain,
  onGoHome,
}) => {
  const winColor =
    replay.winner === 'player' ? '#4ade80' : replay.winner === 'ai' ? '#f87171' : '#facc15';
  const winTitle =
    replay.winner === 'player'
      ? '胜利！荣耀属于你'
      : replay.winner === 'ai'
        ? '本场惜败 · 复盘成长'
        : '势均力敌 · 握手言和';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="gwent-panel-gold modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={26} color={winColor} />
            <div>
              <h2 style={{ margin: 0, color: winColor, fontSize: '1.3rem' }}>{winTitle}</h2>
              <div style={{ fontSize: '0.8rem', color: '#b8a384' }}>
                {FACTIONS[replay.playerFaction].nameZh} vs {FACTIONS[replay.aiFaction].nameZh} ·{' '}
                {DIFF_LABELS[replay.difficulty] ?? replay.difficulty}
              </div>
            </div>
          </div>
          <button type="button" className="btn-bronze" onClick={onClose} aria-label="关闭复盘">
            <X size={16} />
          </button>
        </div>

        <div className="gwent-panel" style={{ padding: 12, marginBottom: 12, fontSize: '0.9rem', lineHeight: 1.6 }}>
          {replay.overallSummaryZh}
        </div>

        {/* Round-by-Round Table */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fde68a', marginBottom: 6 }}>
            各小局战况与资源消耗
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {replay.rounds.map((r) => (
              <div
                key={r.round}
                className="gwent-panel"
                style={{
                  padding: '8px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: '0.84rem',
                }}
              >
                <strong style={{ color: '#fde68a' }}>第 {r.round} 小局</strong>
                <span>
                  比分：<strong>{r.playerScore}</strong> : <strong>{r.aiScore}</strong>（
                  <span
                    style={{
                      color:
                        r.winner === 'player' ? '#4ade80' : r.winner === 'ai' ? '#f87171' : '#facc15',
                    }}
                  >
                    {r.winner === 'player' ? '我方胜' : r.winner === 'ai' ? '对手胜' : '平局'}
                  </span>
                  ）
                </span>
                <span style={{ color: '#b8a384' }}>
                  出牌数：{r.playerCardsPlayed} vs {r.aiCardsPlayed} · 剩余手牌：{r.playerHandRemaining} vs{' '}
                  {r.aiHandRemaining}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Moments */}
        {replay.keyMomentsZh.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div
              style={{
                fontSize: '0.86rem',
                fontWeight: 700,
                color: '#93c5fd',
                marginBottom: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CheckCircle2 size={15} /> 关键战局记录
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', lineHeight: 1.65, color: '#e5d4b7' }}>
              {replay.keyMomentsZh.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Potential Mistakes */}
        {replay.mistakesZh.length > 0 && (
          <div
            className="gwent-panel"
            style={{ padding: 10, marginBottom: 12, borderColor: 'rgba(239, 68, 68, 0.55)' }}
          >
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#fca5a5',
                marginBottom: 4,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <AlertTriangle size={15} /> 值得复盘的失误点
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.83rem', lineHeight: 1.6, color: '#fecaca' }}>
              {replay.mistakesZh.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements */}
        <div
          className="gwent-panel"
          style={{ padding: 10, marginBottom: 16, borderColor: 'rgba(52, 211, 153, 0.5)' }}
        >
          <div
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: '#6ee7b7',
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Lightbulb size={15} /> 下局进阶建议
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.83rem', lineHeight: 1.6, color: '#d1fae5' }}>
            {replay.improvementsZh.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {onGoHome && (
            <button type="button" className="btn-bronze" onClick={onGoHome}>
              <Home size={15} /> 返回大厅
            </button>
          )}
          {onPlayAgain && (
            <button type="button" className="btn-gold" onClick={onPlayAgain}>
              <RotateCcw size={15} /> 再来一局
            </button>
          )}
          {!onPlayAgain && (
            <button type="button" className="btn-gold" onClick={onClose}>
              关闭复盘
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
