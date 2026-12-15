/*
 * Meridian — Geography Game & Study Atlas
 * Copyright (C) 2026 Balakumar
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
import React, { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crosshair,
  Eye,
  ListChecks,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getDistrictCountForState } from '../data/india';
import {
  formatFilterLabel,
  getFiltersForSection,
  getQuestionPrompt,
  getQuizDistrictStates,
  supportsLocateMode,
  type QuizPlayMode,
  type QuizRoundState,
  type QuizSection,
  type SectionFilter,
} from '../game/quizEngine';
import { ContinentMap } from './ContinentMap';
import { FlagGraphic } from './FlagGraphic';

interface GameViewProps {
  section: QuizSection;
  filter: SectionFilter;
  round: QuizRoundState;
  onSwitchSection: (section: QuizSection, customFilter?: SectionFilter) => void;
  onChangeFilter: (filter: SectionFilter) => void;
  onChangePlayMode: (mode: QuizPlayMode) => void;
  onSelectOption: (option: string) => void;
  onSelectMapRegion: (regionId: string, fallbackName?: string) => void;
  onRevealAnswer: () => void;
  onNextQuestion: () => void;
  onRestartRound: () => void;
  onOpenLearn: () => void;
}

const SECTION_TITLES: Record<QuizSection, string> = {
  capitals: 'World Capitals',
  'india-capitals': 'Indian State Capitals',
  map: 'Continent Map',
  'india-map': 'India States Map',
  'tn-districts': 'Tamil Nadu Districts',
  'india-districts': 'India Districts',
  cities: 'Cities',
  flags: 'Flags',
};

const CAPITALS_SUBMODES: Array<{ id: QuizSection; label: string }> = [
  { id: 'capitals', label: 'World Countries' },
  { id: 'india-capitals', label: 'Indian States' },
];

const QUIZ_DISTRICT_STATES = getQuizDistrictStates().filter((s) => s.id !== '33');

export const GameView: React.FC<GameViewProps> = ({
  section,
  filter,
  round,
  onSwitchSection,
  onChangeFilter,
  onChangePlayMode,
  onSelectOption,
  onSelectMapRegion,
  onRevealAnswer,
  onNextQuestion,
  onRestartRound,
  onOpenLearn,
}) => {
  const currentQuestion = round.questions[round.currentIndex];
  const isFinished = round.finished;
  const total = round.questions.length;
  const filterOptions = getFiltersForSection(section);

  const isCapitalsGroup = section === 'capitals' || section === 'india-capitals';
  const isDistrictQuiz = section === 'tn-districts' || section === 'india-districts';
  const isMapGroup = section === 'map' || section === 'india-map' || isDistrictQuiz;
  const canLocate = supportsLocateMode(section);
  const isLocateMode = canLocate && round.playMode === 'locate';
  const displayFilter = formatFilterLabel(section, filter);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (isFinished) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onRestartRound();
        }
        return;
      }

      if (!currentQuestion) return;

      if (round.status === 'unanswered') {
        if (!isLocateMode) {
          const num = Number(e.key);
          if (num >= 1 && num <= currentQuestion.options.length) {
            e.preventDefault();
            onSelectOption(currentQuestion.options[num - 1]);
            return;
          }
        }
        if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          onRevealAnswer();
          return;
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    isFinished,
    isLocateMode,
    round.status,
    onSelectOption,
    onRevealAnswer,
    onNextQuestion,
    onRestartRound,
  ]);

  if (isFinished) {
    const accuracy = total > 0 ? Math.round((round.correctCount / total) * 100) : 0;
    return (
      <section className="w-full max-w-2xl mx-auto py-8 px-4">
        <div className="rounded-2xl bg-[#101833] border border-blue-200/15 p-6 sm:p-8 text-center">
          <p className="text-xs font-medium text-pink-300">
            {SECTION_TITLES[section]} · {displayFilter}
            {isLocateMode ? ' · Locate on Map' : ''}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            Round Complete
          </h2>
          <p className="mt-2 text-sm text-blue-200/70">
            {round.correctCount === total
              ? 'Perfect score across every question.'
              : 'Review missed locations in the Atlas or start a fresh round.'}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 border-y border-blue-200/10 py-5">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums font-mono">
                {round.correctCount}/{total}
              </div>
              <div className="mt-1 text-xs text-blue-200/60">Score</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-sky-300 tabular-nums font-mono">
                {accuracy}%
              </div>
              <div className="mt-1 text-xs text-blue-200/60">Accuracy</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-pink-300 tabular-nums font-mono">
                {round.revealedCount}
              </div>
              <div className="mt-1 text-xs text-blue-200/60">Revealed</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onRestartRound}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-semibold text-sm transition-colors min-h-[48px] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play New Round
            </button>
            <button
              type="button"
              onClick={onOpenLearn}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#162044] hover:bg-[#1D2A57] border border-blue-200/20 text-blue-100 font-medium text-sm transition-colors min-h-[48px] whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-blue-300" />
              Study in Atlas
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const progressPct = ((round.currentIndex + (round.status !== 'unanswered' ? 1 : 0)) / total) * 100;
  const isRevealed = round.status === 'revealed';
  const isAnswered = round.status === 'answered';
  const isDoneWithQuestion = isRevealed || isAnswered;
  const wasCorrect = isAnswered && round.selectedOption === currentQuestion.correctAnswer;
  const wrongRegionId = isLocateMode && isAnswered && !wasCorrect ? round.selectedRegionId : null;
  const promptText = getQuestionPrompt(currentQuestion, round.playMode);

  const districtSelectorValue =
    section === 'tn-districts' ? '33' : filter;

  const handleDistrictStateChange = (value: string) => {
    if (value === '33') {
      onSwitchSection('tn-districts', 'All');
    } else {
      onSwitchSection('india-districts', value);
    }
  };

  const renderPlayModeToggle = () => (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D142C] border border-blue-200/10 shrink-0"
      role="group"
      aria-label="Quiz play style"
    >
      <button
        type="button"
        onClick={() => onChangePlayMode('identify')}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
          !isLocateMode
            ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
            : 'text-blue-200/70 hover:text-white'
        }`}
      >
        <ListChecks className="w-3.5 h-3.5" />
        {isMapGroup ? 'Name It' : '4 Choices'}
      </button>
      <button
        type="button"
        onClick={() => onChangePlayMode('locate')}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
          isLocateMode
            ? 'bg-pink-500 text-white'
            : 'text-blue-200/70 hover:text-white'
        }`}
      >
        <Crosshair className="w-3.5 h-3.5" />
        Locate on Map
      </button>
    </div>
  );

  return (
    <section className="w-full max-w-3xl mx-auto px-4 pt-2 pb-4">
      {/* Sub-mode Switcher + Play Mode Toggle */}
      {isCapitalsGroup && (
        <div
          className="mb-2 inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D142C] border border-blue-200/10"
          role="group"
          aria-label="Capitals quiz scope"
        >
          {CAPITALS_SUBMODES.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchSection(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
                  active
                    ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
                    : 'text-blue-200/70 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {isMapGroup && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D142C] border border-blue-200/10 max-w-full overflow-x-auto"
            role="group"
            aria-label="Map quiz scope"
          >
            <button
              type="button"
              onClick={() => onSwitchSection('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
                section === 'map'
                  ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
                  : 'text-blue-200/70 hover:text-white'
              }`}
            >
              Continents
            </button>
            <button
              type="button"
              onClick={() => onSwitchSection('india-map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
                section === 'india-map'
                  ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
                  : 'text-blue-200/70 hover:text-white'
              }`}
            >
              India States
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isDistrictQuiz) onSwitchSection('tn-districts', 'All');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
                isDistrictQuiz
                  ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
                  : 'text-blue-200/70 hover:text-white'
              }`}
            >
              State Districts
            </button>
          </div>

          {renderPlayModeToggle()}
        </div>
      )}

      {!isMapGroup && canLocate && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs text-blue-200/65">Mode</span>
          {renderPlayModeToggle()}
        </div>
      )}

      {/* Region / State / Zone Filter Bar */}
      {isDistrictQuiz ? (
        <div className="flex flex-wrap items-center gap-2 pb-1.5">
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="quiz-district-state" className="text-xs text-blue-200/70 whitespace-nowrap">
              State:
            </label>
            <select
              id="quiz-district-state"
              value={districtSelectorValue}
              onChange={(e) => handleDistrictStateChange(e.target.value)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#101833] border border-blue-200/20 text-xs font-medium text-white focus:outline-none focus:border-pink-400 cursor-pointer"
            >
              <option value="33">Tamil Nadu (38 districts)</option>
              <option value="All India">All Indian States (754 districts)</option>
              {QUIZ_DISTRICT_STATES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({getDistrictCountForState(st.id)})
                </option>
              ))}
            </select>
          </div>

          {section === 'tn-districts' && (
            <div
              className="flex items-center gap-1.5 overflow-x-auto max-w-full"
              role="group"
              aria-label="Filter questions by region"
            >
              {filterOptions.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onChangeFilter(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                      active
                        ? 'bg-pink-500 text-white'
                        : 'bg-[#101833] text-blue-200/75 hover:text-white hover:bg-[#172145] border border-blue-200/10'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1.5"
          role="group"
          aria-label="Filter questions by region"
        >
          {filterOptions.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onChangeFilter(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                  active
                    ? 'bg-pink-500 text-white'
                    : 'bg-[#101833] text-blue-200/75 hover:text-white hover:bg-[#172145] border border-blue-200/10'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      )}

      {/* Minimalist Progress & Score Line */}
      <div className="mt-2 flex items-center justify-between text-xs text-blue-200/70">
        <span>
          {SECTION_TITLES[section]} · {displayFilter}
          {isLocateMode ? ' · Locate on Map' : ''}
        </span>
        <div className="flex items-center gap-3 tabular-nums font-mono">
          <span>
            {round.currentIndex + 1} / {total}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-pink-300">Score {round.correctCount}</span>
        </div>
      </div>
      <div className="mt-2 h-1 w-full rounded-full bg-[#131C3D] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-400 to-pink-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Question Surface */}
      <div className="mt-3 rounded-2xl bg-[#101833] border border-blue-200/15 p-4 sm:p-6">
        <h2 className="text-base sm:text-xl font-semibold text-white text-center">
          {promptText}
        </h2>

        {/* Visual Stimulus Area */}
        {section === 'map' && currentQuestion.targetCountry && (
          <div className="mt-3.5">
            <ContinentMap
              mode="continent"
              continent={currentQuestion.targetCountry.continent}
              targetCountryId={currentQuestion.targetCountry.id}
              revealed={isDoneWithQuestion}
              targetName={currentQuestion.targetCountry.name}
              hideTarget={isLocateMode && !isDoneWithQuestion}
              wrongRegionId={wrongRegionId}
              questionKey={currentQuestion.id}
              onSelectRegion={isLocateMode && !isDoneWithQuestion ? onSelectMapRegion : undefined}
              tall={isLocateMode}
            />
          </div>
        )}

        {section === 'india-map' && currentQuestion.targetState && (
          <div className="mt-3.5">
            <ContinentMap
              mode="india"
              targetCountryId={currentQuestion.targetState.id}
              revealed={isDoneWithQuestion}
              targetName={currentQuestion.targetState.name}
              hideTarget={isLocateMode && !isDoneWithQuestion}
              wrongRegionId={wrongRegionId}
              questionKey={currentQuestion.id}
              onSelectRegion={isLocateMode && !isDoneWithQuestion ? onSelectMapRegion : undefined}
              tall={isLocateMode}
            />
          </div>
        )}

        {section === 'tn-districts' && currentQuestion.targetDistrict && (
          <div className="mt-3.5">
            <ContinentMap
              mode="tamil-nadu"
              stateId="33"
              targetCountryId={currentQuestion.targetDistrict.id}
              revealed={isDoneWithQuestion}
              targetName={currentQuestion.targetDistrict.name}
              hideTarget={isLocateMode && !isDoneWithQuestion}
              wrongRegionId={wrongRegionId}
              questionKey={currentQuestion.id}
              onSelectRegion={isLocateMode && !isDoneWithQuestion ? onSelectMapRegion : undefined}
              tall={isLocateMode}
            />
          </div>
        )}

        {section === 'india-districts' && currentQuestion.targetIndianDistrict && (
          <div className="mt-3.5">
            <ContinentMap
              mode="india-district"
              stateId={currentQuestion.targetIndianDistrict.stateId}
              targetCountryId={currentQuestion.targetIndianDistrict.id}
              revealed={isDoneWithQuestion}
              targetName={currentQuestion.targetIndianDistrict.name}
              hideTarget={isLocateMode && !isDoneWithQuestion}
              wrongRegionId={wrongRegionId}
              questionKey={currentQuestion.id}
              onSelectRegion={isLocateMode && !isDoneWithQuestion ? onSelectMapRegion : undefined}
              tall={isLocateMode}
            />
          </div>
        )}

        {section === 'flags' && currentQuestion.targetCountry && (
          isLocateMode ? (
            <div className="mt-3.5 space-y-3">
              <div className="flex items-center justify-center gap-3">
                <FlagGraphic
                  isoAlpha2={currentQuestion.targetCountry.isoAlpha2}
                  alt={
                    isDoneWithQuestion
                      ? `Flag of ${currentQuestion.targetCountry.name}`
                      : 'Country flag to locate on the map'
                  }
                  className="w-24 aspect-[4/3] rounded-lg shadow-md shrink-0"
                />
                <div className="text-xs text-blue-200/75">
                  <div className="font-semibold text-white text-sm">
                    {isDoneWithQuestion ? currentQuestion.targetCountry.name : 'Find this country'}
                  </div>
                  <div>{currentQuestion.targetCountry.continent}</div>
                </div>
              </div>
              <ContinentMap
                mode="continent"
                continent={currentQuestion.targetCountry.continent}
                targetCountryId={currentQuestion.targetCountry.id}
                revealed={isDoneWithQuestion}
                targetName={currentQuestion.targetCountry.name}
                hideTarget={!isDoneWithQuestion}
                wrongRegionId={wrongRegionId}
                questionKey={currentQuestion.id}
                onSelectRegion={!isDoneWithQuestion ? onSelectMapRegion : undefined}
                tall
              />
            </div>
          ) : (
            <div className="mt-6 mb-2 flex justify-center">
              <FlagGraphic
                isoAlpha2={currentQuestion.targetCountry.isoAlpha2}
                alt={
                  isDoneWithQuestion
                    ? `Flag of ${currentQuestion.targetCountry.name}`
                    : 'Country flag to identify'
                }
                className="w-56 sm:w-64 aspect-[4/3] rounded-xl shadow-lg"
              />
            </div>
          )
        )}

        {section === 'cities' && currentQuestion.targetCountry && isLocateMode && (
          <div className="mt-3.5 space-y-3">
            <ContinentMap
              mode="continent"
              continent={currentQuestion.targetCountry.continent}
              targetCountryId={currentQuestion.targetCountry.id}
              revealed={isDoneWithQuestion}
              targetName={currentQuestion.targetCountry.name}
              hideTarget={!isDoneWithQuestion}
              wrongRegionId={wrongRegionId}
              questionKey={currentQuestion.id}
              onSelectRegion={!isDoneWithQuestion ? onSelectMapRegion : undefined}
              tall
            />
          </div>
        )}

        {(section === 'capitals' ||
          section === 'india-capitals' ||
          (section === 'cities' && !isLocateMode)) && (
          <div className="mt-5 mb-2 py-6 px-4 rounded-xl bg-[#0B1229] border border-blue-200/10 text-center">
            <div className="text-xs text-blue-300/70">
              {currentQuestion.subLabel}
            </div>
            <div className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {currentQuestion.subjectLabel}
            </div>
          </div>
        )}

        {/* 4 Answer Options (Identify / Multiple Choice Mode Only) */}
        {!isLocateMode && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
            {currentQuestion.options.map((option, idx) => {
              const isCorrectOption = option === currentQuestion.correctAnswer;
              const isSelected = round.selectedOption === option;

              let buttonStyle =
                'bg-[#151F42] hover:bg-[#1C2955] border-blue-200/15 text-slate-100';
              let statusIcon: React.ReactNode = null;

              if (isDoneWithQuestion) {
                if (isCorrectOption) {
                  buttonStyle = 'bg-sky-500/20 border-sky-400 text-white';
                  statusIcon = <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />;
                } else if (isSelected && !isCorrectOption) {
                  buttonStyle = 'bg-pink-500/20 border-pink-500/80 text-pink-100';
                  statusIcon = <XCircle className="w-4 h-4 text-pink-300 shrink-0" />;
                } else {
                  buttonStyle = 'bg-[#0D142C] border-blue-200/10 text-blue-200/45';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={isDoneWithQuestion}
                  onClick={() => onSelectOption(option)}
                  className={`min-h-[48px] px-3 sm:px-4 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${buttonStyle} ${
                    isDoneWithQuestion ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <span className="hidden sm:inline text-xs font-mono tabular-nums text-blue-300/60 shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-medium truncate">
                      {option}
                    </span>
                  </span>
                  {statusIcon}
                </button>
              );
            })}
          </div>
        )}

        {/* Reveal Answer OR Feedback + Next Row */}
        <div className="mt-4 pt-3.5 border-t border-blue-200/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {!isDoneWithQuestion ? (
            <div className="w-full flex items-center justify-between gap-3">
              <span className="text-xs text-blue-200/60">
                {isLocateMode
                  ? 'Tap the region on the map · Use − / + or pinch to zoom'
                  : 'Stuck?'}
              </span>
              <button
                type="button"
                onClick={onRevealAnswer}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/40 text-pink-200 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Reveal Answer
              </button>
            </div>
          ) : (
            <>
              <div className="text-sm leading-snug">
                <span
                  className={`font-semibold mr-2 ${
                    wasCorrect ? 'text-sky-300' : 'text-pink-300'
                  }`}
                >
                  {wasCorrect
                    ? 'Correct'
                    : isRevealed
                      ? 'Answer revealed'
                      : 'Incorrect'}
                </span>
                {isLocateMode && !wasCorrect && !isRevealed && round.selectedRegionName && (
                  <span className="text-pink-200/90 mr-1.5">
                    You clicked {round.selectedRegionName}.
                  </span>
                )}
                <span className="text-blue-100/80">
                  {currentQuestion.explanation}
                </span>
              </div>

              <button
                type="button"
                onClick={onNextQuestion}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {round.currentIndex + 1 >= total ? 'Finish Round' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
