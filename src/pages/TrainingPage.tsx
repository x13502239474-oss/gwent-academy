import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { BattleBoard } from '../components/BattleBoard';
import { TRAINING_SCENARIOS } from '../data/training/scenarios';
import { createCustomScenarioState } from '../game/engine/engine';
import { evaluateTrainingState } from '../game/training/evaluator';
import type { GameState, GuideSettings } from '../types/game';
import type { TrainingScenario } from '../types/learning';

interface TrainingPageProps {
  completedTrainingIds: string[];
  guideSettings: GuideSettings;
  onUpdateGuideSettings: (next: GuideSettings) => void;
  onCompleteTraining: (scenarioId: string) => void;
}

function buildScenarioState(sc: TrainingScenario): GameState {
  return createCustomScenarioState({
    id: sc.id,
    mode: 'training',
    difficulty: 'normal',
    round: sc.setup.round,
    playerGems: sc.setup.playerGems,
    aiGems: sc.setup.aiGems,
    playerFaction: sc.setup.playerFaction,
    playerLeaderId: sc.setup.playerLeaderId,
    aiFaction: sc.setup.aiFaction,
    aiLeaderId: sc.setup.aiLeaderId,
    playerHand: sc.setup.playerHand,
    playerDeck: sc.setup.playerDeck,
    playerDiscard: sc.setup.playerDiscard,
    playerBoard: sc.setup.playerBoard,
    playerHorns: sc.setup.playerHorns,
    aiHand: sc.setup.aiHand,
    aiDeck: sc.setup.aiDeck,
    aiDiscard: sc.setup.aiDiscard,
    aiBoard: sc.setup.aiBoard,
    aiHorns: sc.setup.aiHorns,
    weather: sc.setup.weather,
    aiPassed: sc.setup.aiPassed,
  });
}

export const TrainingPage: React.FC<TrainingPageProps> = ({
  completedTrainingIds,
  guideSettings,
  onUpdateGuideSettings,
  onCompleteTraining,
}) => {
  const [category, setCategory] = useState<'all' | 'ability' | 'tactics' | 'round_control'>('all');
  const [activeId, setActiveId] = useState<string>(TRAINING_SCENARIOS[0].id);
  const scenario = TRAINING_SCENARIOS.find((s) => s.id === activeId) ?? TRAINING_SCENARIOS[0];
  const scenarioIndex = TRAINING_SCENARIOS.findIndex((s) => s.id === scenario.id);

  const [initialState, setInitialState] = useState<GameState>(() => buildScenarioState(scenario));
  const [state, setState] = useState<GameState>(() => buildScenarioState(scenario));
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    const fresh = buildScenarioState(scenario);
    setInitialState(fresh);
    setState(fresh);
    setShowHint(false);
    setShowSolution(false);
  }, [scenario.id]);

  const evalResult = evaluateTrainingState(scenario, initialState, state);

  useEffect(() => {
    if (evalResult.status === 'passed') {
      onCompleteTraining(scenario.id);
    }
  }, [evalResult.status, scenario.id]);

  const reset = () => {
    const fresh = buildScenarioState(scenario);
    setInitialState(fresh);
    setState(fresh);
  };

  const filtered =
    category === 'all'
      ? TRAINING_SCENARIOS
      : TRAINING_SCENARIOS.filter((s) => s.category === category);

  return (
    <div style={{ maxWidth: 1120, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gwent-panel-gold" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, color: '#fde68a', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={20} /> 战术训练场 · 18 关经典残局演练
          </h2>
          <div style={{ fontSize: '0.82rem', color: '#cbb799', marginTop: 3 }}>
            已完成：{completedTrainingIds.length} / {TRAINING_SCENARIOS.length} 关 · 亲手破解每一种核心机制与局势难题
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['all', '全部 18 关'],
              ['ability', '卡牌能力'],
              ['tactics', '配合与反制'],
              ['round_control', '轮次与过牌'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={category === id ? 'btn-gold' : 'btn-bronze'}
              style={{ fontSize: '0.78rem', padding: '5px 10px' }}
              onClick={() => setCategory(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Selector Strip */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {filtered.map((s) => {
          const done = completedTrainingIds.includes(s.id);
          const isCur = s.id === scenario.id;
          return (
            <button
              key={s.id}
              type="button"
              className={isCur ? 'btn-gold' : 'btn-bronze'}
              style={{
                whiteSpace: 'nowrap',
                fontSize: '0.78rem',
                padding: '6px 10px',
                borderColor: done && !isCur ? '#4ade80' : undefined,
              }}
              onClick={() => setActiveId(s.id)}
            >
              {done && <CheckCircle2 size={13} color={isCur ? '#fff' : '#4ade80'} />}
              {s.titleZh}
            </button>
          );
        })}
      </div>

      {/* Objective & Status Panel */}
      <div className="gwent-panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span
              style={{
                fontSize: '0.72rem',
                padding: '2px 6px',
                borderRadius: 3,
                background: 'rgba(212,166,74,0.2)',
                color: '#fde68a',
                marginRight: 8,
              }}
            >
              {scenario.difficulty}
            </span>
            <strong style={{ fontSize: '1.05rem', color: '#fff7e0' }}>{scenario.titleZh}</strong>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn-bronze" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => setShowHint((v) => !v)}>
              <HelpCircle size={14} /> {showHint ? '隐藏提示' : '查看提示'}
            </button>
            <button type="button" className="btn-bronze" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => setShowSolution((v) => !v)}>
              <Eye size={14} /> {showSolution ? '隐藏解析' : '查看答案'}
            </button>
            <button type="button" className="btn-bronze" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={reset}>
              <RotateCcw size={14} /> 重新开始
            </button>
          </div>
        </div>

        <div style={{ fontSize: '0.9rem', color: '#f3e8d2', lineHeight: 1.55 }}>
          <strong style={{ color: '#fde68a' }}>任务目标：</strong>
          {scenario.objectiveZh}
        </div>

        {showHint && (
          <div className="gwent-panel" style={{ padding: 9, borderColor: '#facc15', fontSize: '0.84rem', color: '#fef08a' }}>
            <strong>战术提示：</strong>
            {scenario.hintZh}
          </div>
        )}

        {showSolution && (
          <div className="gwent-panel" style={{ padding: 9, borderColor: '#60a5fa', fontSize: '0.84rem', color: '#dbeafe' }}>
            <strong>标准解法与原理：</strong>
            {scenario.hintZh} — {scenario.solutionExplainZh}
          </div>
        )}

        {/* Evaluation Banner */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 4,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            background:
              evalResult.status === 'passed'
                ? 'rgba(22, 101, 52, 0.45)'
                : evalResult.status === 'failed'
                  ? 'rgba(127, 29, 29, 0.48)'
                  : 'rgba(255, 255, 255, 0.05)',
            border: `1px solid ${
              evalResult.status === 'passed'
                ? '#4ade80'
                : evalResult.status === 'failed'
                  ? '#ef4444'
                  : 'rgba(180,140,80,0.4)'
            }`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
            {evalResult.status === 'passed' && <CheckCircle2 size={20} color="#4ade80" />}
            {evalResult.status === 'failed' && <XCircle size={20} color="#f87171" />}
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{evalResult.headlineZh}</div>
              <div style={{ fontSize: '0.82rem', color: '#e5d4b7', marginTop: 2 }}>{evalResult.explanationZh}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {evalResult.status === 'failed' && (
              <button type="button" className="btn-gold" onClick={reset}>
                <RotateCcw size={14} /> 再试一次
              </button>
            )}
            {evalResult.status === 'passed' && scenarioIndex < TRAINING_SCENARIOS.length - 1 && (
              <button
                type="button"
                className="btn-emerald"
                onClick={() => setActiveId(TRAINING_SCENARIOS[scenarioIndex + 1].id)}
              >
                下一关 <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live BattleBoard for the Training Scenario */}
      <BattleBoard
        state={state}
        deckName={scenario.titleZh}
        guideSettings={guideSettings}
        onUpdateGuideSettings={onUpdateGuideSettings}
        onStateChange={setState}
        compactSandbox
        disableAiAutoTurn
      />
    </div>
  );
};
