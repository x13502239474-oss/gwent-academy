import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BattleBoard } from '../components/BattleBoard';
import { CardDetailModal } from '../components/CardDetailModal';
import { GwentCard } from '../components/GwentCard';
import { LESSONS } from '../data/lessons';
import { createCustomScenarioState } from '../game/engine/engine';
import { computePlayerScore } from '../game/scoring/calculator';
import type { AbilityType, GameState, GuideSettings } from '../types/game';
import type { LessonDefinition, LessonStage } from '../types/learning';

interface AcademyPageProps {
  initialLessonId?: string | null;
  completedLessonIds: string[];
  guideSettings: GuideSettings;
  onUpdateGuideSettings: (next: GuideSettings) => void;
  onCompleteLesson: (lessonId: string, unlocksAbility?: AbilityType) => void;
  onSelectLessonTrack: (lessonId: string) => void;
}

function buildLessonSandboxState(lesson: LessonDefinition): GameState {
  const s = lesson.interactiveDemo.setup;
  return createCustomScenarioState({
    id: `demo_${lesson.id}`,
    mode: 'training',
    difficulty: 'tutorial',
    round: s.round ?? 1,
    playerGems: s.playerGems ?? 2,
    aiGems: s.aiGems ?? 2,
    playerFaction: s.playerFaction ?? 'northern_realms',
    playerLeaderId: s.playerLeaderId ?? 'leader_foltest_siege_master',
    aiFaction: 'monsters',
    aiLeaderId: 'leader_eredin_bringer',
    playerHand: s.playerHand,
    playerDeck: s.playerDeck ?? [],
    playerDiscard: s.playerDiscard ?? [],
    playerBoard: s.playerBoard ?? {},
    aiHand: s.aiHand ?? [],
    aiBoard: s.aiBoard ?? {},
    weather: s.weather ?? [],
    aiPassed: s.aiPassed ?? false,
  });
}

function checkDemoCompleted(
  lesson: LessonDefinition,
  initial: GameState,
  current: GameState
): boolean {
  if (current.phase === 'selecting_target') return false;
  const goal = lesson.interactiveDemo.goalCheck;
  const cardsPlayed = current.currentRoundCardsPlayed.player;
  const pScore = computePlayerScore(current.players.player, current.weather).total;
  const aiScore = computePlayerScore(current.players.ai, current.weather).total;

  switch (goal) {
    case 'play_any_card':
    case 'play_hero':
    case 'play_tight_bond':
    case 'play_morale':
      return cardsPlayed >= 1;
    case 'pass_round':
      return current.players.player.passed && cardsPlayed === 0;
    case 'play_spy':
      return current.players.player.hand.length > initial.players.player.hand.length;
    case 'play_medic':
      return cardsPlayed >= 1 && current.players.player.discard.length < initial.players.player.discard.length;
    case 'play_decoy':
      return current.players.player.hand.some((c) => c.cardId !== 'sp_decoy') && cardsPlayed >= 1;
    case 'play_horn':
      return cardsPlayed >= 1 && pScore > aiScore;
    case 'play_scorch':
      return cardsPlayed >= 1 && aiScore === 0;
    case 'play_weather':
      return current.weather.length > initial.weather.length;
    case 'play_clear_weather':
      return current.weather.length === 0 && cardsPlayed >= 1;
    case 'play_muster':
      return current.players.player.board.melee.units.length >= 3;
    case 'play_agile':
      return current.players.player.board.ranged.units.length >= 1;
    case 'use_leader':
      return current.players.player.leaderUsed;
    default:
      return cardsPlayed >= 1;
  }
}

const STAGE_TABS: { id: LessonStage; label: string }[] = [
  { id: 'stage1_basics', label: '第一阶段 · 认识昆特牌' },
  { id: 'stage2_abilities', label: '第二阶段 · 特殊卡牌' },
  { id: 'stage3_strategy', label: '第三阶段 · 进阶策略' },
];

export const AcademyPage: React.FC<AcademyPageProps> = ({
  initialLessonId,
  completedLessonIds,
  guideSettings,
  onUpdateGuideSettings,
  onCompleteLesson,
  onSelectLessonTrack,
}) => {
  const initialLesson =
    LESSONS.find((l) => l.id === initialLessonId) ??
    LESSONS.find((l) => !completedLessonIds.includes(l.id)) ??
    LESSONS[0];

  const [selectedStage, setSelectedStage] = useState<LessonStage>(initialLesson.stage);
  const [activeLessonId, setActiveLessonId] = useState<string>(initialLesson.id);
  const [inspectCardId, setInspectCardId] = useState<string | null>(null);

  const lesson = LESSONS.find((l) => l.id === activeLessonId) ?? LESSONS[0];
  const lessonIndex = LESSONS.findIndex((l) => l.id === lesson.id);

  const [initialSandbox, setInitialSandbox] = useState<GameState>(() =>
    buildLessonSandboxState(lesson)
  );
  const [sandboxState, setSandboxState] = useState<GameState>(() =>
    buildLessonSandboxState(lesson)
  );
  const [demoDone, setDemoDone] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  useEffect(() => {
    const fresh = buildLessonSandboxState(lesson);
    setInitialSandbox(fresh);
    setSandboxState(fresh);
    setDemoDone(false);
    setQuizAnswer(null);
    setSelectedStage(lesson.stage);
    onSelectLessonTrack(lesson.id);
  }, [lesson.id]);

  const handleSandboxUpdate = (next: GameState) => {
    setSandboxState(next);
    if (checkDemoCompleted(lesson, initialSandbox, next)) {
      setDemoDone(true);
    }
  };

  const resetSandbox = () => {
    const fresh = buildLessonSandboxState(lesson);
    setInitialSandbox(fresh);
    setSandboxState(fresh);
    setDemoDone(false);
  };

  const isCompleted = completedLessonIds.includes(lesson.id);
  const stageLessons = LESSONS.filter((l) => l.stage === selectedStage);
  const quizItem = lesson.quiz[0];
  const quizCorrect = quizItem ? quizAnswer === quizItem.correctIndex : true;

  const markComplete = () => {
    onCompleteLesson(lesson.id, lesson.unlocksAbility);
  };

  const renderDiagram = (type?: string) => {
    if (!type) return null;
    if (type === 'round_gems') {
      return (
        <div className="gwent-panel" style={{ padding: 12, marginTop: 8, textAlign: 'center' }}>
          <div style={{ fontSize: '0.78rem', color: '#fde68a', marginBottom: 6 }}>图示：三局两胜与生命宝石</div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: '0.82rem' }}>
            <div>第 1 局（输 1 局扣 1 颗）<span style={{ marginLeft: 6 }} className="gem-dot alive" /> <span className="gem-dot lost" /></div>
            <span>→</span>
            <div>第 2 局（翻盘拿下）<span style={{ marginLeft: 6, color: '#4ade80' }}>1 : 1</span></div>
            <span>→</span>
            <div>第 3 局决胜（先灭对手第 2 颗即胜！）</div>
          </div>
        </div>
      );
    }
    if (type === 'strength_formula') {
      return (
        <div className="gwent-panel" style={{ padding: 12, marginTop: 8 }}>
          <div style={{ fontSize: '0.78rem', color: '#fde68a', marginBottom: 6 }}>图示：经典版战力叠加结算顺序（非英雄单位）</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: '0.8rem' }}>
            <span className="btn-bronze" style={{ cursor: 'default' }}>① 基础战力</span>
            <span>→</span>
            <span className="btn-bronze" style={{ cursor: 'default', borderColor: '#60a5fa' }}>② 天气（降至1）</span>
            <span>→</span>
            <span className="btn-bronze" style={{ cursor: 'default', borderColor: '#eab308' }}>③ 紧密连携（×N）</span>
            <span>→</span>
            <span className="btn-bronze" style={{ cursor: 'default', borderColor: '#a3e635' }}>④ 士气鼓舞（+1）</span>
            <span>→</span>
            <span className="btn-bronze" style={{ cursor: 'default', borderColor: '#facc15' }}>⑤ 号角翻倍（×2）</span>
          </div>
        </div>
      );
    }
    if (type === 'weather_rows') {
      return (
        <div className="gwent-panel" style={{ padding: 10, marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center', fontSize: '0.78rem' }}>
          <div style={{ padding: 8, borderRadius: 4, border: '1px solid #60a5fa', color: '#bfdbfe' }}>刺骨严寒 → 双方近战排</div>
          <div style={{ padding: 8, borderRadius: 4, border: '1px solid #94a3b8', color: '#e2e8f0' }}>蔽日浓雾 → 双方远程排</div>
          <div style={{ padding: 8, borderRadius: 4, border: '1px solid #818cf8', color: '#c7d2fe' }}>倾盆大雨 → 双方攻城排</div>
        </div>
      );
    }
    if (type === 'board') {
      return (
        <div className="gwent-panel" style={{ padding: 10, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', textAlign: 'center' }}>
          <div style={{ padding: 4, background: 'rgba(185,28,28,0.2)', borderRadius: 3 }}>敌方攻城排 → 敌方远程排 → 敌方近战排</div>
          <div style={{ padding: 4, background: 'rgba(212,166,74,0.2)', borderRadius: 3, color: '#fde68a' }}>━━ 中央天气区 & 轮次比分分界线 ━━</div>
          <div style={{ padding: 4, background: 'rgba(34,197,94,0.18)', borderRadius: 3 }}>我方近战排 → 我方远程排 → 我方攻城排 → 我的手牌区</div>
        </div>
      );
    }
    if (type === 'card_advantage') {
      return (
        <div className="gwent-panel" style={{ padding: 10, marginTop: 8, fontSize: '0.8rem', color: '#d1fae5' }}>
          核心公式：<strong>整场只发 1 次 10 张牌</strong> → 第 1 局花 3 张过牌留 7 张 vs 对手花 6 张留 4 张 → 你在后两局多出 3 次完整出手权！
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ maxWidth: 1120, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Stage Switcher */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {STAGE_TABS.map((tab) => {
          const count = LESSONS.filter((l) => l.stage === tab.id).length;
          const done = LESSONS.filter(
            (l) => l.stage === tab.id && completedLessonIds.includes(l.id)
          ).length;
          const active = selectedStage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={active ? 'btn-gold' : 'btn-bronze'}
              onClick={() => {
                setSelectedStage(tab.id);
                const firstInStage = LESSONS.find((l) => l.stage === tab.id);
                if (firstInStage) setActiveLessonId(firstInStage.id);
              }}
            >
              {tab.label} ({done}/{count})
            </button>
          );
        })}
      </div>

      {/* Horizontal Lesson Pill Selector */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {stageLessons.map((item) => {
          const done = completedLessonIds.includes(item.id);
          const isCur = item.id === lesson.id;
          return (
            <button
              key={item.id}
              type="button"
              className={isCur ? 'btn-gold' : 'btn-bronze'}
              style={{
                whiteSpace: 'nowrap',
                fontSize: '0.78rem',
                padding: '6px 10px',
                borderColor: done && !isCur ? '#4ade80' : undefined,
              }}
              onClick={() => setActiveLessonId(item.id)}
            >
              {done && <CheckCircle2 size={13} color={isCur ? '#fff' : '#4ade80'} />}
              第 {item.order} 课 · {item.titleZh.replace(/^第 \d+ 课：/, '').slice(0, 10)}
            </button>
          );
        })}
      </div>

      {/* Lesson Body */}
      <article className="gwent-panel-gold" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: '0.76rem', color: '#fbbf24' }}>
              {lesson.stageTitleZh} · 约 {lesson.estimatedMinutes} 分钟
            </div>
            <h2 style={{ margin: '4px 0', color: '#fff7e0', fontSize: '1.3rem' }}>{lesson.titleZh}</h2>
            <div style={{ fontSize: '0.88rem', color: '#cbb799' }}>{lesson.subtitleZh}</div>
          </div>
          {isCompleted && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 4,
                background: 'rgba(22, 101, 52, 0.5)',
                border: '1px solid #4ade80',
                color: '#bbf7d0',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={15} /> 已掌握本课
            </span>
          )}
        </div>

        {/* Glossary Terms */}
        {lesson.glossaryTerms.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {lesson.glossaryTerms.map((g) => (
              <div
                key={g.term}
                className="gwent-panel"
                style={{ flex: '1 1 220px', padding: '8px 10px', fontSize: '0.82rem' }}
              >
                <strong style={{ color: '#fde68a' }}>{g.term}：</strong>
                <span style={{ color: '#e5d4b7' }}>{g.explain}</span>
              </div>
            ))}
          </div>
        )}

        {/* Teaching Sections */}
        {lesson.sections.map((sec, i) => (
          <div key={i} className="gwent-panel" style={{ padding: 14 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.02rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={16} /> {sec.headingZh}
            </h3>
            <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.7, color: '#f3e8d2', whiteSpace: 'pre-line' }}>
              {sec.bodyZh}
            </p>
            {sec.bulletPointsZh && (
              <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: '0.86rem', lineHeight: 1.7, color: '#e5d4b7' }}>
                {sec.bulletPointsZh.map((bp, j) => (
                  <li key={j}>{bp}</li>
                ))}
              </ul>
            )}
            {renderDiagram(sec.diagramType)}
          </div>
        ))}

        {/* Strategy Case Comparison (Stage 3) */}
        {lesson.strategyCase && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            <div className="gwent-panel" style={{ padding: 12, borderColor: '#facc15' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fef08a', marginBottom: 4 }}>战术原理</div>
              <div style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{lesson.strategyCase.principleZh}</div>
            </div>
            <div className="gwent-panel" style={{ padding: 12, borderColor: '#4ade80' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#86efac', marginBottom: 4 }}>正确案例</div>
              <div style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{lesson.strategyCase.goodCaseZh}</div>
            </div>
            <div className="gwent-panel" style={{ padding: 12, borderColor: '#f87171' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fca5a5', marginBottom: 4 }}>新手常见误区</div>
              <div style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{lesson.strategyCase.badCaseZh}</div>
            </div>
          </div>
        )}

        {/* Showcase Cards */}
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fde68a', marginBottom: 8 }}>
            本课核心示例卡牌（点击任意卡牌查看完整新手百科）
          </div>
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
            {lesson.showcaseCardIds.map((cid) => (
              <GwentCard key={cid} cardId={cid} size="md" onClick={() => setInspectCardId(cid)} />
            ))}
          </div>
        </div>

        {/* LIVE INTERACTIVE SANDBOX */}
        <div className="gwent-panel" style={{ padding: 12, borderColor: demoDone ? '#4ade80' : '#f5d278' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} /> 动手实操演练（真实规则引擎）
            </div>
            <button type="button" className="btn-bronze" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={resetSandbox}>
              <RotateCcw size={13} /> 重置演示战局
            </button>
          </div>
          <div
            style={{
              padding: '8px 10px',
              borderRadius: 4,
              background: demoDone ? 'rgba(22, 101, 52, 0.4)' : 'rgba(212, 166, 74, 0.14)',
              border: `1px solid ${demoDone ? '#4ade80' : '#d4a64a'}`,
              fontSize: '0.86rem',
              marginBottom: 10,
              lineHeight: 1.55,
            }}
          >
            {demoDone ? (
              <span style={{ color: '#bbf7d0' }}>
                <strong>实操达成！</strong>
                {lesson.interactiveDemo.successExplainZh}
              </span>
            ) : (
              <span>
                <strong>操作任务：</strong>
                {lesson.interactiveDemo.instructionZh}
              </span>
            )}
          </div>

          <BattleBoard
            state={sandboxState}
            deckName="教学演示牌组"
            guideSettings={guideSettings}
            onUpdateGuideSettings={onUpdateGuideSettings}
            onStateChange={handleSandboxUpdate}
            compactSandbox
            disableAiAutoTurn
          />
        </div>

        {/* Mini Quiz */}
        {quizItem && (
          <div className="gwent-panel" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.92rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lightbulb size={16} /> 随堂小测验
            </div>
            <div style={{ fontSize: '0.9rem', marginBottom: 10 }}>{quizItem.questionZh}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {quizItem.optionsZh.map((opt, idx) => {
                const picked = quizAnswer === idx;
                const isRight = idx === quizItem.correctIndex;
                let borderColor = 'var(--border-bronze)';
                if (quizAnswer !== null) {
                  if (isRight) borderColor = '#4ade80';
                  else if (picked) borderColor = '#ef4444';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className="btn-bronze"
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      borderColor,
                      background: picked ? 'rgba(212,166,74,0.16)' : undefined,
                    }}
                    onClick={() => setQuizAnswer(idx)}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>
            {quizAnswer !== null && (
              <div
                style={{
                  marginTop: 10,
                  padding: '8px 10px',
                  borderRadius: 4,
                  background: quizCorrect ? 'rgba(22,101,52,0.35)' : 'rgba(127,29,29,0.4)',
                  color: quizCorrect ? '#bbf7d0' : '#fecaca',
                  fontSize: '0.84rem',
                  lineHeight: 1.55,
                }}
              >
                <strong>{quizCorrect ? '回答正确！' : '再想一想：'}</strong>
                {quizItem.explanationZh}
              </div>
            )}
          </div>
        )}

        {/* Footer Lesson Navigation & Completion */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
          <button
            type="button"
            className="btn-bronze"
            disabled={lessonIndex <= 0}
            onClick={() => {
              if (lessonIndex > 0) setActiveLessonId(LESSONS[lessonIndex - 1].id);
            }}
          >
            <ArrowLeft size={15} /> 上一课
          </button>

          <button
            type="button"
            className={isCompleted ? 'btn-emerald' : 'btn-gold'}
            onClick={markComplete}
          >
            <CheckCircle2 size={16} />
            {isCompleted ? '已完成本课（已保存）' : demoDone && quizCorrect ? '标记完成本课' : '学完了，标记本课完成'}
          </button>

          <button
            type="button"
            className="btn-bronze"
            disabled={lessonIndex >= LESSONS.length - 1}
            onClick={() => {
              if (!isCompleted && (demoDone || quizCorrect)) markComplete();
              if (lessonIndex < LESSONS.length - 1) {
                setActiveLessonId(LESSONS[lessonIndex + 1].id);
              }
            }}
          >
            下一课 <ArrowRight size={15} />
          </button>
        </div>
      </article>

      <CardDetailModal cardId={inspectCardId} onClose={() => setInspectCardId(null)} />
    </div>
  );
};
