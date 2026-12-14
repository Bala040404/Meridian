import { CONTINENTS, COUNTRIES, type Continent, type CountryEntry } from '../data/countries';
import {
  ALL_INDIAN_DISTRICTS,
  INDIA_ZONES,
  INDIAN_STATES,
  INDIAN_STATES_SORTED,
  TAMIL_NADU_DISTRICTS,
  TN_ZONES,
  getDistrictCountForState,
  getDistrictsForState,
  getIndianStateById,
  type IndianDistrictEntry,
  type IndianStateEntry,
  type TamilNaduDistrictEntry,
} from '../data/india';

export type QuizSection =
  | 'capitals'
  | 'map'
  | 'cities'
  | 'flags'
  | 'india-capitals'
  | 'india-map'
  | 'tn-districts'
  | 'india-districts';

export type AppTab = QuizSection | 'learn';
export type QuizPlayMode = 'identify' | 'locate';
export type ContinentFilter = 'All' | Continent;
export type IndiaFilter = '28 States' | 'All (States & UTs)' | (typeof INDIA_ZONES)[number];
export type TamilNaduFilter = 'All' | (typeof TN_ZONES)[number];
export type SectionFilter = string;
export type QuestionStatus = 'unanswered' | 'answered' | 'revealed';

export function supportsLocateMode(section: QuizSection): boolean {
  return section !== 'capitals' && section !== 'india-capitals';
}

export interface QuizQuestion {
  id: string;
  section: QuizSection;
  prompt: string;
  subjectLabel: string;
  subLabel?: string;
  targetId: string;
  targetCountry?: CountryEntry;
  targetState?: IndianStateEntry;
  targetDistrict?: TamilNaduDistrictEntry;
  targetIndianDistrict?: IndianDistrictEntry;
  cityName?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizRoundState {
  section: QuizSection;
  playMode: QuizPlayMode;
  filter: SectionFilter;
  questions: QuizQuestion[];
  currentIndex: number;
  status: QuestionStatus;
  selectedOption: string | null;
  selectedRegionId: string | null;
  selectedRegionName: string | null;
  correctCount: number;
  revealedCount: number;
  streak: number;
  bestStreak: number;
  finished: boolean;
}

export function getQuizDistrictStates(): IndianStateEntry[] {
  return INDIAN_STATES_SORTED.filter((s) => getDistrictCountForState(s.id) >= 2);
}

export function getFiltersForSection(section: QuizSection): SectionFilter[] {
  if (section === 'india-capitals' || section === 'india-map') {
    return ['28 States', 'All (States & UTs)', ...INDIA_ZONES];
  }
  if (section === 'tn-districts') {
    return ['All', ...TN_ZONES];
  }
  if (section === 'india-districts') {
    return ['All India', ...getQuizDistrictStates().map((s) => s.id)];
  }
  return ['All', ...CONTINENTS];
}

export function getDefaultFilterForSection(section: QuizSection): SectionFilter {
  if (section === 'india-capitals' || section === 'india-map') {
    return '28 States';
  }
  if (section === 'india-districts') {
    return 'All India';
  }
  return 'All';
}

export function formatFilterLabel(section: QuizSection, filter: SectionFilter): string {
  if (section === 'india-districts') {
    if (filter === 'All India' || filter === 'All') return 'All India';
    return getIndianStateById(filter)?.name ?? filter;
  }
  return filter;
}

export function getQuestionPrompt(question: QuizQuestion, playMode: QuizPlayMode): string {
  if (playMode !== 'locate' || !supportsLocateMode(question.section)) {
    return question.prompt;
  }

  switch (question.section) {
    case 'map':
      return `Locate ${question.targetCountry?.name ?? question.correctAnswer} on the ${question.targetCountry?.continent ?? question.subjectLabel} map`;
    case 'india-map':
      return `Locate ${question.targetState?.name ?? question.correctAnswer} on the India map`;
    case 'tn-districts':
      return `Locate ${question.targetDistrict?.name ?? question.correctAnswer} on the Tamil Nadu map`;
    case 'india-districts':
      return `Locate ${question.targetIndianDistrict?.name ?? question.correctAnswer} on the ${question.targetIndianDistrict?.stateName ?? question.subjectLabel} map`;
    case 'cities':
      return `Click the country containing ${question.cityName ?? question.subjectLabel} on the ${question.targetCountry?.continent ?? 'continent'} map`;
    case 'flags':
      return `Locate this flag's country on the ${question.targetCountry?.continent ?? question.subjectLabel} map`;
    default:
      return question.prompt;
  }
}

export function shuffleWithRng<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getPoolForContinent(
  continent: ContinentFilter,
  source: readonly CountryEntry[] = COUNTRIES
): CountryEntry[] {
  if (continent === 'All') {
    return [...source];
  }
  return source.filter((country) => country.continent === continent);
}

export function getPoolForIndia(
  filter: SectionFilter,
  source: readonly IndianStateEntry[] = INDIAN_STATES
): IndianStateEntry[] {
  if (filter === 'All (States & UTs)') {
    return [...source];
  }
  if (filter === '28 States' || filter === 'All') {
    return source.filter((s) => s.kind === 'State');
  }
  return source.filter((s) => s.kind === 'State' && s.zone === filter);
}

export function getPoolForTamilNadu(
  filter: SectionFilter,
  source: readonly TamilNaduDistrictEntry[] = TAMIL_NADU_DISTRICTS
): TamilNaduDistrictEntry[] {
  if (filter === 'All') {
    return [...source];
  }
  return source.filter((d) => d.zone === filter);
}

export function getPoolForAllIndianDistricts(
  filter: SectionFilter,
  source: readonly IndianDistrictEntry[] = ALL_INDIAN_DISTRICTS
): IndianDistrictEntry[] {
  if (!filter || filter === 'All India' || filter === 'All') {
    return [...source];
  }
  const byId = getDistrictsForState(filter);
  if (byId.length > 0 && source === ALL_INDIAN_DISTRICTS) {
    return byId;
  }
  return source.filter((d) => d.stateId === filter || d.stateName === filter);
}

function buildGenericOptions<T extends { id: string }>(
  target: T,
  preferredPool: readonly T[],
  fallbackPool: readonly T[],
  extractor: (item: T) => string,
  rng: () => number
): string[] {
  const correctValue = extractor(target);
  const preferred = shuffleWithRng(
    preferredPool.filter((c) => c.id !== target.id && extractor(c) !== correctValue),
    rng
  );
  const fallback = shuffleWithRng(
    fallbackPool.filter((c) => c.id !== target.id && extractor(c) !== correctValue),
    rng
  );

  const distractors: string[] = [];
  const seen = new Set<string>([correctValue]);

  for (const candidate of [...preferred, ...fallback]) {
    const val = extractor(candidate);
    if (!seen.has(val)) {
      seen.add(val);
      distractors.push(val);
      if (distractors.length === 3) break;
    }
  }

  return shuffleWithRng([correctValue, ...distractors], rng);
}

export function generateDeck(
  section: QuizSection,
  filter: SectionFilter = getDefaultFilterForSection(section),
  count = 10,
  rng: () => number = Math.random
): QuizQuestion[] {
  if (section === 'india-capitals' || section === 'india-map') {
    const pool = getPoolForIndia(filter, INDIAN_STATES);
    const selected = shuffleWithRng(pool, rng).slice(0, Math.min(count, pool.length));
    return selected.map((state, idx) => {
      const sameZone = INDIAN_STATES.filter((s) => s.zone === state.zone && s.kind === state.kind);
      if (section === 'india-capitals') {
        const options = buildGenericOptions(state, sameZone, INDIAN_STATES, (s) => s.capital, rng);
        return {
          id: `${section}-${state.id}-${idx}`,
          section,
          prompt: `What is the capital of ${state.name}?`,
          subjectLabel: state.name,
          subLabel: `${state.kind} · ${state.zone} India`,
          targetId: state.id,
          targetState: state,
          options,
          correctAnswer: state.capital,
          explanation: `${state.capital} is the capital of ${state.name} (${state.zone} India)`,
        };
      }

      const options = buildGenericOptions(state, sameZone, INDIAN_STATES, (s) => s.name, rng);
      return {
        id: `${section}-${state.id}-${idx}`,
        section,
        prompt: `Which ${state.kind === 'Union Territory' ? 'state or territory' : 'Indian state'} is highlighted on the map?`,
        subjectLabel: 'India',
        targetId: state.id,
        targetState: state,
        options,
        correctAnswer: state.name,
        explanation: `${state.name} · Capital: ${state.capital} · ${state.zone} India`,
      };
    });
  }

  if (section === 'tn-districts') {
    const pool = getPoolForTamilNadu(filter, TAMIL_NADU_DISTRICTS);
    const selected = shuffleWithRng(pool, rng).slice(0, Math.min(count, pool.length));
    return selected.map((district, idx) => {
      const sameZone = TAMIL_NADU_DISTRICTS.filter((d) => d.zone === district.zone);
      const options = buildGenericOptions(
        district,
        sameZone,
        TAMIL_NADU_DISTRICTS,
        (d) => d.name,
        rng
      );
      return {
        id: `${section}-${district.id}-${idx}`,
        section,
        prompt: 'Which district of Tamil Nadu is highlighted on the map?',
        subjectLabel: 'Tamil Nadu',
        targetId: district.id,
        targetDistrict: district,
        options,
        correctAnswer: district.name,
        explanation: `${district.name} district · HQ: ${district.headquarters} · ${district.zone} Tamil Nadu`,
      };
    });
  }

  if (section === 'india-districts') {
    const pool = getPoolForAllIndianDistricts(filter, ALL_INDIAN_DISTRICTS);
    const selected = shuffleWithRng(pool, rng).slice(0, Math.min(count, pool.length));
    return selected.map((district, idx) => {
      const sameState = getDistrictsForState(district.stateId);
      const options = buildGenericOptions(
        district,
        sameState,
        ALL_INDIAN_DISTRICTS,
        (d) => d.name,
        rng
      );
      const parentState = getIndianStateById(district.stateId);
      const zonePart =
        district.headquarters && district.zone
          ? `HQ: ${district.headquarters} · ${district.zone} Tamil Nadu`
          : parentState
            ? `${district.stateName} · ${parentState.zone} India`
            : district.stateName;

      return {
        id: `${section}-${district.id}-${idx}`,
        section,
        prompt: `Which district of ${district.stateName} is highlighted on the map?`,
        subjectLabel: district.stateName,
        targetId: district.id,
        targetIndianDistrict: district,
        options,
        correctAnswer: district.name,
        explanation: `${district.name} · ${zonePart}`,
      };
    });
  }

  // World Sections (capitals, map, cities, flags)
  const continentFilter: ContinentFilter = CONTINENTS.includes(filter as Continent)
    ? (filter as Continent)
    : 'All';
  const pool = getPoolForContinent(continentFilter, COUNTRIES);
  const selectedCountries = shuffleWithRng(pool, rng).slice(0, Math.min(count, pool.length));

  return selectedCountries.map((country, idx) => {
    const sameContinent = COUNTRIES.filter((c) => c.continent === country.continent);

    if (section === 'capitals') {
      const options = buildGenericOptions(country, sameContinent, COUNTRIES, (c) => c.capital, rng);
      return {
        id: `${section}-${country.id}-${idx}`,
        section,
        prompt: `What is the capital of ${country.name}?`,
        subjectLabel: country.name,
        subLabel: country.continent,
        targetId: country.id,
        targetCountry: country,
        options,
        correctAnswer: country.capital,
        explanation: `${country.capital} is the capital of ${country.name} · ${country.continent}`,
      };
    }

    if (section === 'map') {
      const options = buildGenericOptions(country, sameContinent, COUNTRIES, (c) => c.name, rng);
      return {
        id: `${section}-${country.id}-${idx}`,
        section,
        prompt: `Which country is highlighted on the ${country.continent} map?`,
        subjectLabel: country.continent,
        targetId: country.id,
        targetCountry: country,
        options,
        correctAnswer: country.name,
        explanation: `${country.name} · Capital: ${country.capital} · ${country.continent}`,
      };
    }

    if (section === 'cities') {
      const city = country.cities[Math.floor(rng() * country.cities.length)] ?? country.capital;
      const options = buildGenericOptions(country, sameContinent, COUNTRIES, (c) => c.name, rng);
      return {
        id: `${section}-${country.id}-${idx}`,
        section,
        prompt: `Which country is ${city} located in?`,
        subjectLabel: city,
        subLabel: `Major city · ${country.continent}`,
        cityName: city,
        targetId: country.id,
        targetCountry: country,
        options,
        correctAnswer: country.name,
        explanation: `${city} is a major city in ${country.name} (Capital: ${country.capital})`,
      };
    }

    // flags
    const options = buildGenericOptions(country, sameContinent, COUNTRIES, (c) => c.name, rng);
    return {
      id: `${section}-${country.id}-${idx}`,
      section,
      prompt: 'Which country does this flag belong to?',
      subjectLabel: country.continent,
      targetId: country.id,
      targetCountry: country,
      options,
      correctAnswer: country.name,
      explanation: `Flag of ${country.name} · Capital: ${country.capital} · ${country.continent}`,
    };
  });
}

export function createRoundState(
  section: QuizSection,
  filter: SectionFilter = getDefaultFilterForSection(section),
  count = 10,
  rng: () => number = Math.random,
  playMode: QuizPlayMode = 'identify'
): QuizRoundState {
  const effectivePlayMode: QuizPlayMode = supportsLocateMode(section) ? playMode : 'identify';
  return {
    section,
    playMode: effectivePlayMode,
    filter,
    questions: generateDeck(section, filter, count, rng),
    currentIndex: 0,
    status: 'unanswered',
    selectedOption: null,
    selectedRegionId: null,
    selectedRegionName: null,
    correctCount: 0,
    revealedCount: 0,
    streak: 0,
    bestStreak: 0,
    finished: false,
  };
}

export function submitAnswer(state: QuizRoundState, option: string): QuizRoundState {
  if (state.finished || state.status !== 'unanswered') {
    return state;
  }
  const current = state.questions[state.currentIndex];
  if (!current) return state;

  const isCorrect = option === current.correctAnswer;
  const nextStreak = isCorrect ? state.streak + 1 : 0;

  return {
    ...state,
    status: 'answered',
    selectedOption: option,
    selectedRegionId: null,
    selectedRegionName: null,
    correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
  };
}

export function submitMapSelection(
  state: QuizRoundState,
  regionId: string,
  regionName?: string
): QuizRoundState {
  if (state.finished || state.status !== 'unanswered' || state.playMode !== 'locate') {
    return state;
  }
  const current = state.questions[state.currentIndex];
  if (!current) return state;

  const isCorrect = regionId === current.targetId;
  const nextStreak = isCorrect ? state.streak + 1 : 0;
  const displayName = regionName?.trim() || regionId;

  return {
    ...state,
    status: 'answered',
    selectedOption: isCorrect ? current.correctAnswer : displayName,
    selectedRegionId: regionId,
    selectedRegionName: displayName,
    correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
  };
}

export function revealAnswer(state: QuizRoundState): QuizRoundState {
  if (state.finished || state.status !== 'unanswered') {
    return state;
  }
  return {
    ...state,
    status: 'revealed',
    selectedOption: null,
    selectedRegionId: null,
    selectedRegionName: null,
    revealedCount: state.revealedCount + 1,
    streak: 0,
  };
}

export function advanceQuestion(state: QuizRoundState): QuizRoundState {
  if (state.finished || state.status === 'unanswered') {
    return state;
  }
  if (state.currentIndex + 1 >= state.questions.length) {
    return {
      ...state,
      finished: true,
    };
  }
  return {
    ...state,
    currentIndex: state.currentIndex + 1,
    status: 'unanswered',
    selectedOption: null,
    selectedRegionId: null,
    selectedRegionName: null,
  };
}

export function filterAtlasCountries(
  countries: readonly CountryEntry[],
  continent: ContinentFilter,
  query: string
): CountryEntry[] {
  const q = query.trim().toLowerCase();
  return countries.filter((country) => {
    if (continent !== 'All' && country.continent !== continent) {
      return false;
    }
    if (!q) return true;
    return (
      country.name.toLowerCase().includes(q) ||
      country.capital.toLowerCase().includes(q) ||
      country.continent.toLowerCase().includes(q) ||
      country.cities.some((city) => city.toLowerCase().includes(q))
    );
  });
}

export function filterIndianStates(
  states: readonly IndianStateEntry[],
  filter: SectionFilter,
  query: string
): IndianStateEntry[] {
  const q = query.trim().toLowerCase();
  return getPoolForIndia(filter, states).filter((state) => {
    if (!q) return true;
    return (
      state.name.toLowerCase().includes(q) ||
      state.capital.toLowerCase().includes(q) ||
      state.zone.toLowerCase().includes(q)
    );
  });
}

export function filterTamilNaduDistricts(
  districts: readonly TamilNaduDistrictEntry[],
  filter: SectionFilter,
  query: string
): TamilNaduDistrictEntry[] {
  const q = query.trim().toLowerCase();
  return getPoolForTamilNadu(filter, districts).filter((d) => {
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.headquarters.toLowerCase().includes(q) ||
      d.zone.toLowerCase().includes(q)
    );
  });
}

export function filterAllIndianDistricts(
  stateIdOrAll: string,
  tnZoneFilter: SectionFilter,
  query: string,
  source: readonly IndianDistrictEntry[] = ALL_INDIAN_DISTRICTS
): IndianDistrictEntry[] {
  const q = query.trim().toLowerCase();
  const base = getPoolForAllIndianDistricts(stateIdOrAll, source);
  return base.filter((d) => {
    if (stateIdOrAll === '33' && tnZoneFilter !== 'All' && d.zone !== tnZoneFilter) {
      return false;
    }
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.stateName.toLowerCase().includes(q) ||
      (d.headquarters ? d.headquarters.toLowerCase().includes(q) : false) ||
      (d.zone ? d.zone.toLowerCase().includes(q) : false)
    );
  });
}
