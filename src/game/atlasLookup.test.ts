import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { INDIAN_STATES } from '../data/india';
import { resolveIdentifiedRegion } from './atlasLookup';

test('resolveIdentifiedRegion resolves curated world countries and fallback territories', () => {
  const india = resolveIdentifiedRegion('world', '356', 'India');
  assert.equal(india.kind, 'world');
  assert.equal(india.name, 'India');
  assert.ok(india.country);
  assert.equal(india.country.capital, 'New Delhi');

  const greenland = resolveIdentifiedRegion('world', '304', 'Greenland');
  assert.equal(greenland.kind, 'world');
  assert.equal(greenland.name, 'Greenland');
  assert.equal(greenland.country, null);
  assert.match(greenland.subtitle, /Natural Earth/);
});

test('resolveIdentifiedRegion resolves every feature in India and all 37 state district GeoJSONs', () => {
  const indiaGeo = JSON.parse(
    readFileSync(path.join(process.cwd(), 'src/data/india-states.json'), 'utf8')
  ) as { features: Array<{ id: string; properties?: { name?: string } }> };

  for (const feat of indiaGeo.features) {
    const resolved = resolveIdentifiedRegion('india', String(feat.id), feat.properties?.name);
    assert.equal(resolved.kind, 'india');
    assert.ok(resolved.state, `Missing Indian state metadata for ${feat.id}`);
    assert.ok(resolved.name.length > 0);
    assert.ok(resolved.districtCount >= 1);
  }

  for (const st of INDIAN_STATES) {
    const distGeo = JSON.parse(
      readFileSync(path.join(process.cwd(), 'public/india-districts', `${st.id}.json`), 'utf8')
    ) as { features: Array<{ id: string; properties?: { name?: string } }> };

    for (const feat of distGeo.features) {
      const resolved = resolveIdentifiedRegion(
        'india-district',
        String(feat.id),
        feat.properties?.name,
        st.id
      );
      assert.equal(resolved.kind, 'india-district');
      assert.ok(resolved.district, `Missing district metadata for ${st.name} ${feat.id}`);
      assert.equal(resolved.stateId, st.id);
      assert.ok(resolved.name.length > 0);
    }
  }
});
