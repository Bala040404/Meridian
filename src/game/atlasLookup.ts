import { COUNTRIES, type CountryEntry } from '../data/countries';
import {
  ALL_INDIAN_DISTRICTS,
  INDIAN_STATES,
  getDistrictCountForState,
  type IndianDistrictEntry,
  type IndianStateEntry,
} from '../data/india';

export type AtlasMapKind = 'world' | 'india' | 'tamil-nadu' | 'india-district';

export type IdentifiedRegion =
  | {
      kind: 'world';
      id: string;
      name: string;
      country: CountryEntry | null;
      subtitle: string;
    }
  | {
      kind: 'india';
      id: string;
      name: string;
      state: IndianStateEntry | null;
      districtCount: number;
      subtitle: string;
    }
  | {
      kind: 'india-district';
      id: string;
      name: string;
      district: IndianDistrictEntry | null;
      stateId: string;
      stateName: string;
      subtitle: string;
    };

const COUNTRY_BY_ID = new Map(COUNTRIES.map((c) => [c.id, c]));
const STATE_BY_ID = new Map(INDIAN_STATES.map((s) => [s.id, s]));
const DISTRICT_BY_ID = new Map(ALL_INDIAN_DISTRICTS.map((d) => [d.id, d]));

export function resolveIdentifiedRegion(
  kind: AtlasMapKind,
  id: string,
  fallbackName?: string,
  contextStateId?: string
): IdentifiedRegion {
  if (kind === 'world') {
    const country = COUNTRY_BY_ID.get(id) ?? null;
    if (country) {
      return {
        kind: 'world',
        id,
        name: country.name,
        country,
        subtitle: `Capital: ${country.capital} · ${country.continent}`,
      };
    }
    return {
      kind: 'world',
      id,
      name: fallbackName?.trim() || `Region #${id}`,
      country: null,
      subtitle: 'Territory / Sovereign Region · Natural Earth',
    };
  }

  if (kind === 'india') {
    const state = STATE_BY_ID.get(id) ?? null;
    const districtCount = getDistrictCountForState(id);
    if (state) {
      const distPart = districtCount > 0 ? ` · ${districtCount} ${districtCount === 1 ? 'district' : 'districts'}` : '';
      return {
        kind: 'india',
        id,
        name: state.name,
        state,
        districtCount,
        subtitle: `Capital: ${state.capital} · ${state.kind} · ${state.zone} India${distPart}`,
      };
    }
    return {
      kind: 'india',
      id,
      name: fallbackName?.trim() || `Region #${id}`,
      state: null,
      districtCount,
      subtitle: 'India Administrative Region',
    };
  }

  const district = DISTRICT_BY_ID.get(id) ?? null;
  if (district) {
    const parentState = STATE_BY_ID.get(district.stateId);
    const subtitle =
      district.headquarters && district.zone
        ? `HQ: ${district.headquarters} · ${district.zone} Tamil Nadu`
        : parentState
          ? `${district.stateName} · ${parentState.zone} India`
          : district.stateName;

    return {
      kind: 'india-district',
      id,
      name: district.name,
      district,
      stateId: district.stateId,
      stateName: district.stateName,
      subtitle,
    };
  }

  const parentState = contextStateId ? STATE_BY_ID.get(contextStateId) : undefined;
  return {
    kind: 'india-district',
    id,
    name: fallbackName?.trim() || `District #${id}`,
    district: null,
    stateId: contextStateId ?? '',
    stateName: parentState?.name ?? 'India',
    subtitle: parentState ? `${parentState.name} · ${parentState.zone} India` : 'Indian District',
  };
}
