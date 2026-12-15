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
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  MapPin,
  MousePointerClick,
  Play,
  Search,
  X,
} from 'lucide-react';
import { CONTINENTS, COUNTRIES, type CountryEntry } from '../data/countries';
import {
  ALL_INDIAN_DISTRICTS,
  INDIA_ZONES,
  INDIAN_STATES,
  INDIAN_STATES_SORTED,
  TN_ZONES,
  getDistrictCountForState,
  getIndianStateById,
  type IndianDistrictEntry,
  type IndianStateEntry,
} from '../data/india';
import {
  resolveIdentifiedRegion,
  type AtlasMapKind,
  type IdentifiedRegion,
} from '../game/atlasLookup';
import {
  filterAllIndianDistricts,
  filterAtlasCountries,
  filterIndianStates,
  type ContinentFilter,
  type QuizSection,
  type SectionFilter,
} from '../game/quizEngine';
import { ContinentMap } from './ContinentMap';
import { FlagGraphic } from './FlagGraphic';

export type AtlasScope = 'maps' | 'world' | 'india' | 'districts';

export interface AtlasInitialContext {
  scope?: AtlasScope;
  mapKind?: AtlasMapKind;
  stateId?: string;
}

interface LearnAtlasProps {
  initialContext?: AtlasInitialContext | null;
  onStartQuiz?: (section: QuizSection, filter?: SectionFilter) => void;
}

const CONTINENT_FILTERS: ContinentFilter[] = ['All', ...CONTINENTS];
const INDIA_FILTERS = ['28 States', 'All (States & UTs)', ...INDIA_ZONES];
const TN_FILTERS = ['All', ...TN_ZONES];

const INTERACTIVE_MAPS: Array<{ id: AtlasMapKind; label: string; prompt: string }> = [
  { id: 'world', label: 'World Map', prompt: 'Click or tap any country on the world map to identify it.' },
  { id: 'india', label: 'India Map', prompt: 'Click or tap any Indian state or union territory to identify it and view its districts.' },
  { id: 'india-district', label: 'State Districts Map', prompt: 'Pick any Indian state above, then tap any district on the map to identify it.' },
];

type SelectedItem =
  | { kind: 'world'; item: CountryEntry }
  | { kind: 'india'; item: IndianStateEntry }
  | { kind: 'india-district'; item: IndianDistrictEntry };

export const LearnAtlas: React.FC<LearnAtlasProps> = ({
  initialContext,
  onStartQuiz,
}) => {
  const [scope, setScope] = useState<AtlasScope>(initialContext?.scope ?? 'maps');
  const [activeMap, setActiveMap] = useState<AtlasMapKind>(initialContext?.mapKind ?? 'world');
  const [mapStateId, setMapStateId] = useState<string>(initialContext?.stateId ?? '33');
  const [identified, setIdentified] = useState<IdentifiedRegion | null>(null);

  const [worldFilter, setWorldFilter] = useState<ContinentFilter>('All');
  const [indiaFilter, setIndiaFilter] = useState<string>('28 States');
  const [districtStateFilter, setDistrictStateFilter] = useState<string>(
    initialContext?.stateId ?? '33'
  );
  const [tnZoneFilter, setTnZoneFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<SelectedItem | null>(null);

  useEffect(() => {
    if (!initialContext) return;
    if (initialContext.scope) setScope(initialContext.scope);
    if (initialContext.mapKind) setActiveMap(initialContext.mapKind);
    if (initialContext.stateId) {
      setMapStateId(initialContext.stateId);
      setDistrictStateFilter(initialContext.stateId);
    }
    setIdentified(null);
  }, [initialContext]);

  const filteredCountries = useMemo(
    () => filterAtlasCountries(COUNTRIES, worldFilter, query),
    [worldFilter, query]
  );

  const filteredStates = useMemo(
    () => filterIndianStates(INDIAN_STATES, indiaFilter, query),
    [indiaFilter, query]
  );

  const filteredDistricts = useMemo(
    () => filterAllIndianDistricts(districtStateFilter, tnZoneFilter, query, ALL_INDIAN_DISTRICTS),
    [districtStateFilter, tnZoneFilter, query]
  );

  const handleScopeChange = (nextScope: AtlasScope) => {
    setScope(nextScope);
    setQuery('');
    setSelected(null);
  };

  const handleMapSwitch = (nextMap: AtlasMapKind) => {
    setActiveMap(nextMap);
    setIdentified(null);
  };

  const handleDrillIntoStateDistricts = (stateId: string) => {
    setScope('maps');
    setActiveMap('india-district');
    setMapStateId(stateId);
    setIdentified(null);
  };

  const handleSelectMapRegion = (id: string, fallbackName?: string) => {
    setIdentified(
      resolveIdentifiedRegion(
        activeMap,
        id,
        fallbackName,
        activeMap === 'india-district' ? mapStateId : undefined
      )
    );
  };

  const activeMapMeta =
    INTERACTIVE_MAPS.find((item) => item.id === activeMap) ?? INTERACTIVE_MAPS[0];
  const currentMapState = getIndianStateById(mapStateId);
  const currentMapDistrictCount = getDistrictCountForState(mapStateId);

  const activeCount =
    scope === 'world'
      ? filteredCountries.length
      : scope === 'india'
        ? filteredStates.length
        : filteredDistricts.length;

  const activeUnit =
    scope === 'world'
      ? activeCount === 1
        ? 'country'
        : 'countries'
      : scope === 'india'
        ? activeCount === 1
          ? 'state'
          : 'states & UTs'
        : activeCount === 1
          ? 'district'
          : 'districts';

  const triggerDistrictQuiz = (stateId: string) => {
    if (!onStartQuiz) return;
    if (stateId === '33') {
      onStartQuiz('tn-districts', 'All');
    } else {
      onStartQuiz('india-districts', stateId);
    }
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 pt-3 pb-10">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Study Atlas</h2>
          <p className="mt-1 text-sm text-blue-200/70">
            Explore the World, all 37 Indian states &amp; UTs, and all 754 Indian districts interactively.
          </p>
        </div>

        {scope !== 'maps' && (
          <div className="relative w-full sm:w-72">
            <label htmlFor="atlas-search" className="sr-only">
              Search country, state, district, or capital
            </label>
            <Search className="w-4 h-4 text-blue-300/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="atlas-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                scope === 'world'
                  ? 'Search country, capital, city...'
                  : scope === 'india'
                    ? 'Search state or capital...'
                    : 'Search any Indian district...'
              }
              className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl bg-[#101833] border border-blue-200/15 text-sm text-white placeholder:text-blue-200/45 focus:outline-none focus:border-pink-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-blue-200/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scope Tabs: Interactive Maps | World Countries | Indian States | State Districts */}
      <div
        className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D142C] border border-blue-200/10 max-w-full overflow-x-auto"
        role="group"
        aria-label="Atlas section"
      >
        {(
          [
            { id: 'maps', label: 'Interactive Maps' },
            { id: 'world', label: 'World Countries' },
            { id: 'india', label: 'Indian States' },
            { id: 'districts', label: 'State Districts' },
          ] as const
        ).map((tab) => {
          const active = scope === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleScopeChange(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                active
                  ? 'bg-[#1A2754] text-pink-300 border border-pink-400/35'
                  : 'text-blue-200/70 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {scope === 'maps' ? (
        <div className="mt-4 space-y-3">
          {/* 3-Map Switcher: World | India | State Districts */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto max-w-full"
              role="group"
              aria-label="Select interactive map"
            >
              {INTERACTIVE_MAPS.map((item) => {
                const active = activeMap === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMapSwitch(item.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                      active
                        ? 'bg-pink-500 text-white'
                        : 'bg-[#101833] text-blue-200/75 hover:text-white hover:bg-[#172145] border border-blue-200/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {activeMap === 'india-district' ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleMapSwitch('india')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101833] hover:bg-[#172145] border border-blue-200/15 text-xs font-medium text-blue-200/85 hover:text-white transition-colors min-h-[36px] whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  India Map
                </button>
                <label htmlFor="atlas-map-state" className="sr-only">
                  Choose Indian state for district map
                </label>
                <select
                  id="atlas-map-state"
                  value={mapStateId}
                  onChange={(e) => {
                    setMapStateId(e.target.value);
                    setIdentified(null);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#101833] border border-blue-200/20 text-xs font-medium text-white focus:outline-none focus:border-pink-400 cursor-pointer"
                >
                  {INDIAN_STATES_SORTED.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({getDistrictCountForState(st.id)})
                    </option>
                  ))}
                </select>
                {onStartQuiz && currentMapDistrictCount >= 2 && (
                  <button
                    type="button"
                    onClick={() => triggerDistrictQuiz(mapStateId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/35 text-xs font-medium text-pink-200 transition-colors min-h-[36px] whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Quiz {currentMapState?.name ?? 'State'}
                  </button>
                )}
              </div>
            ) : (
              <span className="text-xs text-blue-200/60">
                Pinch or use − / + to zoom
              </span>
            )}
          </div>

          {/* Clickable Map Surface */}
          <ContinentMap
            mode={activeMap}
            stateId={activeMap === 'india-district' ? mapStateId : undefined}
            targetCountryId={identified?.id ?? ''}
            revealed={Boolean(identified)}
            targetName={identified?.name}
            onSelectRegion={handleSelectMapRegion}
            tall
          />

          {/* Identified Region Card with Seamless Drill-Down Actions */}
          <div
            className="rounded-2xl bg-[#101833] border border-blue-200/15 p-4 sm:p-5"
            aria-live="polite"
            data-testid="atlas-identified-card"
          >
            {identified ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0 flex-1 order-1">
                  {identified.kind === 'world' && identified.country ? (
                    <FlagGraphic
                      isoAlpha2={identified.country.isoAlpha2}
                      alt={`Flag of ${identified.name}`}
                      className="w-16 h-12 rounded-lg shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
                      {identified.kind === 'world' ? (
                        <Globe className="w-5 h-5" />
                      ) : (
                        <MapPin className="w-5 h-5" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-white truncate">
                      {identified.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-pink-300 font-medium">
                      {identified.subtitle}
                    </p>
                    {identified.kind === 'world' && identified.country && (
                      <p className="mt-1 text-xs text-blue-200/65 truncate">
                        Notable cities: {identified.country.cities.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIdentified(null)}
                  aria-label="Clear selected region"
                  className="order-2 sm:order-3 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-blue-200/65 hover:text-white hover:bg-white/5 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>

                {identified.kind === 'world' && identified.id === '356' && (
                  <button
                    type="button"
                    onClick={() => handleMapSwitch('india')}
                    className="order-3 sm:order-2 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Open India Map
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {identified.kind === 'india' && identified.districtCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleDrillIntoStateDistricts(identified.id)}
                    className="order-3 sm:order-2 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Explore {identified.name} Districts
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 text-sm text-blue-200/75">
                <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-400/25 flex items-center justify-center text-pink-300 shrink-0">
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <span>
                  {activeMap === 'india-district' && currentMapState
                    ? `Click or tap any district on the ${currentMapState.name} map to identify it.`
                    : activeMapMeta.prompt}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Sub-Filter & Count */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {scope === 'districts' ? (
              <div className="flex flex-wrap items-center gap-2 max-w-full">
                <label htmlFor="atlas-district-state" className="text-xs text-blue-200/70">
                  State:
                </label>
                <select
                  id="atlas-district-state"
                  value={districtStateFilter}
                  onChange={(e) => {
                    setDistrictStateFilter(e.target.value);
                    setTnZoneFilter('All');
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#101833] border border-blue-200/20 text-xs font-medium text-white focus:outline-none focus:border-pink-400 cursor-pointer"
                >
                  <option value="33">Tamil Nadu (38)</option>
                  <option value="All India">All Indian States (754)</option>
                  {INDIAN_STATES_SORTED.filter((s) => s.id !== '33').map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({getDistrictCountForState(st.id)})
                    </option>
                  ))}
                </select>

                {districtStateFilter === '33' && (
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full"
                    role="group"
                    aria-label="Filter Tamil Nadu districts by zone"
                  >
                    {TN_FILTERS.map((item) => {
                      const active = tnZoneFilter === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTnZoneFilter(item)}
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
                className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full"
                role="group"
                aria-label="Filter atlas by region"
              >
                {(scope === 'world' ? CONTINENT_FILTERS : INDIA_FILTERS).map((item) => {
                  const active = scope === 'world' ? worldFilter === item : indiaFilter === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        if (scope === 'world') setWorldFilter(item as ContinentFilter);
                        else setIndiaFilter(item);
                      }}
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

            <span className="text-xs text-blue-200/60 tabular-nums">
              {activeCount} {activeUnit}
            </span>
          </div>

          {/* Results Grid */}
          {activeCount === 0 ? (
            <div className="mt-8 rounded-2xl bg-[#101833] border border-blue-200/15 p-10 text-center">
              <p className="text-sm text-blue-100/80">
                No matches for "{query}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setWorldFilter('All');
                  setIndiaFilter('28 States');
                  setTnZoneFilter('All');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-pink-500/20 border border-pink-400/35 text-pink-200 text-xs font-medium min-h-[40px] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : scope === 'world' ? (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCountries.map((country) => (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => setSelected({ kind: 'world', item: country })}
                  className="text-left p-4 rounded-2xl bg-[#101833] hover:bg-[#162044] border border-blue-200/15 hover:border-pink-400/40 transition-colors flex items-center gap-3.5 min-h-[84px] cursor-pointer"
                >
                  <FlagGraphic
                    isoAlpha2={country.isoAlpha2}
                    alt={`Flag of ${country.name}`}
                    compact
                    className="w-16 h-12 rounded-lg shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-white truncate">
                      {country.name}
                    </div>
                    <div className="mt-0.5 text-sm text-pink-300 font-medium truncate">
                      {country.capital}
                    </div>
                    <div className="mt-1 text-xs text-blue-200/60 truncate">
                      {country.continent} · {country.cities.slice(0, 2).join(', ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : scope === 'india' ? (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredStates.map((state) => (
                <button
                  key={state.id}
                  type="button"
                  onClick={() => setSelected({ kind: 'india', item: state })}
                  className="text-left p-4 rounded-2xl bg-[#101833] hover:bg-[#162044] border border-blue-200/15 hover:border-pink-400/40 transition-colors flex items-center gap-3.5 min-h-[80px] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-300/20 flex items-center justify-center text-blue-300 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-white truncate">
                      {state.name}
                    </div>
                    <div className="mt-0.5 text-sm text-pink-300 font-medium truncate">
                      {state.capital}
                    </div>
                    <div className="mt-1 text-xs text-blue-200/60 truncate">
                      {state.kind} · {getDistrictCountForState(state.id)} districts
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredDistricts.map((district) => (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => setSelected({ kind: 'india-district', item: district })}
                  className="text-left p-4 rounded-2xl bg-[#101833] hover:bg-[#162044] border border-blue-200/15 hover:border-pink-400/40 transition-colors flex items-center gap-3.5 min-h-[80px] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-300/20 flex items-center justify-center text-pink-300 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-white truncate">
                      {district.name}
                    </div>
                    <div className="mt-0.5 text-sm text-blue-200/80 truncate">
                      {district.headquarters ? `HQ: ${district.headquarters}` : district.stateName}
                    </div>
                    <div className="mt-1 text-xs text-blue-200/60 truncate">
                      {district.zone
                        ? `${district.zone} Tamil Nadu`
                        : `${getIndianStateById(district.stateId)?.zone ?? 'India'} Zone`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Detail Modal with Interactive Zoomable Map */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040714]/80 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="atlas-detail-title"
        >
          <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl bg-[#101833] border border-blue-200/15 p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {selected.kind === 'world' && (
                  <FlagGraphic
                    isoAlpha2={selected.item.isoAlpha2}
                    alt={`Flag of ${selected.item.name}`}
                    className="w-20 aspect-[4/3] rounded-lg shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 id="atlas-detail-title" className="text-xl font-bold text-white truncate">
                    {selected.item.name}
                  </h3>
                  {selected.kind === 'world' && (
                    <p className="mt-0.5 text-sm text-blue-200/75">
                      Capital: <span className="text-pink-300 font-semibold">{selected.item.capital}</span> · {selected.item.continent}
                    </p>
                  )}
                  {selected.kind === 'india' && (
                    <p className="mt-0.5 text-sm text-blue-200/75">
                      Capital: <span className="text-pink-300 font-semibold">{selected.item.capital}</span> · {selected.item.kind} · {selected.item.zone} India
                    </p>
                  )}
                  {selected.kind === 'india-district' && (
                    <p className="mt-0.5 text-sm text-blue-200/75">
                      {selected.item.headquarters ? (
                        <>
                          Headquarters: <span className="text-pink-300 font-semibold">{selected.item.headquarters}</span> · {selected.item.zone} Tamil Nadu
                        </>
                      ) : (
                        <>
                          State: <span className="text-pink-300 font-semibold">{selected.item.stateName}</span>
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={`Close ${selected.item.name} details`}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-blue-200/70 hover:text-white hover:bg-white/5 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selected.kind === 'world' && (
              <div className="mt-3 text-xs text-blue-200/70">
                Notable cities: <span className="text-slate-200">{selected.item.cities.join(' · ')}</span>
              </div>
            )}

            <div className="mt-4">
              {selected.kind === 'world' ? (
                <ContinentMap
                  mode="continent"
                  continent={selected.item.continent}
                  targetCountryId={selected.item.id}
                  revealed
                  targetName={selected.item.name}
                />
              ) : selected.kind === 'india' ? (
                <ContinentMap
                  mode="india"
                  targetCountryId={selected.item.id}
                  revealed
                  targetName={selected.item.name}
                />
              ) : (
                <ContinentMap
                  mode="india-district"
                  stateId={selected.item.stateId}
                  targetCountryId={selected.item.id}
                  revealed
                  targetName={selected.item.name}
                />
              )}
            </div>

            {selected.kind === 'india' && getDistrictCountForState(selected.item.id) > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const stId = selected.item.id;
                    setSelected(null);
                    handleDrillIntoStateDistricts(stId);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-semibold transition-colors min-h-[40px] cursor-pointer"
                >
                  Explore {selected.item.name} Districts ({getDistrictCountForState(selected.item.id)})
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
