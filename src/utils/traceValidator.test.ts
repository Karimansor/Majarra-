import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TRACE_THRESHOLDS,
  dilateGrid,
  downsampleAlphaToGrid,
  evaluateTraceGrids,
} from './traceValidator';

const G = DEFAULT_TRACE_THRESHOLDS.gridSize; // 125

function makeBlankGrid(gridSize = G): Uint8Array {
  return new Uint8Array(gridSize * gridSize);
}

function drawRect(grid: Uint8Array, gridSize: number, x0: number, y0: number, x1: number, y1: number) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
        grid[y * gridSize + x] = 1;
      }
    }
  }
}

function makeSampleAlif(gridSize = G): Uint8Array {
  const g = makeBlankGrid(gridSize);
  // Crisp slender vertical stem
  drawRect(g, gridSize, 58, 34, 66, 102);
  // Hamza on top
  drawRect(g, gridSize, 53, 14, 71, 25);
  return g;
}

function makeSampleZero(gridSize = G): Uint8Array {
  const g = makeBlankGrid(gridSize);
  // Hollow ring centered at (62, 62) with wide open middle
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const dx = (x - 62) / 28;
      const dy = (y - 62) / 40;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= 0.72 && d <= 1.0) {
        g[y * gridSize + x] = 1;
      }
    }
  }
  return g;
}

test('default thresholds enforce 125x125 grid and 80% coverage & accuracy', () => {
  assert.equal(DEFAULT_TRACE_THRESHOLDS.gridSize, 125);
  assert.equal(DEFAULT_TRACE_THRESHOLDS.minCoverage, 0.8);
  assert.equal(DEFAULT_TRACE_THRESHOLDS.minAccuracy, 0.8);
  assert.equal(DEFAULT_TRACE_THRESHOLDS.toleranceCells, 1);
});

test('empty drawing is rejected with reason empty', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'empty');
  assert.equal(res.coverage, 0);
});

test('tiny mark on part of the letter is strictly rejected', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  drawRect(drawn, G, 58, 34, 66, 44);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'too_little');
  assert.ok(res.coverage < 0.3, `Expected low coverage, got ${res.coverage}`);
});

test('partial trace covering ~70% is rejected under the 80% threshold', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  // Only part of the stem (missing top tip and hamza) -> ~70% coverage
  drawRect(drawn, G, 58, 42, 66, 102);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'too_little');
  assert.ok(res.coverage < 0.8, `Expected coverage < 0.80, got ${res.coverage}`);
});

test('scribbling over the whole canvas is rejected as outside', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  drawRect(drawn, G, 0, 0, G - 1, G - 1);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.ok(res.accuracy < 0.2, `Expected low accuracy, got ${res.accuracy}`);
});

test('coloring a solid oval across hollow digit 0 is strictly rejected', () => {
  const template = makeSampleZero();
  const drawn = makeBlankGrid();
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const dx = (x - 62) / 28;
      const dy = (y - 62) / 40;
      if (dx * dx + dy * dy <= 1.0) {
        drawn[y * G + x] = 1;
      }
    }
  }
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.ok(res.accuracy < 0.65, `Expected accuracy < 0.65 for filled oval, got ${res.accuracy}`);
  assert.ok(res.outsideMask.some((v) => v === 1), 'Expected outsideMask to flag filled hole');
});

test('coloring a solid bounding box over a glyph is strictly rejected', () => {
  const template = makeSampleZero();
  const drawn = makeBlankGrid();
  drawRect(drawn, G, 34, 22, 90, 102);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.ok(res.accuracy < 0.55, `Expected accuracy < 0.55 for solid box, got ${res.accuracy}`);
});

test('flooding far beyond the glyph area fails maxDrawnRatio', () => {
  const template = makeSampleAlif();
  const drawn = dilateGrid(template, G, 3);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.ok(res.drawnRatio > DEFAULT_TRACE_THRESHOLDS.maxDrawnRatio);
});

test('sloppy trace with stray paint outside the shape is rejected', () => {
  const template = makeSampleAlif();
  const drawn = template.slice();
  drawRect(drawn, G, 15, 38, 28, 72);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.ok(res.accuracy < 0.8, `Expected accuracy < 0.80, got ${res.accuracy}`);
});

test('drawing a stroke far away from the letter is rejected as outside', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  drawRect(drawn, G, 10, 20, 20, 95);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.equal(res.accuracy, 0);
});

test('neat centerline trace with slight +1 cell wobble passes both 80% gates', () => {
  const template = makeSampleAlif();
  const drawn = makeBlankGrid();
  // Slightly shifted +1 cell (2px) along the whole stem & hamza
  drawRect(drawn, G, 59, 34, 67, 102);
  drawRect(drawn, G, 54, 14, 72, 25);
  const res = evaluateTraceGrids(template, drawn);
  assert.equal(res.passed, true);
  assert.equal(res.reason, 'ok');
  assert.ok(res.coverage >= 0.8, `Expected coverage >= 0.80, got ${res.coverage}`);
  assert.ok(res.accuracy >= 0.8, `Expected accuracy >= 0.80, got ${res.accuracy}`);
});

test('exact full trace achieves 100% coverage and 100% accuracy', () => {
  const template = makeSampleAlif();
  const res = evaluateTraceGrids(template, template.slice());
  assert.equal(res.passed, true);
  assert.equal(res.coverage, 1);
  assert.equal(res.accuracy, 1);
});

test('downsampleAlphaToGrid and dilateGrid work accurately', () => {
  const w = 10;
  const h = 10;
  const rgba = new Uint8ClampedArray(w * h * 4);
  const idx = (5 * w + 5) * 4;
  rgba[idx + 3] = 255;

  const grid = downsampleAlphaToGrid(rgba, w, h, 10, 40);
  assert.equal(grid[5 * 10 + 5], 1);
  assert.equal(grid[0], 0);

  const dilated = dilateGrid(grid, 10, 1);
  assert.equal(dilated[5 * 10 + 5], 1);
  assert.equal(dilated[4 * 10 + 5], 1);
  assert.equal(dilated[5 * 10 + 6], 1);
  assert.equal(dilated[3 * 10 + 5], 0);
});
