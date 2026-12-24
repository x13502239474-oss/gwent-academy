import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Crown,
  Download,
  GraduationCap,
  History,
  Home,
  Layers,
  Library,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Target,
  ZapOff,
} from 'lucide-react';
import { BattleBoard } from './components/BattleBoard';
import { PRESET_DECKS } from './data/decks/presets';
import { createMatch } from './game/engine/engine';
import { AcademyPage } from './pages/AcademyPage';
import { BattleSetupPage } from './pages/BattleSetupPage';
import { DeckBuilderPage } from './pages/DeckBuilderPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage, type AppRoute } from './pages/HomePage';
import { ProgressAndHistoryPage } from './pages/ProgressAndHistoryPage';
import { RulesPage } from './pages/RulesPage';
import { TrainingPage } from './pages/TrainingPage';
import {
  loadAppDataSync,
  recordMatchResult,
  saveAppData,
} from './storage/persistence';
import type {
  AbilityType,
  AIDifficulty,
  DeckDefinition,
  GameState,
  GuideSettings,
  MatchMode,
  MatchReplayAnalysis,
} from './types/game';
import type { PersistedAppData } from './types/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [appData, setAppData] = useState<PersistedAppData>(() => loadAppDataSync());
  const [route, setRoute] = useState<AppRoute>('home');
  const [requestedLessonId, setRequestedLessonId] = useState<string | null>(null);
  const [requestedDeckId, setRequestedDeckId] = useState<string | null>(null);
  const [activeMatchConfig, setActiveMatchConfig] = useState<{
    mode: MatchMode;
    playerDeck: DeckDefinition;
    aiDeck: DeckDefinition;
    difficulty: AIDifficulty;
  } | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);

  // Persist every appData change automatically
  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  // Listen for PWA install prompt & SW updates
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onSwUpdate = () => setSwUpdateAvailable(true);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('gwent-sw-update', onSwUpdate);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('gwent-sw-update', onSwUpdate);
    };
  }, []);

  const startNewMatch = (config: {
    mode: MatchMode;
    playerDeck: DeckDefinition;
    aiDeck: DeckDefinition;
    difficulty: AIDifficulty;
  }) => {
    const match = createMatch({
      playerDeck: config.playerDeck,
      aiDeck: config.aiDeck,
      difficulty: config.difficulty,
      mode: config.mode,
    });
    setActiveMatchConfig(config);
    setAppData((prev) => ({
      ...prev,
      activeMatch: match,
      progress: {
        ...prev.progress,
        lastDeckId: config.playerDeck.id,
      },
    }));
    setRoute('battle');
  };

  const handleNavigate = (
    target: AppRoute,
    options?: { lessonId?: string; quickGuided?: boolean }
  ) => {
    if (options?.lessonId) {
      setRequestedLessonId(options.lessonId);
    }
    if (options?.quickGuided) {
      const playerDeck =
        appData.decks.find((d) => d.id === appData.progress.lastDeckId) ??
        appData.decks.find((d) => d.id === 'preset_northern_realms_starter') ??
        PRESET_DECKS[0];
      const tutorialAiDeck =
        PRESET_DECKS.find((d) => d.id === 'preset_northern_realms_tutorial_ai') ??
        PRESET_DECKS[0];
      startNewMatch({
        mode: 'guided',
        playerDeck,
        aiDeck: tutorialAiDeck,
        difficulty: 'tutorial',
      });
      return;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCompleteLesson = (lessonId: string, unlocksAbility?: AbilityType) => {
    setAppData((prev) => {
      const completedLessonIds = prev.progress.completedLessonIds.includes(lessonId)
        ? prev.progress.completedLessonIds
        : [...prev.progress.completedLessonIds, lessonId];
      const masteredAbilities =
        unlocksAbility && !prev.progress.masteredAbilities.includes(unlocksAbility)
          ? [...prev.progress.masteredAbilities, unlocksAbility]
          : prev.progress.masteredAbilities;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedLessonIds,
          masteredAbilities,
          hasStartedOnboarding: true,
        },
      };
    });
  };

  const handleCompleteTraining = (scenarioId: string) => {
    setAppData((prev) => {
      if (prev.progress.completedTrainingIds.includes(scenarioId)) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedTrainingIds: [...prev.progress.completedTrainingIds, scenarioId],
        },
      };
    });
  };

  const handleToggleFavorite = (cardId: string) => {
    setAppData((prev) => {
      const exists = prev.progress.favoriteCardIds.includes(cardId);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          favoriteCardIds: exists
            ? prev.progress.favoriteCardIds.filter((id) => id !== cardId)
            : [...prev.progress.favoriteCardIds, cardId],
        },
      };
    });
  };

  const handleSaveDecks = (decks: DeckDefinition[], newDefaultId?: string) => {
    setAppData((prev) => ({
      ...prev,
      decks,
      progress: newDefaultId
        ? { ...prev.progress, lastDeckId: newDefaultId }
        : prev.progress,
    }));
  };

  const handleUpdateGuideSettings = (guideSettings: GuideSettings) => {
    setAppData((prev) => ({ ...prev, guideSettings }));
  };

  const handleMatchStateChange = (nextMatch: GameState) => {
    setAppData((prev) => ({
      ...prev,
      activeMatch: nextMatch,
    }));
  };

  const handleMatchFinished = (replay: MatchReplayAnalysis) => {
    setAppData((prev) => recordMatchResult(prev, replay));
  };

  const currentDeckName =
    activeMatchConfig?.playerDeck.name ??
    appData.decks.find((d) => d.id === appData.progress.lastDeckId)?.name ??
    '北方领域入门牌组';

  const navItems: { id: AppRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: '大厅', icon: <Home size={14} /> },
    { id: 'academy', label: '学院', icon: <GraduationCap size={14} /> },
    { id: 'battle_setup', label: '对战', icon: <Swords size={14} /> },
    { id: 'training', label: '训练', icon: <Target size={14} /> },
    { id: 'gallery', label: '图鉴', icon: <Library size={14} /> },
    { id: 'decks', label: '牌组', icon: <Layers size={14} /> },
    { id: 'history', label: '战绩', icon: <History size={14} /> },
    { id: 'rules', label: '规则', icon: <BookOpen size={14} /> },
  ];

  return (
    <div className={`app-shell ${appData.reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Sticky Top Bar */}
      <header className="top-nav">
        <button
          type="button"
          className="brand-title"
          onClick={() => handleNavigate('home')}
        >
          <span className="brand-crest">
            <Crown size={18} />
          </span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#fde68a', lineHeight: 1.15 }}>
              昆特牌学院
            </div>
            <div style={{ fontSize: '0.66rem', color: '#b8a384' }}>Gwent Academy</div>
          </div>
        </button>

        <nav
          aria-label="主导航"
          style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 2, maxWidth: '100%' }}
        >
          {navItems.map((item) => {
            const active =
              route === item.id || (route === 'battle' && item.id === 'battle_setup');
            return (
              <button
                key={item.id}
                type="button"
                className={active ? 'btn-gold' : 'btn-bronze'}
                style={{ padding: '5px 9px', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
                onClick={() => handleNavigate(item.id)}
              >
                {item.icon} {item.label}
              </button>
            );
          })}

          {installEvent && (
            <button
              type="button"
              className="btn-emerald"
              style={{ padding: '5px 9px', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
              onClick={async () => {
                await installEvent.prompt();
                await installEvent.userChoice;
                setInstallEvent(null);
              }}
            >
              <Download size={13} /> 安装应用
            </button>
          )}

          <button
            type="button"
            className="btn-bronze"
            style={{
              padding: '5px 8px',
              fontSize: '0.74rem',
              borderColor: appData.reducedMotion ? '#4ade80' : undefined,
            }}
            title="切换减少动态效果（适合晕动症或低功耗设备）"
            onClick={() =>
              setAppData((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }))
            }
          >
            <ZapOff size={13} />
          </button>
        </nav>
      </header>

      {/* PWA Update Available Banner */}
      {swUpdateAvailable && (
        <div
          style={{
            background: '#166534',
            color: '#dcfce7',
            padding: '6px 12px',
            fontSize: '0.82rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>检测到昆特牌学院新版本，点击立即刷新更新！</span>
          <button
            type="button"
            className="btn-gold"
            style={{ padding: '3px 10px', fontSize: '0.76rem' }}
            onClick={() => window.location.reload()}
          >
            <RefreshCw size={12} /> 立即更新
          </button>
        </div>
      )}

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {route === 'home' && (
          <HomePage
            data={appData}
            onNavigate={handleNavigate}
            onResumeActiveMatch={() => setRoute('battle')}
          />
        )}

        {route === 'academy' && (
          <AcademyPage
            initialLessonId={requestedLessonId ?? appData.progress.lastVisitedLessonId}
            completedLessonIds={appData.progress.completedLessonIds}
            guideSettings={appData.guideSettings}
            onUpdateGuideSettings={handleUpdateGuideSettings}
            onCompleteLesson={handleCompleteLesson}
            onSelectLessonTrack={(lessonId) =>
              setAppData((prev) => ({
                ...prev,
                progress: { ...prev.progress, lastVisitedLessonId: lessonId },
              }))
            }
          />
        )}

        {route === 'battle_setup' && (
          <BattleSetupPage
            decks={appData.decks}
            lastDeckId={appData.progress.lastDeckId}
            onStartMatch={startNewMatch}
          />
        )}

        {route === 'battle' && (
          appData.activeMatch ? (
            <BattleBoard
              state={appData.activeMatch}
              deckName={currentDeckName}
              guideSettings={appData.guideSettings}
              onUpdateGuideSettings={handleUpdateGuideSettings}
              onStateChange={handleMatchStateChange}
              onMatchFinished={handleMatchFinished}
              onRestart={() => {
                if (activeMatchConfig) {
                  startNewMatch(activeMatchConfig);
                } else {
                  const pDeck =
                    appData.decks.find((d) => d.id === appData.progress.lastDeckId) ??
                    PRESET_DECKS[0];
                  const aDeck =
                    PRESET_DECKS.find((d) => d.faction === appData.activeMatch?.players.ai.faction) ??
                    PRESET_DECKS[1];
                  startNewMatch({
                    mode: appData.activeMatch?.mode ?? 'guided',
                    playerDeck: pDeck,
                    aiDeck: aDeck,
                    difficulty: appData.activeMatch?.difficulty ?? 'tutorial',
                  });
                }
              }}
              onExit={() => handleNavigate('home')}
              onOpenRules={() => handleNavigate('rules')}
            />
          ) : (
            <div style={{ maxWidth: 520, margin: '40px auto', padding: 20, textAlign: 'center' }} className="gwent-panel-gold">
              <Sparkles size={28} color="#fde68a" />
              <h3 style={{ color: '#fde68a' }}>当前没有进行中的对局</h3>
              <p style={{ fontSize: '0.88rem', color: '#cbb799' }}>
                点击下方按钮开启一场带实时教练解说的新手引导对战，或进入对战大厅自定义阵营与难度。
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={() => handleNavigate('battle', { quickGuided: true })}
                >
                  开始新手引导对战
                </button>
                <button
                  type="button"
                  className="btn-bronze"
                  onClick={() => handleNavigate('battle_setup')}
                >
                  自定义对战
                </button>
              </div>
            </div>
          )
        )}

        {route === 'training' && (
          <TrainingPage
            completedTrainingIds={appData.progress.completedTrainingIds}
            guideSettings={appData.guideSettings}
            onUpdateGuideSettings={handleUpdateGuideSettings}
            onCompleteTraining={handleCompleteTraining}
          />
        )}

        {route === 'gallery' && (
          <GalleryPage
            favoriteCardIds={appData.progress.favoriteCardIds}
            onToggleFavorite={handleToggleFavorite}
            onJumpToDeck={(deckId) => {
              setRequestedDeckId(deckId);
              handleNavigate('decks');
            }}
          />
        )}

        {route === 'decks' && (
          <DeckBuilderPage
            decks={appData.decks}
            defaultDeckId={appData.progress.lastDeckId}
            initialDeckId={requestedDeckId}
            onSaveDecks={handleSaveDecks}
          />
        )}

        {route === 'history' && <ProgressAndHistoryPage data={appData} />}

        {route === 'rules' && <RulesPage />}
      </main>

      {/* Subtle Footer */}
      {route !== 'battle' && (
        <footer
          style={{
            textAlign: 'center',
            padding: '12px 10px',
            fontSize: '0.74rem',
            color: '#8a775d',
            borderTop: '1px solid rgba(124, 92, 52, 0.25)',
          }}
        >
          <Shield size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Gwent Academy 昆特牌学院 · 基于《巫师3：狂猎》经典昆特牌规则 · 100% 本地离线 PWA
        </footer>
      )}
    </div>
  );
};
export default App;
