import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import worldAtlas from 'world-atlas/countries-110m.json';
import indiaStatesGeo from '../data/india-states.json';
import tnDistrictsGeo from '../data/tamil-nadu-districts.json';
import { COUNTRIES, CONTINENTS } from '../data/countries';
import {
  ALL_INDIAN_DISTRICTS,
  INDIAN_STATES,
  TAMIL_NADU_DISTRICTS,
  getDistrictCountForState,
} from '../data/india';
import {
  advanceQuestion,
  createRoundState,
  filterAllIndianDistricts,
  filterAtlasCountries,
  filterIndianStates,
  filterTamilNaduDistricts,
  generateDeck,
  getQuestionPrompt,
  revealAnswer,
  submitAnswer,
  submitMapSelection,
  supportsLocateMode,
} from './quizEngine';

function makeSeededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

test('every country maps to a valid world-atlas 110m geometry and local flag SVG', () => {
  const geometries = (worldAtlas as { objects: { countries: { geometries: Array<{ id?: string }> } } })
    .objects.countries.geometries;
  const worldIds = new Set(geometries.map((g) => g.id).filter(Boolean));
  const seenIds = new Set<string>();

  for (const country of COUNTRIES) {
    assert.ok(worldIds.has(country.id), `Missing world-atlas geometry for ${country.name} (${country.id})`);
    assert.ok(!seenIds.has(country.id), `Duplicate country ID ${country.id}`);
    seenIds.add(country.id);

    const flagPath = path.resolve(process.cwd(), 'public/flags', `${country.isoAlpha2}.svg`);
    assert.ok(fs.existsSync(flagPath), `Missing flag SVG for ${country.name}: ${flagPath}`);
    assert.ok(country.cities.length >= 2, `Expected >=2 cities for ${country.name}`);
  }
});

test('every Indian state/UT and all 754 Indian districts map to valid local GeoJSON polygons', () => {
  const indiaIds = new Set(
    (indiaStatesGeo as { features: Array<{ id?: string }> }).features.map((f) => String(f.id))
  );
  const statesOnly = INDIAN_STATES.filter((s) => s.kind === 'State');
  assert.equal(statesOnly.length, 28);
  for (const state of INDIAN_STATES) {
    assert.ok(indiaIds.has(state.id), `Missing India GeoJSON geometry for ${state.name} (${state.id})`);
    const stateFile = path.resolve(process.cwd(), 'public/india-districts', `${state.id}.json`);
    assert.ok(fs.existsSync(stateFile), `Missing district GeoJSON for ${state.name}: ${stateFile}`);
    const parsed = JSON.parse(fs.readFileSync(stateFile, 'utf8')) as {
      features: Array<{ id?: string }>;
    };
    assert.ok(parsed.features.length >= 1, `Empty features in ${state.id}.json`);
    assert.equal(parsed.features.length, getDistrictCountForState(state.id));
  }

  const tnIds = new Set(
    (tnDistrictsGeo as { features: Array<{ id?: string }> }).features.map((f) => String(f.id))
  );
  assert.equal(TAMIL_NADU_DISTRICTS.length, 38);
  for (const district of TAMIL_NADU_DISTRICTS) {
    assert.ok(tnIds.has(district.id), `Missing TN GeoJSON geometry for ${district.name} (${district.id})`);
  }

  assert.ok(ALL_INDIAN_DISTRICTS.length >= 750);
});

test('all 8 quiz sections generate valid 4-option questions without duplicates', () => {
  const sections = [
    'capitals',
    'map',
    'cities',
    'flags',
    'india-capitals',
    'india-map',
    'tn-districts',
    'india-districts',
  ] as const;
  const byName = new Map(COUNTRIES.map((c) => [c.name, c]));

  for (const section of sections) {
    const deck = generateDeck(section, undefined, 10, makeSeededRng(101));
    assert.equal(deck.length, 10);
    for (const q of deck) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.correctAnswer), `Correct answer missing in options for ${q.id}`);
      if (section === 'map' && q.targetCountry) {
        for (const opt of q.options) {
          assert.equal(
            byName.get(opt)?.continent,
            q.targetCountry.continent,
            `Expected same-continent distractor for ${q.targetCountry.name}, got ${opt}`
          );
        }
      }
      if ((section === 'india-capitals' || section === 'india-map') && q.targetState) {
        assert.equal(q.targetState.kind, 'State');
      }
    }
  }

  // Specific Indian state district deck (Karnataka = '29') and small state fallback (Goa = '30')
  const kaDeck = generateDeck('india-districts', '29', 10, makeSeededRng(11));
  assert.equal(kaDeck.length, 10);
  for (const q of kaDeck) {
    assert.equal(q.targetIndianDistrict?.stateId, '29');
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
  }

  const goaDeck = generateDeck('india-districts', '30', 10, makeSeededRng(12));
  assert.equal(goaDeck.length, 2);
  for (const q of goaDeck) {
    assert.equal(q.targetIndianDistrict?.stateId, '30');
    assert.equal(q.options.length, 4);
  }
});

test('continent filters restrict questions to that continent', () => {
  for (const continent of CONTINENTS) {
    const deck = generateDeck('map', continent, 10, makeSeededRng(7));
    assert.ok(deck.length >= 5, `Expected >=5 countries for ${continent}`);
    for (const q of deck) {
      assert.equal(q.targetCountry?.continent, continent);
      assert.equal(q.options.length, 4);
    }
  }
});

test('answering, revealing, and advancing round state machine works cleanly', () => {
  let state = createRoundState('tn-districts', 'All', 3, makeSeededRng(5));
  assert.equal(state.finished, false);
  assert.equal(state.currentIndex, 0);

  const q1 = state.questions[0];
  state = submitAnswer(state, q1.correctAnswer);
  assert.equal(state.status, 'answered');
  assert.equal(state.correctCount, 1);
  assert.equal(state.streak, 1);

  state = advanceQuestion(state);
  assert.equal(state.currentIndex, 1);
  assert.equal(state.status, 'unanswered');

  state = revealAnswer(state);
  assert.equal(state.status, 'revealed');
  assert.equal(state.revealedCount, 1);
  assert.equal(state.streak, 0);
  assert.equal(state.correctCount, 1);

  state = submitAnswer(state, state.questions[1].correctAnswer);
  assert.equal(state.correctCount, 1);

  state = advanceQuestion(state);
  const q3 = state.questions[2];
  const wrongOption = q3.options.find((o) => o !== q3.correctAnswer)!;
  state = submitAnswer(state, wrongOption);
  assert.equal(state.correctCount, 1);
  assert.equal(state.bestStreak, 1);

  state = advanceQuestion(state);
  assert.equal(state.finished, true);
});

test('atlas filters match world countries, Indian states, Tamil Nadu and all-India districts', () => {
  const byCountry = filterAtlasCountries(COUNTRIES, 'All', 'japan');
  assert.equal(byCountry.length, 1);
  assert.equal(byCountry[0].capital, 'Tokyo');

  const byCity = filterAtlasCountries(COUNTRIES, 'Europe', 'barcelona');
  assert.equal(byCity.length, 1);
  assert.equal(byCity[0].name, 'Spain');

  const byState = filterIndianStates(INDIAN_STATES, '28 States', 'bengaluru');
  assert.equal(byState.length, 1);
  assert.equal(byState[0].name, 'Karnataka');

  const byDistrict = filterTamilNaduDistricts(TAMIL_NADU_DISTRICTS, 'Southern', 'madurai');
  assert.equal(byDistrict.length, 1);
  assert.equal(byDistrict[0].name, 'Madurai');

  const byAllIndia = filterAllIndianDistricts('All India', 'All', 'eranakulam');
  assert.equal(byAllIndia.length, 0);
  const byKochi = filterAllIndianDistricts('32', 'All', 'ernakulam');
  assert.equal(byKochi.length, 1);
  assert.equal(byKochi[0].stateName, 'Kerala');
});

test('locate mode supports countries, states, districts, cities, flags and excludes capitals', () => {
  assert.equal(supportsLocateMode('capitals'), false);
  assert.equal(supportsLocateMode('india-capitals'), false);
  assert.equal(supportsLocateMode('map'), true);
  assert.equal(supportsLocateMode('india-map'), true);
  assert.equal(supportsLocateMode('tn-districts'), true);
  assert.equal(supportsLocateMode('india-districts'), true);
  assert.equal(supportsLocateMode('cities'), true);
  assert.equal(supportsLocateMode('flags'), true);

  const capRound = createRoundState('capitals', 'All', 5, makeSeededRng(1), 'locate');
  assert.equal(capRound.playMode, 'identify');

  const inCapRound = createRoundState('india-capitals', '28 States', 5, makeSeededRng(1), 'locate');
  assert.equal(inCapRound.playMode, 'identify');

  let round = createRoundState('india-map', '28 States', 3, makeSeededRng(9), 'locate');
  assert.equal(round.playMode, 'locate');

  const q1 = round.questions[0];
  assert.match(getQuestionPrompt(q1, 'locate'), /^Locate .+ on the India map$/);
  round = submitMapSelection(round, q1.targetId, q1.correctAnswer);
  assert.equal(round.status, 'answered');
  assert.equal(round.correctCount, 1);
  assert.equal(round.selectedRegionId, q1.targetId);

  round = advanceQuestion(round);
  assert.equal(round.status, 'unanswered');
  assert.equal(round.selectedRegionId, null);

  const q2 = round.questions[1];
  round = submitMapSelection(round, '999', 'Wrong State');
  assert.equal(round.status, 'answered');
  assert.equal(round.correctCount, 1);
  assert.equal(round.selectedRegionId, '999');
  assert.equal(round.selectedRegionName, 'Wrong State');

  round = advanceQuestion(round);
  round = revealAnswer(round);
  assert.equal(round.status, 'revealed');
  assert.equal(round.revealedCount, 1);

  const districtRound = createRoundState('india-districts', '29', 2, makeSeededRng(3), 'locate');
  assert.match(
    getQuestionPrompt(districtRound.questions[0], 'locate'),
    /^Locate .+ on the Karnataka map$/
  );
});
