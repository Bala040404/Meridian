import test from 'node:test';
import assert from 'node:assert/strict';
import { clampTransform, panTransform, zoomAroundPoint } from './mapViewport';

test('clampTransform resets translation at 1x and bounds pan when zoomed', () => {
  assert.deepEqual(clampTransform({ zoom: 0.5, tx: -50, ty: 20 }, 640, 330), {
    zoom: 1,
    tx: 0,
    ty: 0,
  });

  const zoomed = clampTransform({ zoom: 2, tx: -900, ty: 100 }, 640, 330);
  assert.equal(zoomed.zoom, 2);
  assert.equal(zoomed.tx, -640);
  assert.equal(zoomed.ty, 0);
});

test('zoomAroundPoint preserves the pivot coordinate on the map', () => {
  const initial = { zoom: 1, tx: 0, ty: 0 };
  const pivotX = 320;
  const pivotY = 165;
  const zoomed = zoomAroundPoint(initial, 2, pivotX, pivotY, 640, 330);
  assert.equal(zoomed.zoom, 2);
  assert.equal(zoomed.tx, -320);
  assert.equal(zoomed.ty, -165);
});

test('panTransform shifts viewport safely within map bounds', () => {
  const start = { zoom: 2, tx: -200, ty: -100 };
  const panned = panTransform(start, 50, -30, 640, 330);
  assert.deepEqual(panned, { zoom: 2, tx: -150, ty: -130 });
});
