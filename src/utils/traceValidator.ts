export type TraceFailReason = 'empty' | 'too_little' | 'outside';

export interface TraceEvaluation {
  passed: boolean;
  reason: TraceFailReason | 'ok';
  coverage: number; // 0..1 fraction of target glyph covered by user drawing
  accuracy: number; // 0..1 fraction of user drawing staying tightly on the target glyph
  drawnRatio: number; // drawnCells / templateCells
  templateCells: number;
  drawnCells: number;
  /** Uncovered cell indices of the template grid (length = gridSize * gridSize) */
  uncoveredMask: Uint8Array;
  /** Drawn cell indices painted outside the allowed glyph band (length = gridSize * gridSize) */
  outsideMask: Uint8Array;
}

export interface TraceThresholds {
  gridSize?: number;
  alphaThreshold?: number;
  toleranceCells?: number; // Strict band around template for accuracy checks
  coverageToleranceCells?: number; // Slightly gentler radius around user stroke for coverage checks
  minCoverage?: number;
  minAccuracy?: number;
  minDrawnCells?: number;
  maxDrawnRatio?: number;
}

export const DEFAULT_TRACE_THRESHOLDS: Required<TraceThresholds> = {
  gridSize: 125, // 2px per cell on a 250x250 canvas so hollow counters (0, 8, أ, ج) stay wide open
  alphaThreshold: 60,
  toleranceCells: 1, // ±2px strict boundary for accuracy so filling/scribbling always fails
  coverageToleranceCells: 2, // ±4px grace so smooth centerline strokes cover fairly
  minCoverage: 0.8,
  minAccuracy: 0.8,
  minDrawnCells: 120,
  maxDrawnRatio: 1.55,
};

/**
 * Downsamples an RGBA image buffer (width * height * 4) into a binary occupancy grid
 * of length gridSize * gridSize using max-pooling on the alpha channel.
 */
export function downsampleAlphaToGrid(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  gridSize: number = DEFAULT_TRACE_THRESHOLDS.gridSize,
  alphaThreshold: number = DEFAULT_TRACE_THRESHOLDS.alphaThreshold
): Uint8Array {
  const grid = new Uint8Array(gridSize * gridSize);
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) return grid;

  for (let y = 0; y < height; y++) {
    const gy = Math.min(gridSize - 1, Math.floor((y * gridSize) / height));
    const rowOffset = y * width * 4;
    const gridRowOffset = gy * gridSize;
    for (let x = 0; x < width; x++) {
      const alpha = rgba[rowOffset + x * 4 + 3];
      if (alpha >= alphaThreshold) {
        const gx = Math.min(gridSize - 1, Math.floor((x * gridSize) / width));
        grid[gridRowOffset + gx] = 1;
      }
    }
  }
  return grid;
}

/**
 * Dilates a binary grid by a circular radius in grid cells.
 */
export function dilateGrid(source: Uint8Array, gridSize: number, radius: number): Uint8Array {
  if (radius <= 0) return source.slice();
  const out = new Uint8Array(source.length);
  const r2 = radius * radius;

  for (let gy = 0; gy < gridSize; gy++) {
    const rowOffset = gy * gridSize;
    for (let gx = 0; gx < gridSize; gx++) {
      if (source[rowOffset + gx] === 0) continue;
      const minY = Math.max(0, gy - radius);
      const maxY = Math.min(gridSize - 1, gy + radius);
      const minX = Math.max(0, gx - radius);
      const maxX = Math.min(gridSize - 1, gx + radius);
      for (let ny = minY; ny <= maxY; ny++) {
        const dy = ny - gy;
        const nRow = ny * gridSize;
        for (let nx = minX; nx <= maxX; nx++) {
          const dx = nx - gx;
          if (dx * dx + dy * dy <= r2) {
            out[nRow + nx] = 1;
          }
        }
      }
    }
  }
  return out;
}

/**
 * Evaluates a downsampled drawn binary grid against a template binary grid.
 * Uses a high-resolution grid (125x125 on 250px canvas) so hollow loops in digits
 * and letters cannot be cheated by coloring a solid box/oval or random zigzags.
 * Requires both >= 80% coverage and >= 80% on-line accuracy.
 */
export function evaluateTraceGrids(
  templateGrid: Uint8Array,
  drawnGrid: Uint8Array,
  thresholds: TraceThresholds = {}
): TraceEvaluation {
  const cfg = { ...DEFAULT_TRACE_THRESHOLDS, ...thresholds };
  const total = cfg.gridSize * cfg.gridSize;
  const nearTemplate = dilateGrid(templateGrid, cfg.gridSize, cfg.toleranceCells);
  const nearDrawn = dilateGrid(drawnGrid, cfg.gridSize, cfg.coverageToleranceCells);

  let templateCells = 0;
  let coveredCells = 0;
  let drawnCells = 0;
  let accurateDrawnCells = 0;
  const uncoveredMask = new Uint8Array(total);
  const outsideMask = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    if (templateGrid[i] === 1) {
      templateCells++;
      if (nearDrawn[i] === 1) {
        coveredCells++;
      } else {
        uncoveredMask[i] = 1;
      }
    }
    if (drawnGrid[i] === 1) {
      drawnCells++;
      if (nearTemplate[i] === 1) {
        accurateDrawnCells++;
      } else {
        outsideMask[i] = 1;
      }
    }
  }

  const coverage = templateCells > 0 ? coveredCells / templateCells : 0;
  const accuracy = drawnCells > 0 ? accurateDrawnCells / drawnCells : 0;
  const drawnRatio = templateCells > 0 ? drawnCells / templateCells : 0;

  if (drawnCells < cfg.minDrawnCells) {
    return {
      passed: false,
      reason: drawnCells === 0 ? 'empty' : 'too_little',
      coverage,
      accuracy,
      drawnRatio,
      templateCells,
      drawnCells,
      uncoveredMask,
      outsideMask,
    };
  }

  if (accuracy < cfg.minAccuracy || drawnRatio > cfg.maxDrawnRatio) {
    return {
      passed: false,
      reason: 'outside',
      coverage,
      accuracy,
      drawnRatio,
      templateCells,
      drawnCells,
      uncoveredMask,
      outsideMask,
    };
  }

  if (coverage < cfg.minCoverage) {
    return {
      passed: false,
      reason: 'too_little',
      coverage,
      accuracy,
      drawnRatio,
      templateCells,
      drawnCells,
      uncoveredMask,
      outsideMask,
    };
  }

  return {
    passed: true,
    reason: 'ok',
    coverage,
    accuracy,
    drawnRatio,
    templateCells,
    drawnCells,
    uncoveredMask,
    outsideMask,
  };
}

/**
 * Convenience wrapper operating directly on RGBA ImageData buffers from two canvases.
 */
export function evaluateTraceBuffers(
  templateRgba: Uint8Array | Uint8ClampedArray,
  drawnRgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  thresholds: TraceThresholds = {}
): TraceEvaluation {
  const cfg = { ...DEFAULT_TRACE_THRESHOLDS, ...thresholds };
  const templateGrid = downsampleAlphaToGrid(templateRgba, width, height, cfg.gridSize, cfg.alphaThreshold);
  const drawnGrid = downsampleAlphaToGrid(drawnRgba, width, height, cfg.gridSize, cfg.alphaThreshold);
  return evaluateTraceGrids(templateGrid, drawnGrid, cfg);
}
