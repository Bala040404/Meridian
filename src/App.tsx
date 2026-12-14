import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flag,
  Globe,
  MapPin,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {
  advanceQuestion,
  createRoundState,
  getDefaultFilterForSection,
  revealAnswer,
  submitAnswer,
  submitMapSelection,
  supportsLocateMode,
  type AppTab,
  type QuizPlayMode,
  type QuizRoundState,
  type QuizSection,
  type SectionFilter,
} from './game/quizEngine';
import { resolveIdentifiedRegion, type AtlasMapKind } from './game/atlasLookup';
import { TitleScreen } from './components/TitleScreen';
import { GameView } from './components/GameView';
import { LearnAtlas, type AtlasInitialContext } from './components/LearnAtlas';
import { AndroidAppModal } from './components/AndroidAppModal';

type NavGroup = 'capitals' | 'map' | 'cities' | 'flags' | 'learn';

const NAV_TABS: Array<{
  id: NavGroup;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'capitals', label: 'Capitals', icon: Compass },
  { id: 'map', label: 'Maps', icon: Globe },
  { id: 'cities', label: 'Cities', icon: MapPin },
  { id: 'flags', label: 'Flags', icon: Flag },
  { id: 'learn', label: 'Atlas', icon: BookOpen },
];

function getNavGroup(tab: AppTab): NavGroup {
  if (tab === 'india-capitals' || tab === 'capitals') return 'capitals';
  if (
    tab === 'india-map' ||
    tab === 'tn-districts' ||
    tab === 'india-districts' ||
    tab === 'map'
  ) {
    return 'map';
  }
  return tab;
}

export default function App() {
  const [screen, setScreen] = useState<'title' | 'playing'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('capitals');
  const [playMode, setPlayMode] = useState<QuizPlayMode>('identify');
  const [filter, setFilter] = useState<SectionFilter>('All');
  const [round, setRound] = useState<QuizRoundState>(() =>
    createRoundState('capitals', 'All', 10, Math.random, 'identify')
  );
  const [atlasContext, setAtlasContext] = useState<AtlasInitialContext | null>(null);
  const [androidModalOpen, setAndroidModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  useEffect(() => {
    if (screen !== 'title' || androidModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStartSection('capitals');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, androidModalOpen]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const switchSection = (
    tab: AppTab,
    customFilter?: SectionFilter,
    customPlayMode?: QuizPlayMode
  ) => {
    setActiveTab(tab);
    if (tab !== 'learn') {
      const nextFilter = customFilter ?? getDefaultFilterForSection(tab as QuizSection);
      const nextMode = supportsLocateMode(tab as QuizSection)
        ? (customPlayMode ?? playMode)
        : 'identify';
      setFilter(nextFilter);
      setRound(createRoundState(tab as QuizSection, nextFilter, 10, Math.random, nextMode));
    }
  };

  const handleStartSection = (tab: AppTab) => {
    setScreen('playing');
    if (tab === 'learn') {
      setAtlasContext(null);
    }
    switchSection(tab);
  };

  const handleChangeFilter = (nextFilter: SectionFilter) => {
    setFilter(nextFilter);
    if (activeTab !== 'learn') {
      const nextMode = supportsLocateMode(activeTab as QuizSection) ? playMode : 'identify';
      setRound(createRoundState(activeTab as QuizSection, nextFilter, 10, Math.random, nextMode));
    }
  };

  const handleChangePlayMode = (nextMode: QuizPlayMode) => {
    setPlayMode(nextMode);
    if (activeTab !== 'learn') {
      switchSection(activeTab, filter, nextMode);
    }
  };

  const handleSelectMapRegion = (regionId: string, fallbackName?: string) => {
    setRound((prev) => {
      const q = prev.questions[prev.currentIndex];
      let mapKind: AtlasMapKind = 'world';
      let contextStateId: string | undefined;

      if (prev.section === 'india-map') {
        mapKind = 'india';
      } else if (prev.section === 'tn-districts' || prev.section === 'india-districts') {
        mapKind = 'india-district';
        contextStateId =
          q?.targetIndianDistrict?.stateId ??
          (prev.section === 'tn-districts' ? '33' : undefined);
      }

      const resolved = resolveIdentifiedRegion(mapKind, regionId, fallbackName, contextStateId);
      return submitMapSelection(prev, regionId, resolved.name);
    });
  };

  const handleRestartRound = () => {
    if (activeTab !== 'learn') {
      setRound(createRoundState(activeTab as QuizSection, filter, 10, Math.random, round.playMode));
    }
  };

  const handleOpenLearnFromRound = () => {
    if (activeTab === 'india-map' || activeTab === 'india-capitals') {
      setAtlasContext({ scope: 'maps', mapKind: 'india' });
    } else if (activeTab === 'tn-districts') {
      setAtlasContext({ scope: 'maps', mapKind: 'india-district', stateId: '33' });
    } else if (activeTab === 'india-districts') {
      setAtlasContext({
        scope: 'maps',
        mapKind: 'india-district',
        stateId: filter !== 'All India' && filter !== 'All' ? filter : '33',
      });
    } else {
      setAtlasContext({ scope: 'maps', mapKind: 'world' });
    }
    switchSection('learn');
  };

  const handleStartQuizFromAtlas = (section: QuizSection, nextFilter?: SectionFilter) => {
    setScreen('playing');
    switchSection(section, nextFilter);
  };

  const activeGroup = getNavGroup(activeTab);

  return (
    <div className="min-h-screen bg-[#080D1F] text-slate-100 flex flex-col">
      {screen === 'title' ? (
        <TitleScreen
          onStartSection={handleStartSection}
          onOpenAndroidModal={() => setAndroidModalOpen(true)}
        />
      ) : (
        <>
          {/* Minimalist 3-Zone Top Bar */}
          <header className="sticky top-0 z-30 h-14 bg-[#080D1F]/95 border-b border-blue-200/10">
            <div className="h-full max-w-5xl mx-auto px-4 flex items-center justify-between gap-8">
              <button
                type="button"
                onClick={() => setScreen('title')}
                className="text-base font-bold tracking-tight text-white hover:text-pink-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Meridian
              </button>

              {/* Desktop Navigation Links */}
              <nav
                aria-label="Game sections"
                className="hidden md:flex items-center gap-6"
              >
                {NAV_TABS.map((tab) => {
                  const isActive = activeGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        if (tab.id === 'learn') setAtlasContext(null);
                        switchSection(tab.id);
                      }}
                      className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
                        isActive
                          ? 'text-pink-300 border-pink-400'
                          : 'text-blue-200/70 border-transparent hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setAndroidModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101833] hover:bg-[#172145] border border-blue-200/15 text-xs font-medium text-blue-100 transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-pink-400" />
                Android App
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 pb-20 md:pb-8">
            {activeTab === 'learn' ? (
              <LearnAtlas
                initialContext={atlasContext}
                onStartQuiz={handleStartQuizFromAtlas}
              />
            ) : (
              <GameView
                section={activeTab}
                filter={filter}
                round={round}
                onSwitchSection={(nextSec, nextFilter) => switchSection(nextSec, nextFilter)}
                onChangeFilter={handleChangeFilter}
                onChangePlayMode={handleChangePlayMode}
                onSelectOption={(opt) => setRound((prev) => submitAnswer(prev, opt))}
                onSelectMapRegion={handleSelectMapRegion}
                onRevealAnswer={() => setRound((prev) => revealAnswer(prev))}
                onNextQuestion={() => setRound((prev) => advanceQuestion(prev))}
                onRestartRound={handleRestartRound}
                onOpenLearn={handleOpenLearnFromRound}
              />
            )}
          </main>

          {/* Mobile Fixed Bottom Thumb Navigation (< 15% viewport height) */}
          <nav
            aria-label="Mobile sections"
            className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B1228] border-t border-blue-200/15 pb-safe"
          >
            <div className="grid grid-cols-5 h-16 items-center">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeGroup === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'learn') setAtlasContext(null);
                      switchSection(tab.id);
                    }}
                    className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
                      isActive ? 'text-pink-400' : 'text-blue-200/65 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="mt-1 text-[10px] font-medium tracking-tight whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}

      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg bg-[#101833] border border-pink-400/40 px-3 py-1.5 text-xs font-medium text-pink-200 shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          Offline Mode
        </div>
      )}

      <AndroidAppModal
        open={androidModalOpen}
        onClose={() => setAndroidModalOpen(false)}
      />
    </div>
  );
}
