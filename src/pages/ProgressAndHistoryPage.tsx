import React, { useState } from 'react';
import { Award, CheckCircle2, History, Trophy } from 'lucide-react';
import { ReplayReportModal } from '../components/ReplayReportModal';
import { FACTIONS, FACTION_LIST } from '../data/factions';
import { LESSONS } from '../data/lessons';
import { TRAINING_SCENARIOS } from '../data/training/scenarios';
import type { AIDifficulty, MatchReplayAnalysis } from '../types/game';
import type { PersistedAppData } from '../types/storage';

interface ProgressAndHistoryPageProps {
  data: PersistedAppData;
}

const DIFF_LABELS: Record<AIDifficulty, string> = {
  tutorial: '教学电脑',
  easy: '简单',
  normal: '普通',
  hard: '困难',
  master: '大师',
};

export const ProgressAndHistoryPage: React.FC<ProgressAndHistoryPageProps> = ({ data }) => {
  const { progress, matchHistory } = data;
  const [selectedReplay, setSelectedReplay] = useState<MatchReplayAnalysis | null>(null);

  const winRate =
    progress.matchesPlayed > 0
      ? Math.round((progress.matchesWon / progress.matchesPlayed) * 100)
      : 0;

  const achievements = [
    {
      title: '初入酒馆',
      desc: '完成第 1 课昆特牌入门',
      unlocked: progress.completedLessonIds.includes('lesson_01_what_is_gwent'),
    },
    {
      title: '基础毕业',
      desc: '完成第一阶段全部 6 节基础课',
      unlocked: LESSONS.filter((l) => l.stage === 'stage1_basics').every((l) =>
        progress.completedLessonIds.includes(l.id)
      ),
    },
    {
      title: '能力通晓者',
      desc: '掌握 5 种以上特殊卡牌能力',
      unlocked: progress.masteredAbilities.length >= 5,
    },
    {
      title: '残局破译者',
      desc: '通关 6 个以上战术训练关卡',
      unlocked: progress.completedTrainingIds.length >= 6,
    },
    {
      title: '首战告捷',
      desc: '在任意难度赢得 1 场完整对战',
      unlocked: progress.matchesWon >= 1,
    },
    {
      title: '昆特大师',
      desc: '在困难或大师难度赢得胜利',
      unlocked:
        progress.difficultyRecord.hard.wins > 0 || progress.difficultyRecord.master.wins > 0,
    },
  ];

  return (
    <div style={{ maxWidth: 1080, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="gwent-panel-gold" style={{ padding: 16 }}>
        <h2 style={{ margin: '0 0 6px', color: '#fde68a', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={20} /> 学习进度、成就与对战复盘记录
        </h2>
        <div style={{ fontSize: '0.82rem', color: '#cbb799' }}>
          所有学习记录与战绩均保存在本地浏览器（LocalStorage + IndexedDB），完全离线安全保存。
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        {[
          { label: '完成课程', val: `${progress.completedLessonIds.length} / ${LESSONS.length}` },
          { label: '通关训练', val: `${progress.completedTrainingIds.length} / ${TRAINING_SCENARIOS.length}` },
          { label: '总对战场次', val: `${progress.matchesPlayed} 场` },
          { label: '总胜率', val: `${winRate}% (${progress.matchesWon}胜)` },
          { label: '拥有牌组', val: `${data.decks.length - 1} 套` },
        ].map((item) => (
          <div key={item.label} className="gwent-panel" style={{ padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: '0.78rem', color: '#b8a384' }}>{item.label}</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fde68a', marginTop: 4 }}>{item.val}</div>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <div style={{ fontWeight: 700, color: '#fde68a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Award size={16} /> 学院成就徽章
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
          {achievements.map((a) => (
            <div
              key={a.title}
              className="gwent-panel"
              style={{
                padding: 10,
                borderColor: a.unlocked ? '#4ade80' : 'rgba(124,92,52,0.35)',
                opacity: a.unlocked ? 1 : 0.55,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem', color: a.unlocked ? '#86efac' : '#b8a384' }}>
                <CheckCircle2 size={15} /> {a.title}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#cbb799', marginTop: 3 }}>{a.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Faction Usage & AI Difficulty Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        <div className="gwent-panel" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, color: '#fde68a', marginBottom: 8 }}>各阵营出战次数</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
            {FACTION_LIST.map((f) => (
              <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: f.accentColor }}>{f.nameZh}</span>
                <strong>{progress.factionUsage[f.id] ?? 0} 场</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="gwent-panel" style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, color: '#fde68a', marginBottom: 8 }}>各难度电脑战绩</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
            {(Object.keys(DIFF_LABELS) as AIDifficulty[]).map((d) => {
              const r = progress.difficultyRecord[d];
              return (
                <div key={d} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{DIFF_LABELS[d]}</span>
                  <span>
                    <strong style={{ color: '#4ade80' }}>{r.wins} 胜</strong> /{' '}
                    <span style={{ color: '#f87171' }}>{r.losses} 负</span> / {r.draws} 平
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Match History with Replay Click */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <div style={{ fontWeight: 700, color: '#fde68a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <History size={16} /> 最近对战记录（点击任意一场查看完整复盘报告）
        </div>
        {matchHistory.length === 0 ? (
          <div style={{ fontSize: '0.86rem', color: '#8a775d' }}>暂无完整对战记录，完成一局人机对战后将自动生成复盘报告！</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {matchHistory.map((m) => (
              <button
                key={m.matchId}
                type="button"
                className="gwent-panel"
                onClick={() => setSelectedReplay(m)}
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  cursor: 'pointer',
                  color: 'var(--text-ivory)',
                  fontFamily: 'inherit',
                  textAlign: 'left',
                }}
              >
                <div>
                  <strong style={{ color: '#fde68a' }}>
                    {FACTIONS[m.playerFaction].nameZh} vs {FACTIONS[m.aiFaction].nameZh}
                  </strong>
                  <div style={{ fontSize: '0.76rem', color: '#b8a384', marginTop: 2 }}>
                    {new Date(m.playedAt).toLocaleString()} · {DIFF_LABELS[m.difficulty]} ·{' '}
                    {m.mode === 'guided' ? '新手引导' : '自由对战'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.8rem', color: '#d6c3a5' }}>
                    {m.rounds.map((r) => `${r.playerScore}:${r.aiScore}`).join(' / ')}
                  </span>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: 4,
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      background:
                        m.winner === 'player'
                          ? 'rgba(22,101,52,0.5)'
                          : m.winner === 'ai'
                            ? 'rgba(127,29,29,0.5)'
                            : 'rgba(113,63,18,0.5)',
                      color:
                        m.winner === 'player' ? '#86efac' : m.winner === 'ai' ? '#fca5a5' : '#fef08a',
                    }}
                  >
                    {m.winner === 'player' ? '胜利' : m.winner === 'ai' ? '惜败' : '平局'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedReplay && (
        <ReplayReportModal replay={selectedReplay} onClose={() => setSelectedReplay(null)} />
      )}
    </div>
  );
};
