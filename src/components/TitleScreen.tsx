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
import React from 'react';
import {
  BookOpen,
  Compass,
  Flag,
  Globe,
  Landmark,
  Map as MapIcon,
  MapPin,
  Navigation,
  Play,
  Smartphone,
} from 'lucide-react';
import type { AppTab } from '../game/quizEngine';

interface TitleScreenProps {
  onStartSection: (tab: AppTab) => void;
  onOpenAndroidModal: () => void;
}

const SECTION_CARDS: Array<{
  id: AppTab;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'capitals', title: 'World Capitals', subtitle: 'Countries & capitals', icon: Compass },
  { id: 'map', title: 'Continent Map', subtitle: 'World border quiz', icon: Globe },
  { id: 'cities', title: 'Cities', subtitle: 'Locate major cities', icon: MapPin },
  { id: 'flags', title: 'Flags', subtitle: 'National flags quiz', icon: Flag },
  { id: 'india-capitals', title: 'India Capitals', subtitle: '28 Indian state capitals', icon: Landmark },
  { id: 'india-map', title: 'India Map', subtitle: 'Locate Indian states', icon: MapIcon },
  { id: 'tn-districts', title: 'TN & India Districts', subtitle: '38 TN & all state districts', icon: Navigation },
  { id: 'learn', title: 'Study Atlas', subtitle: 'World, India & all districts', icon: BookOpen },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartSection,
  onOpenAndroidModal,
}) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#080D1F]">
      {/* Starry Blueish-Pink Atmospheric Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <img
          src="/assets/aistudio/image_49f7c6dd.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080D1F]/90 via-[#080D1F]/65 to-[#080D1F]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080D1F] via-transparent to-[#080D1F]/70" />
      </div>

      {/* Top Subtle Utility Row */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-5 pt-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <defs>
              <linearGradient id="brandRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#F472B6" />
              </linearGradient>
            </defs>
            <circle cx="16" cy="16" r="12" fill="none" stroke="url(#brandRing)" strokeWidth="2.2" />
            <ellipse cx="16" cy="16" rx="6" ry="12" fill="none" stroke="url(#brandRing)" strokeWidth="1.6" />
            <line x1="4.5" y1="16" x2="27.5" y2="16" stroke="url(#brandRing)" strokeWidth="1.6" />
            <circle cx="21" cy="11" r="2.5" fill="#F472B6" />
          </svg>
          <span className="text-lg font-semibold tracking-tight text-white">Meridian</span>
        </div>

        <button
          type="button"
          onClick={onOpenAndroidModal}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101833]/90 hover:bg-[#172145] border border-blue-200/15 text-xs font-medium text-blue-100 transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-pink-400" />
          Android App
        </button>
      </header>

      {/* Main Focal Title Stage */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-5 py-8 sm:py-12 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            Learn world geography, one border at a time.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-blue-100/75 leading-relaxed max-w-xl">
            Quiz yourself on world capitals, Indian states, Tamil Nadu districts, cities, and flags—or explore the atlas.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={() => onStartSection('capitals')}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-semibold text-base shadow-lg shadow-pink-500/20 transition-colors min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Playing
            </button>
            <button
              type="button"
              onClick={() => onStartSection('learn')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#101833]/90 hover:bg-[#18244A] border border-blue-200/20 text-blue-100 font-medium text-base transition-colors min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-blue-400" />
              Open Study Atlas
            </button>
          </div>
        </div>

        {/* Minimalist 8-Section Picker Grid */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SECTION_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onStartSection(card.id)}
                className="group text-left p-4 rounded-2xl bg-[#101833]/85 hover:bg-[#172145] border border-blue-200/15 hover:border-pink-400/40 transition-colors min-h-[88px] flex flex-col justify-between cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 group-hover:bg-pink-500/15 flex items-center justify-center text-blue-300 group-hover:text-pink-300 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="mt-2.5">
                  <div className="text-sm font-semibold text-slate-100">{card.title}</div>
                  <div className="text-xs text-blue-200/60 mt-0.5">{card.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Quiet Control Hint Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-5 pb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-200/50">
        <span>1-4 Answer · R Reveal Answer · Enter Next</span>
        <span>Natural Earth & Open India Maps</span>
      </footer>
    </div>
  );
};
