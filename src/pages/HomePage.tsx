import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Crown,
  GraduationCap,
  History,
  Layers,
  Library,
  Play,
  Shield,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import { ABILITY_META } from '../data/cards';
import { FACTIONS } from '../data/factions';
import { LESSONS } from '../data/lessons';
import { TRAINING_SCENARIOS } from '../data/training/scenarios';
import type { AbilityType } from '../types/game';
import type { PersistedAppData } from '../types/storage';

export type AppRoute =
  | 'home'
  | 'academy'
  | 'battle'
  | 'battle_setup'
  | 'training'
  | 'gallery'
  | 'decks'
  | 'history'
  | 'rules';

interface HomePageProps {
  data: PersistedAppData;
  onNavigate: (route: AppRoute, options?: { lessonId?: string; quickGuided?: boolean }) => void;
  onResumeActiveMatch: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  data,
  onNavigate,
  onResumeActiveMatch,
}) => {
  const { progress, decks, matchHistory, activeMatch } = data;
  const completedLessons = progress.completedLessonIds.length;
  const totalLessons = LESSONS.length;
  const lessonPct = Math.round((completedLessons / totalLessons) * 100);
  const completedTrainings = progress.completedTrainingIds.length;

  const nextLesson =
    LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ?? LESSONS[0];
  const currentDeck =
    decks.find((d) => d.id === progress.lastDeckId) ?? decks[0];
  const isBrandNew = completedLessons === 0 && progress.matchesPlayed === 0;

  const recommendedNext = isBrandNew
    ? {
        title: '从第 1 课开始，3 分钟弄懂昆特牌核心玩法',
        desc: '不用背厚重说明书！通过图文 + 动手出牌演示，轻松掌握三局两胜与过牌精髓。',
        cta: '开始第 1 课',
        action: () => onNavigate('academy', { lessonId: LESSONS[0].id }),
      }
    : completedLessons < 6
      ? {
          title: `继续基础课程：${nextLesson.titleZh}`,
          desc: nextLesson.subtitleZh,
          cta: '继续学习',
          action: () => onNavigate('academy', { lessonId: nextLesson.id }),
        }
      : progress.matchesPlayed === 0
        ? {
            title: '来一场「新手引导对战」实战演练！',
            desc: '实时教练会一步步提示推荐出牌、解释对手的间谍与天气意图，帮你真正融会贯通。',
            cta: '进入新手引导对战',
            action: () => onNavigate('battle', { quickGuided: true }),
          }
        : completedTrainings < TRAINING_SCENARIOS.length
          ? {
              title: `挑战战术训练场（已完成 ${completedTrainings}/${TRAINING_SCENARIOS.length}）`,
              desc: '通过 18 个经典残局专项训练间谍、诱饵、灼烧与过牌决策。',
              cta: '进入战术训练',
              action: () => onNavigate('training'),
            }
          : {
              title: '你已成长为合格的昆特牌指挥官！',
              desc: '试试组建其他阵营的专属牌组，向「困难」与「大师」电脑发起挑战吧！',
              cta: '开始自由对战',
              action: () => onNavigate('battle_setup'),
            };

  return (
    <div style={{ maxWidth: 1100, width: '100%', margin: '0 auto', padding: '14px 12px 30px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Hero Tavern Banner */}
      <section
        className="gwent-panel-gold"
        style={{
          padding: '22px 18px',
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 85% 20%, rgba(212, 166, 74, 0.22), transparent 55%), linear-gradient(135deg, rgba(46, 30, 18, 0.96), rgba(20, 13, 9, 0.98))',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: '#fde68a', marginBottom: 6 }}>
              <Crown size={15} /> 《巫师3：狂猎》经典昆特牌 · 零基础自学与本地对战平台
            </div>
            <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(1.55rem, 4vw, 2.2rem)', color: '#fff7e0', letterSpacing: '0.04em' }}>
              Gwent Academy · 昆特牌学院
            </h1>
            <p style={{ margin: '0 0 16px', fontSize: '0.92rem', color: '#dccab0', lineHeight: 1.65, maxWidth: 640 }}>
              哪怕你从未真正看懂过间谍、诱饵和过牌，在这里也能从零开始：
              <strong>边操作边学规则 → 实时教练陪练引导对战 → 18 关残局战术训练 → 挑战五档本地电脑 AI</strong>。
              全功能离线可玩，零氪金，纯经典规则！
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {isBrandNew ? (
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: '12px 22px', fontSize: '1rem' }}
                  onClick={() => onNavigate('academy', { lessonId: LESSONS[0].id })}
                >
                  <GraduationCap size={19} /> 我是新手，开始学习
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: '11px 20px', fontSize: '0.96rem' }}
                  onClick={() => onNavigate('academy', { lessonId: nextLesson.id })}
                >
                  <GraduationCap size={18} /> 继续学习（{completedLessons}/{totalLessons} 课）
                </button>
              )}

              <button
                type="button"
                className="btn-emerald"
                style={{ padding: '11px 18px' }}
                onClick={() => onNavigate('battle', { quickGuided: true })}
              >
                <Sparkles size={17} /> 新手引导对战（带实时讲解）
              </button>

              <button
                type="button"
                className="btn-bronze"
                onClick={() => onNavigate('battle_setup')}
              >
                <Swords size={16} /> 自由对战
              </button>
            </div>
          </div>

          {/* Learning Progress Crest Card */}
          <div
            className="gwent-panel"
            style={{
              flex: '0 1 280px',
              padding: 14,
              width: '100%',
              background: 'rgba(16, 11, 8, 0.85)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
              <span style={{ color: '#fde68a', fontWeight: 700 }}>学院修习进度</span>
              <span style={{ color: '#86efac', fontWeight: 700 }}>{lessonPct}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: '#2b2016', overflow: 'hidden', marginBottom: 10 }}>
              <div
                style={{
                  width: `${lessonPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #b8842c, #f5d278)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.78rem', color: '#d6c3a5' }}>
              <div>课程完成：{completedLessons} / {totalLessons}</div>
              <div>训练通关：{completedTrainings} / {TRAINING_SCENARIOS.length}</div>
              <div>已掌握能力：{progress.masteredAbilities.length} 项</div>
              <div>胜场记录：{progress.matchesWon} 胜 / {progress.matchesPlayed} 局</div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Unfinished Match Resume Banner */}
      {activeMatch && activeMatch.phase !== 'match_end' && (
        <div
          className="gwent-panel"
          style={{
            padding: '12px 16px',
            borderColor: '#4ade80',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            background: 'rgba(20, 48, 32, 0.72)',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, color: '#86efac', fontSize: '0.92rem' }}>
              检测到未完成的对局（自动存档已保留）
            </div>
            <div style={{ fontSize: '0.8rem', color: '#d1fae5' }}>
              第 {activeMatch.round} 小局 · {FACTIONS[activeMatch.players.player.faction].nameZh} vs{' '}
              {FACTIONS[activeMatch.players.ai.faction].nameZh} ·{' '}
              {activeMatch.mode === 'guided' ? '新手引导模式' : '自由对战模式'}
            </div>
          </div>
          <button type="button" className="btn-emerald" onClick={onResumeActiveMatch}>
            <Play size={15} /> 继续刚才的对局
          </button>
        </div>
      )}

      {/* Recommended Next Step */}
      <div
        className="gwent-panel"
        style={{
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          borderLeft: '4px solid #f5d278',
        }}
      >
        <div>
          <div style={{ fontSize: '0.74rem', color: '#fbbf24', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Compass size={14} /> 推荐下一步
          </div>
          <div style={{ fontSize: '0.96rem', fontWeight: 700, marginTop: 2 }}>{recommendedNext.title}</div>
          <div style={{ fontSize: '0.82rem', color: '#b8a384', marginTop: 2 }}>{recommendedNext.desc}</div>
        </div>
        <button type="button" className="btn-gold" onClick={recommendedNext.action}>
          {recommendedNext.cta}
        </button>
      </div>

      {/* Main 9 Navigation Entries */}
      <section>
        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fde68a', marginBottom: 8 }}>
          学院大厅入口
        </div>
        <div className="home-grid">
          {[
            {
              title: '新手开始',
              sub: '从第 1 课零基础入门',
              icon: <GraduationCap size={20} color="#fde68a" />,
              onClick: () => onNavigate('academy', { lessonId: LESSONS[0].id }),
            },
            {
              title: '继续学习',
              sub: `下一课：第 ${nextLesson.order} 课`,
              icon: <BookOpen size={20} color="#93c5fd" />,
              onClick: () => onNavigate('academy', { lessonId: nextLesson.id }),
            },
            {
              title: '新手引导对战',
              sub: '实时推荐 + 风险提醒',
              icon: <Sparkles size={20} color="#4ade80" />,
              onClick: () => onNavigate('battle', { quickGuided: true }),
            },
            {
              title: '快速对战',
              sub: '选阵营与 5 档本地 AI',
              icon: <Swords size={20} color="#f87171" />,
              onClick: () => onNavigate('battle_setup'),
            },
            {
              title: '战术训练',
              sub: `18 关经典残局（${completedTrainings}/18）`,
              icon: <Target size={20} color="#fb923c" />,
              onClick: () => onNavigate('training'),
            },
            {
              title: '卡牌图鉴',
              sub: '经典卡池 + 五大阵营',
              icon: <Library size={20} color="#c084fc" />,
              onClick: () => onNavigate('gallery'),
            },
            {
              title: '我的牌组',
              sub: currentDeck
                ? `${FACTIONS[currentDeck.faction].nameZh} · ${currentDeck.cardIds.length} 张牌`
                : '北方领域入门牌组',
              icon: <Layers size={20} color="#facc15" />,
              onClick: () => onNavigate('decks'),
            },
            {
              title: '对战记录',
              sub: `进度与复盘（${matchHistory.length} 场）`,
              icon: <History size={20} color="#2dd4bf" />,
              onClick: () => onNavigate('history'),
            },
            {
              title: '游戏规则',
              sub: '巫师3经典规则与术语',
              icon: <Shield size={20} color="#e5d4b7" />,
              onClick: () => onNavigate('rules'),
            },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              className="gwent-panel"
              onClick={item.onClick}
              style={{
                padding: '14px 12px',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--text-ivory)',
                fontFamily: 'inherit',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                transition: 'border-color 0.15s ease, transform 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.icon}
                <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{item.title}</span>
              </div>
              <div style={{ fontSize: '0.76rem', color: '#b8a384' }}>{item.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom Dashboard Row: Mastered Abilities + Active Deck + Recent Matches */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        <div className="gwent-panel" style={{ padding: 14 }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fde68a', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Award size={15} /> 已掌握能力与已解锁阵营
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {progress.masteredAbilities.length === 0 ? (
              <span style={{ fontSize: '0.78rem', color: '#8a775d' }}>
                完成第二阶段特殊卡牌课程即可点亮能力徽章！
              </span>
            ) : (
              progress.masteredAbilities.map((ab) => {
                const meta = ABILITY_META[ab as AbilityType];
                return meta ? (
                  <span
                    key={ab}
                    style={{
                      fontSize: '0.74rem',
                      padding: '2px 7px',
                      borderRadius: 4,
                      border: `1px solid ${meta.badgeColor}`,
                      color: meta.badgeColor,
                    }}
                  >
                    {meta.nameZh}
                  </span>
                ) : null;
              })
            )}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#b8a384' }}>
            已解锁阵营（全部免费开放）：
            {progress.unlockedFactions.map((f) => FACTIONS[f].nameZh).join(' · ')}
          </div>
        </div>

        <div className="gwent-panel" style={{ padding: 14 }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fde68a', marginBottom: 8 }}>
            最近使用的牌组与对战记录
          </div>
          {currentDeck && (
            <div style={{ fontSize: '0.82rem', marginBottom: 8 }}>
              <strong style={{ color: '#e5d4b7' }}>{currentDeck.name}</strong>
              <span style={{ color: '#b8a384', marginLeft: 6 }}>
                （{FACTIONS[currentDeck.faction].nameZh} · {currentDeck.cardIds.length} 张）
              </span>
            </div>
          )}
          {matchHistory.length === 0 ? (
            <div style={{ fontSize: '0.78rem', color: '#8a775d' }}>
              还没有对战记录，推荐先试试「新手引导对战」开启第一战！
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {matchHistory.slice(0, 3).map((m) => (
                <div
                  key={m.matchId}
                  style={{
                    fontSize: '0.78rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(180,140,80,0.15)',
                    paddingBottom: 4,
                  }}
                >
                  <span>
                    {FACTIONS[m.playerFaction].nameZh} vs {FACTIONS[m.aiFaction].nameZh}
                  </span>
                  <span style={{ color: m.winner === 'player' ? '#4ade80' : m.winner === 'ai' ? '#f87171' : '#facc15', fontWeight: 700 }}>
                    {m.winner === 'player' ? '胜' : m.winner === 'ai' ? '负' : '平'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
