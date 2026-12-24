import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Star, Trophy } from 'lucide-react';
import { TRACE_COLORS } from '../../data/madarData';
import { AppLanguage, GameChallenge, TrophyDefinition } from '../../types/madar';
import { buildMemoryDeck, checkWordAnswer, deterministicShuffle } from '../../utils/gameLogic';
import {
  DEFAULT_TRACE_THRESHOLDS,
  downsampleAlphaToGrid,
  evaluateTraceGrids,
  TraceFailReason,
} from '../../utils/traceValidator';
import {
  playAnimalCue,
  playCardFlip,
  playClearCanvas,
  playColorDot,
  playMatchingComplete,
  playMatchPairSuccess,
  playMemoryPreviewHide,
  playMemoryPreviewReveal,
  playSuccess,
  playTap,
  playTraceStart,
  playTraceStroke,
  playTraceThresholdReady,
  playTracingComplete,
  playTrophyFanfare,
  playWrong,
} from '../../utils/sound';
import { AnimalIllustration, StarCompanion } from '../MadarArtwork';
import { ConfettiStars } from '../ConfettiStars';

const TRACE_SIZE = 250;
const TRACE_GRID_SIZE = DEFAULT_TRACE_THRESHOLDS.gridSize;
const TRACE_TARGET_PCT = Math.round(DEFAULT_TRACE_THRESHOLDS.minCoverage * 100);

function getTraceCenterY(char: string): number {
  return /[\u0600-\u06FF]/.test(char) ? 108 : 128;
}

function getTraceFont(char: string): string {
  const len = char.length;
  const px = len >= 3 ? 96 : len === 2 ? 132 : 178;
  return `500 ${px}px "Rubik", system-ui, sans-serif`;
}

function getTraceBrushWidth(char: string): number {
  const len = char.length;
  return len >= 3 ? 9 : len === 2 ? 12 : 16;
}

let reusableMaskCanvas: HTMLCanvasElement | null = null;
let reusableTemplateCanvas: HTMLCanvasElement | null = null;

function renderMaskToOffscreen(
  mask: Uint8Array,
  gridSize: number,
  r: number,
  g: number,
  b: number,
  a: number
): HTMLCanvasElement {
  if (!reusableMaskCanvas) {
    reusableMaskCanvas = document.createElement('canvas');
  }
  const tmp = reusableMaskCanvas;
  if (tmp.width !== gridSize || tmp.height !== gridSize) {
    tmp.width = gridSize;
    tmp.height = gridSize;
  }
  const tctx = tmp.getContext('2d');
  if (!tctx) return tmp;
  const img = tctx.createImageData(gridSize, gridSize);
  const d = img.data;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      const o = i * 4;
      d[o] = r;
      d[o + 1] = g;
      d[o + 2] = b;
      d[o + 3] = a;
    }
  }
  tctx.putImageData(img, 0, 0);
  return tmp;
}

function renderGuideGlyph(
  ctx: CanvasRenderingContext2D,
  char: string,
  options?: { fill?: string; stroke?: string; lineWidth?: number }
) {
  const cy = getTraceCenterY(char);
  ctx.save();
  ctx.font = getTraceFont(char);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (options?.fill) {
    ctx.fillStyle = options.fill;
    ctx.fillText(char, TRACE_SIZE / 2, cy);
  }
  if (options?.stroke) {
    ctx.strokeStyle = options.stroke;
    ctx.lineWidth = options.lineWidth ?? 5;
    ctx.strokeText(char, TRACE_SIZE / 2, cy);
  }
  ctx.restore();
}

interface GamePlayProps {
  challenge: GameChallenge;
  challengeIndex: number;
  totalInCategory: number;
  language: AppLanguage;
  soundEnabled: boolean;
  onBack: () => void;
  onComplete: (challenge: GameChallenge) => { starsAwarded: number; newlyUnlocked: TrophyDefinition[] };
  onNext: () => void;
  onOpenStages?: () => void;
}

export const GamePlayScreen: React.FC<GamePlayProps> = ({
  challenge,
  challengeIndex,
  totalInCategory,
  language,
  soundEnabled,
  onBack,
  onComplete,
  onNext,
  onOpenStages,
}) => {
  const isAr = language === 'ar';
  const [result, setResult] = useState<{ starsAwarded: number; newlyUnlocked: TrophyDefinition[] } | null>(null);
  const [wrongShake, setWrongShake] = useState(false);

  // Tracing state
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const templateGridRef = useRef<Uint8Array | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const lastEvalTimeRef = useRef<number>(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const isDrawingRef = useRef(false);
  const traceMilestonePlayedRef = useRef(false);
  const [traceColor, setTraceColor] = useState(TRACE_COLORS[4]);
  const [traceCoverage, setTraceCoverage] = useState(0);
  const [traceAccuracy, setTraceAccuracy] = useState(1);
  const [traceRatio, setTraceRatio] = useState(0);
  const [traceHasDrawn, setTraceHasDrawn] = useState(false);
  const [tracePassed, setTracePassed] = useState(false);
  const [traceHint, setTraceHint] = useState<TraceFailReason | null>(null);

  // Word Builder state
  const targetLetters = useMemo(
    () => (isAr ? challenge.wordLettersAr ?? [] : challenge.wordLettersEn ?? []),
    [isAr, challenge.wordLettersAr, challenge.wordLettersEn]
  );
  const letterPool = useMemo(() => {
    const distractors = isAr ? challenge.distractorLettersAr ?? [] : challenge.distractorLettersEn ?? [];
    return deterministicShuffle([...targetLetters, ...distractors], `${challenge.id}-${language}`).map(
      (ch, idx) => ({ id: `${ch}-${idx}`, ch })
    );
  }, [challenge.id, isAr, language, targetLetters]);
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);

  // Memory Match state
  const memoryDeck = useMemo(
    () => buildMemoryDeck(challenge.memorySubjects ?? ['frog', 'giraffe', 'fish'], challenge.id),
    [challenge.id, challenge.memorySubjects]
  );
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [matchedCardIds, setMatchedCardIds] = useState<string[]>([]);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [memoryPreviewing, setMemoryPreviewing] = useState(false);
  const memoryPreviewTimerRef = useRef<number | null>(null);
  const memoryFlipTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const isTraceChallenge =
    challenge.type === 'trace-letter' || challenge.type === 'trace-number';

  const drawBaseGuide = (highlights?: { uncoveredMask?: Uint8Array; outsideMask?: Uint8Array }) => {
    const guide = guideCanvasRef.current;
    const ch = challenge.traceChar ?? '';
    if (!guide || !ch) return;
    const gctx = guide.getContext('2d');
    if (!gctx) return;
    gctx.clearRect(0, 0, TRACE_SIZE, TRACE_SIZE);

    // Show soft red tint behind stray strokes painted outside the target shape
    if (highlights?.outsideMask) {
      const overlay = renderMaskToOffscreen(highlights.outsideMask, TRACE_GRID_SIZE, 239, 68, 68, 86);
      gctx.save();
      gctx.imageSmoothingEnabled = false;
      gctx.drawImage(overlay, 0, 0, TRACE_SIZE, TRACE_SIZE);
      gctx.restore();
    }

    // Crisp medium-weight glyph with wide open holes so children must actually trace the shape
    renderGuideGlyph(gctx, ch, {
      fill: '#EEF2FF',
      stroke: '#CBD5E1',
      lineWidth: 2,
    });

    // Smooth pink highlight clipped strictly to the missing glyph curves
    if (highlights?.uncoveredMask) {
      const overlay = renderMaskToOffscreen(highlights.uncoveredMask, TRACE_GRID_SIZE, 238, 86, 203, 160);
      gctx.save();
      gctx.globalCompositeOperation = 'source-atop';
      gctx.imageSmoothingEnabled = true;
      gctx.drawImage(overlay, 0, 0, TRACE_SIZE, TRACE_SIZE);
      gctx.restore();
    }
  };

  const buildTemplateMask = () => {
    const ch = challenge.traceChar ?? '';
    if (!ch || typeof document === 'undefined') return;
    if (!reusableTemplateCanvas) {
      reusableTemplateCanvas = document.createElement('canvas');
      reusableTemplateCanvas.width = TRACE_SIZE;
      reusableTemplateCanvas.height = TRACE_SIZE;
    }
    const octx = reusableTemplateCanvas.getContext('2d', { willReadFrequently: true });
    if (!octx) return;
    octx.clearRect(0, 0, TRACE_SIZE, TRACE_SIZE);
    // Exact filled glyph with no bloated outer stroke so hollow centers (0, 8, 6, 9) stay strict
    renderGuideGlyph(octx, ch, { fill: '#000000' });
    const img = octx.getImageData(0, 0, TRACE_SIZE, TRACE_SIZE);
    templateGridRef.current = downsampleAlphaToGrid(
      img.data,
      TRACE_SIZE,
      TRACE_SIZE,
      TRACE_GRID_SIZE,
      DEFAULT_TRACE_THRESHOLDS.alphaThreshold
    );
  };

  // Reset per-challenge state whenever challenge or language changes
  useEffect(() => {
    setResult(null);
    setWrongShake(false);
    setPickedTileIds([]);
    setFlippedCardIds([]);
    setMatchedCardIds([]);
    setMemoryLocked(false);
    setTraceColor(TRACE_COLORS[4]);
    setTraceCoverage(0);
    setTraceAccuracy(1);
    setTraceRatio(0);
    setTraceHasDrawn(false);
    setTracePassed(false);
    setTraceHint(null);
    lastPointRef.current = null;
    traceMilestonePlayedRef.current = false;
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }

    if (memoryFlipTimerRef.current !== null) {
      window.clearTimeout(memoryFlipTimerRef.current);
      memoryFlipTimerRef.current = null;
    }
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    if (isTraceChallenge && challenge.traceChar) {
      drawBaseGuide();
      buildTemplateMask();
      let cancelled = false;
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (cancelled) return;
          drawBaseGuide();
          buildTemplateMask();
        });
      }
      return () => {
        cancelled = true;
      };
    } else {
      templateGridRef.current = null;
    }
  }, [challenge.id, challenge.traceChar, isTraceChallenge, language]);

  // Brief flash-preview for intermediate & advanced Memory Match stages (6 and 8 cards)
  useEffect(() => {
    if (memoryPreviewTimerRef.current !== null) {
      window.clearTimeout(memoryPreviewTimerRef.current);
      memoryPreviewTimerRef.current = null;
    }

    const previewMs = challenge.type === 'memory-match' ? challenge.memoryPreviewMs ?? 0 : 0;
    if (previewMs > 0) {
      setMemoryPreviewing(true);
      playMemoryPreviewReveal(soundEnabledRef.current);
      memoryPreviewTimerRef.current = window.setTimeout(() => {
        memoryPreviewTimerRef.current = null;
        playMemoryPreviewHide(soundEnabledRef.current);
        setMemoryPreviewing(false);
      }, previewMs);
    } else {
      setMemoryPreviewing(false);
    }

    return () => {
      if (memoryPreviewTimerRef.current !== null) {
        window.clearTimeout(memoryPreviewTimerRef.current);
        memoryPreviewTimerRef.current = null;
      }
    };
  }, [challenge.id, challenge.type, challenge.category, challenge.memoryPreviewMs]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
      if (memoryPreviewTimerRef.current !== null) {
        window.clearTimeout(memoryPreviewTimerRef.current);
      }
      if (memoryFlipTimerRef.current !== null) {
        window.clearTimeout(memoryFlipTimerRef.current);
      }
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
    };
  }, []);

  const finishSuccess = () => {
    if (result) return;
    if (challenge.type === 'trace-letter' || challenge.type === 'trace-number') {
      playTracingComplete(challenge.category, challenge.starsReward, soundEnabled);
    } else if (
      challenge.type === 'memory-match' ||
      challenge.type === 'shadow-match' ||
      challenge.type === 'color-match' ||
      challenge.type === 'word-builder'
    ) {
      playMatchingComplete(challenge.category, challenge.starsReward, soundEnabled);
    } else {
      playSuccess(soundEnabled, challenge.category, challenge.starsReward);
    }
    const info = onComplete(challenge);
    if (info.newlyUnlocked.length > 0) {
      playTrophyFanfare(soundEnabled);
    }
    setResult(info);
  };

  const triggerWrong = () => {
    playWrong(soundEnabled, challenge.category);
    setWrongShake(true);
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
    }
    wrongTimerRef.current = window.setTimeout(() => {
      wrongTimerRef.current = null;
      setWrongShake(false);
    }, 320);
  };

  // Tracing canvas pointer handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const evaluateCurrentTrace = () => {
    const canvas = canvasRef.current;
    const templateGrid = templateGridRef.current;
    if (!canvas || !templateGrid) return null;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const drawnImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const drawnGrid = downsampleAlphaToGrid(
      drawnImg.data,
      canvas.width,
      canvas.height,
      TRACE_GRID_SIZE,
      DEFAULT_TRACE_THRESHOLDS.alphaThreshold
    );
    const evaluation = evaluateTraceGrids(templateGrid, drawnGrid, DEFAULT_TRACE_THRESHOLDS);
    setTraceCoverage(Math.round(evaluation.coverage * 100));
    setTraceAccuracy(evaluation.accuracy);
    setTraceRatio(evaluation.drawnRatio);
    setTraceHasDrawn(evaluation.drawnCells > 0);
    setTracePassed(evaluation.passed);
    if (evaluation.passed) {
      setTraceHint(null);
      if (!traceMilestonePlayedRef.current) {
        traceMilestonePlayedRef.current = true;
        playTraceThresholdReady(challenge.category, soundEnabled);
      }
    }
    return evaluation;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || result) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!pt || !ctx) return;
    playTraceStart(challenge.category, soundEnabled);
    const brushWidth = getTraceBrushWidth(challenge.traceChar ?? '');
    isDrawingRef.current = true;
    lastPointRef.current = pt;
    setTraceHint(null);
    ctx.strokeStyle = traceColor;
    ctx.fillStyle = traceColor;
    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current || result) return;
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current;
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    if (!pt || !prev || !ctx) return;
    const brushWidth = getTraceBrushWidth(challenge.traceChar ?? '');
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;

    const now = performance.now();
    if (now - lastEvalTimeRef.current > 90) {
      lastEvalTimeRef.current = now;
      const evaluation = evaluateCurrentTrace();
      if (evaluation && evaluation.drawnCells > 0) {
        playTraceStroke(challenge.category, soundEnabled, evaluation.coverage);
      }
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    evaluateCurrentTrace();
  };

  const handleCheckTrace = () => {
    const evaluation = evaluateCurrentTrace();
    if (!evaluation) return;
    if (evaluation.passed) {
      drawBaseGuide();
      finishSuccess();
      return;
    }
    const failReason: TraceFailReason = evaluation.reason === 'ok' ? 'too_little' : evaluation.reason;
    setTraceHint(failReason);
    triggerWrong();
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    if (failReason === 'outside') {
      drawBaseGuide({ outsideMask: evaluation.outsideMask });
    } else {
      drawBaseGuide({ uncoveredMask: evaluation.uncoveredMask });
    }
    hintTimerRef.current = window.setTimeout(() => {
      drawBaseGuide();
    }, 1400);
  };

  const clearCanvas = () => {
    playClearCanvas(soundEnabled);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    lastPointRef.current = null;
    traceMilestonePlayedRef.current = false;
    drawBaseGuide();
    setTraceCoverage(0);
    setTraceAccuracy(1);
    setTraceRatio(0);
    setTraceHasDrawn(false);
    setTracePassed(false);
    setTraceHint(null);
  };

  // Word builder handlers
  const handlePickTile = (tileId: string) => {
    if (result || pickedTileIds.includes(tileId) || pickedTileIds.length >= targetLetters.length) return;
    playCardFlip(challenge.category, soundEnabled);
    const nextPicked = [...pickedTileIds, tileId];
    setPickedTileIds(nextPicked);

    if (nextPicked.length === targetLetters.length) {
      const chosenLetters = nextPicked.map((id) => letterPool.find((t) => t.id === id)?.ch ?? '');
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
      if (checkWordAnswer(chosenLetters, targetLetters)) {
        actionTimerRef.current = window.setTimeout(() => {
          actionTimerRef.current = null;
          finishSuccess();
        }, 180);
      } else {
        triggerWrong();
        actionTimerRef.current = window.setTimeout(() => {
          actionTimerRef.current = null;
          setPickedTileIds([]);
        }, 500);
      }
    }
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (result || slotIdx >= pickedTileIds.length) return;
    playTap(soundEnabled);
    setPickedTileIds((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  // Memory card flip handler
  const handleFlipCard = (cardId: string) => {
    if (
      result ||
      memoryLocked ||
      memoryPreviewing ||
      flippedCardIds.includes(cardId) ||
      matchedCardIds.includes(cardId)
    ) {
      return;
    }
    playCardFlip(challenge.category, soundEnabled);
    const nextFlipped = [...flippedCardIds, cardId];
    setFlippedCardIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = memoryDeck.find((c) => c.id === nextFlipped[0]);
      const second = memoryDeck.find((c) => c.id === nextFlipped[1]);
      if (first && second && first.subject === second.subject) {
        const pairIndex = matchedCardIds.length / 2;
        const totalPairs = Math.max(1, memoryDeck.length / 2);
        playMatchPairSuccess(first.subject, pairIndex, totalPairs, challenge.category, soundEnabled);
        const nextMatched = [...matchedCardIds, first.id, second.id];
        setMatchedCardIds(nextMatched);
        setFlippedCardIds([]);
        if (nextMatched.length === memoryDeck.length) {
          if (actionTimerRef.current !== null) {
            window.clearTimeout(actionTimerRef.current);
          }
          actionTimerRef.current = window.setTimeout(() => {
            actionTimerRef.current = null;
            finishSuccess();
          }, 260);
        }
      } else {
        setMemoryLocked(true);
        triggerWrong();
        const flipBackMs = challenge.memoryMismatchDelayMs ?? 650;
        if (memoryFlipTimerRef.current !== null) {
          window.clearTimeout(memoryFlipTimerRef.current);
        }
        memoryFlipTimerRef.current = window.setTimeout(() => {
          memoryFlipTimerRef.current = null;
          setFlippedCardIds([]);
          setMemoryLocked(false);
        }, flipBackMs);
      }
    }
  };

  const traceProgress = Math.min(100, traceCoverage);
  const traceAccuracyPct = Math.min(100, Math.round(traceAccuracy * 100));
  const traceIsOutside =
    traceHasDrawn &&
    (traceAccuracy < DEFAULT_TRACE_THRESHOLDS.minAccuracy ||
      traceRatio > DEFAULT_TRACE_THRESHOLDS.maxDrawnRatio);
  const isNumberTrace = challenge.type === 'trace-number';
  const shapeLabelAr = isNumberTrace ? 'الرقم' : 'الحرف';
  const shapeLabelEn = isNumberTrace ? 'number' : 'letter';
  const traceHintText = traceHint
    ? traceHint === 'empty'
      ? isAr
        ? `ارسم فوق خطوط ${shapeLabelAr} أولاً!`
        : `Trace over the ${shapeLabelEn} first!`
      : traceHint === 'outside'
      ? isAr
        ? `خرجت خارج الخطوط! امسح وتتّبع ${shapeLabelAr} بدقة (${TRACE_TARGET_PCT}%)`
        : `Outside the lines! Clear and trace the ${shapeLabelEn} neatly (${TRACE_TARGET_PCT}%)`
      : isAr
      ? `أكمل تتبّع ${shapeLabelAr} حتى تصل إلى ${TRACE_TARGET_PCT}%`
      : `Keep tracing to reach ${TRACE_TARGET_PCT}%`
    : null;

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden relative">
      {/* Top Game Bar */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={isAr ? 'العودة إلى الألعاب' : 'Back to Games'}
          className="min-h-[44px] min-w-[44px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#0D0A6E]"
        >
          {isAr ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>

        {/* Progress dots */}
        <div className="flex-1 flex flex-col items-center">
          <span dir="ltr" className="text-[11px] font-bold text-slate-500 tabular-nums">
            {challengeIndex + 1} / {totalInCategory}
          </span>
          <div dir="ltr" className="w-28 h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
            <div
              className="h-full rounded-full bg-[#13BF5B] transition-all duration-300"
              style={{ width: `${Math.round(((challengeIndex + 1) / totalInCategory) * 100)}%` }}
            />
          </div>
        </div>

        <div dir="ltr" className="min-h-[38px] px-2.5 rounded-full bg-[#FFF4C2] text-[#0D0A6E] flex items-center gap-1 font-extrabold text-xs tabular-nums">
          <Star className="w-3.5 h-3.5 fill-[#FACC13] text-[#D9AA00]" />
          <span>+{challenge.starsReward}</span>
        </div>
      </header>

      {/* Main Play Stage */}
      <main
        className={`flex-1 flex flex-col items-center justify-between px-5 pt-2 pb-5 overflow-y-auto no-scrollbar ${
          wrongShake ? 'animate-wobble' : ''
        }`}
      >
        <div className="text-center">
          <h1 className="text-lg font-extrabold text-[#0D0A6E] leading-snug">
            {isAr ? challenge.promptAr : challenge.promptEn}
          </h1>
          {(challenge.traceWordAr || challenge.traceWordEn) && (
            <p className="text-xs font-semibold text-slate-500 mt-1">
              {isAr ? `مثال: ${challenge.traceWordAr}` : `Word: ${challenge.traceWordEn}`}
            </p>
          )}
        </div>

        {/* 1. TRACE LETTER / NUMBER */}
        {isTraceChallenge && (
          <div className="w-full flex-1 flex flex-col items-center justify-center my-2 gap-3.5">
            <div
              data-testid="trace-box"
              data-coverage={traceProgress}
              data-accuracy={traceAccuracyPct}
              data-ratio={traceRatio.toFixed(2)}
              data-passed={tracePassed ? '1' : '0'}
              className={`relative w-[250px] h-[250px] rounded-3xl bg-[#F8FAFF] border-2 border-dashed flex items-center justify-center overflow-hidden touch-none select-none transition-colors ${
                traceHint === 'outside' || traceIsOutside
                  ? 'border-[#EF4444]'
                  : traceHint
                  ? 'border-[#EE56CB]'
                  : tracePassed
                  ? 'border-[#13BF5B]'
                  : 'border-slate-300'
              }`}
            >
              <canvas
                ref={guideCanvasRef}
                width={TRACE_SIZE}
                height={TRACE_SIZE}
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none"
              />
              <canvas
                ref={canvasRef}
                width={TRACE_SIZE}
                height={TRACE_SIZE}
                data-testid="trace-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="absolute inset-0 w-full h-full cursor-crosshair"
              />
            </div>

            {/* Dual live meters: Coverage & Accuracy (both need >= 80%) */}
            <div className="w-full max-w-[250px] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold gap-2">
                <span
                  className={
                    traceHint === 'outside' || traceIsOutside
                      ? 'text-[#DC2626]'
                      : traceHint
                      ? 'text-[#C235A2]'
                      : tracePassed
                      ? 'text-[#13BF5B]'
                      : 'text-slate-600'
                  }
                >
                  {traceHintText ??
                    (traceIsOutside
                      ? isAr
                        ? 'ابتعدت عن الخط — ابقَ فوق الشكل'
                        : 'Stay inside the shape lines'
                      : tracePassed
                      ? isAr
                        ? `ممتاز! رسم ${shapeLabelAr} مكتمل`
                        : `Great! ${shapeLabelEn} traced`
                      : isAr
                      ? `المطلوب: تغطية ودقة ${TRACE_TARGET_PCT}%`
                      : `Goal: ${TRACE_TARGET_PCT}% coverage & accuracy`)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Coverage bar */}
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-slate-500">{isAr ? 'التغطية' : 'Coverage'}</span>
                    <span
                      dir="ltr"
                      className={`tabular-nums ${
                        traceProgress >= TRACE_TARGET_PCT ? 'text-[#13BF5B]' : 'text-[#0D0A6E]'
                      }`}
                    >
                      {traceProgress}%
                    </span>
                  </div>
                  <div dir="ltr" className="relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-150"
                      style={{
                        width: `${traceProgress}%`,
                        backgroundColor:
                          traceProgress >= TRACE_TARGET_PCT
                            ? '#13BF5B'
                            : traceProgress >= 50
                            ? '#FACC13'
                            : '#F46C0D',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#0D0A6E]/35"
                      style={{ left: `${TRACE_TARGET_PCT}%` }}
                    />
                  </div>
                </div>

                {/* Accuracy bar */}
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-slate-500">{isAr ? 'الدقة' : 'Accuracy'}</span>
                    <span
                      dir="ltr"
                      className={`tabular-nums ${
                        !traceHasDrawn
                          ? 'text-slate-400'
                          : traceAccuracyPct >= TRACE_TARGET_PCT &&
                            traceRatio <= DEFAULT_TRACE_THRESHOLDS.maxDrawnRatio
                          ? 'text-[#13BF5B]'
                          : 'text-[#DC2626]'
                      }`}
                    >
                      {traceHasDrawn ? `${traceAccuracyPct}%` : '--'}
                    </span>
                  </div>
                  <div dir="ltr" className="relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-150"
                      style={{
                        width: `${traceHasDrawn ? traceAccuracyPct : 0}%`,
                        backgroundColor:
                          !traceHasDrawn
                            ? '#CBD5E1'
                            : traceAccuracyPct >= TRACE_TARGET_PCT &&
                              traceRatio <= DEFAULT_TRACE_THRESHOLDS.maxDrawnRatio
                            ? '#13BF5B'
                            : traceAccuracyPct >= 60
                            ? '#F59E0B'
                            : '#EF4444',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#0D0A6E]/35"
                      style={{ left: `${TRACE_TARGET_PCT}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Color palette dots matching reference */}
            <div className="flex items-center gap-3">
              {TRACE_COLORS.map((hex, colorIdx) => {
                const active = traceColor === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      playColorDot(colorIdx, soundEnabled);
                      setTraceColor(hex);
                    }}
                    aria-label={isAr ? `لون ${hex}` : `Color ${hex}`}
                    aria-pressed={active}
                    className={`w-10 h-10 rounded-full transition-transform ${
                      active ? 'scale-110 ring-4 ring-[#0D0A6E]/20' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              <button
                type="button"
                onClick={clearCanvas}
                aria-label={isAr ? 'مسح الرسم' : 'Clear drawing'}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0D0A6E] flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              data-testid="trace-check-btn"
              onClick={handleCheckTrace}
              className={`w-full max-w-[260px] min-h-[50px] rounded-2xl text-white font-bold text-base active:translate-y-[2px] flex items-center justify-center gap-2 transition-colors ${
                tracePassed
                  ? 'bg-[#13BF5B] hover:bg-[#0fa84f] shadow-[0_4px_0_#0C9445]'
                  : 'bg-[#0D0A6E] hover:bg-[#1c198d] shadow-[0_4px_0_#070544]'
              }`}
            >
              <Check className="w-5 h-5" />
              <span>
                {isAr
                  ? tracePassed
                    ? 'أحسنت! استلم النجوم'
                    : 'تحقّق من الرسم'
                  : tracePassed
                  ? 'Awesome! Claim Stars'
                  : 'Check Tracing'}
              </span>
            </button>
          </div>
        )}

        {/* 2. WORD BUILDER (Frog, Giraffe, Fish) */}
        {challenge.type === 'word-builder' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center gap-5 my-2">
            <button
              type="button"
              onClick={() =>
                playAnimalCue(challenge.illustration || 'frog', soundEnabled)
              }
              aria-label={isAr ? 'استمع لصوت الحيوان' : 'Hear animal sound'}
              className="w-40 h-40 rounded-3xl bg-[#F4F6FF] hover:bg-[#EAEFFE] active:scale-95 transition-transform flex items-center justify-center"
            >
              <AnimalIllustration
                subject={(challenge.illustration as 'frog' | 'giraffe' | 'fish' | 'lion' | 'cat' | 'bird' | 'moon') || 'frog'}
                size={132}
              />
            </button>

            {/* Letter slots */}
            <div
              className="flex items-center justify-center gap-2"
              dir={isAr ? 'rtl' : 'ltr'}
              aria-label={isAr ? 'مربعات الكلمة' : 'Word slots'}
            >
              {targetLetters.map((_, idx) => {
                const pickedId = pickedTileIds[idx];
                const tile = letterPool.find((t) => t.id === pickedId);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleRemoveSlot(idx)}
                    aria-label={
                      tile
                        ? isAr
                          ? `إزالة حرف ${tile.ch}`
                          : `Remove letter ${tile.ch}`
                        : isAr
                        ? `خانة فارغة ${idx + 1}`
                        : `Empty slot ${idx + 1}`
                    }
                    className={`w-12 h-14 rounded-2xl text-2xl font-extrabold flex items-center justify-center transition-all ${
                      tile
                        ? 'bg-[#0D0A6E] text-white shadow-[0_4px_0_#070544]'
                        : 'bg-slate-100 border-2 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {tile ? tile.ch : ''}
                  </button>
                );
              })}
            </div>

            {/* Letter bank */}
            <div
              className="grid grid-cols-3 gap-2.5 w-full max-w-[260px]"
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {letterPool.map((tile, idx) => {
                const used = pickedTileIds.includes(tile.id);
                const tileColors = ['#28ACE4', '#13BF5B', '#F46C0D', '#EE56CB', '#FACC13', '#28ACE4'];
                const bg = tileColors[idx % tileColors.length];
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used}
                    onClick={() => handlePickTile(tile.id)}
                    className={`min-h-[54px] rounded-2xl text-2xl font-extrabold flex items-center justify-center transition-all ${
                      used
                        ? 'opacity-25 scale-95 bg-slate-200 text-slate-400 cursor-default'
                        : 'text-white shadow-[0_4px_0_rgba(13,10,110,0.22)] active:translate-y-[2px]'
                    }`}
                    style={!used ? { backgroundColor: bg } : undefined}
                  >
                    {tile.ch}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. SHADOW MATCH (Lion, Giraffe) */}
        {challenge.type === 'shadow-match' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center gap-6 my-2">
            <button
              type="button"
              onClick={() => playAnimalCue(challenge.shadowSubject || 'lion', soundEnabled)}
              aria-label={isAr ? 'استمع لصوت الحيوان' : 'Hear animal sound'}
              className="w-40 h-40 rounded-3xl bg-[#F4F6FF] hover:bg-[#EAEFFE] active:scale-95 transition-transform flex items-center justify-center"
            >
              <AnimalIllustration
                subject={challenge.shadowSubject || 'lion'}
                silhouette
                size={128}
              />
            </button>

            <div className="grid grid-cols-2 gap-3 w-full max-w-[290px]">
              {(challenge.shadowOptions || []).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id === challenge.correctOptionId) {
                      playAnimalCue(opt.subject, soundEnabled);
                      finishSuccess();
                    } else {
                      triggerWrong();
                    }
                  }}
                  aria-label={isAr ? opt.labelAr : opt.labelEn}
                  className="p-3 rounded-3xl flex flex-col items-center justify-center gap-1 shadow-[0_5px_0_rgba(13,10,110,0.2)] active:translate-y-[2px] transition-transform"
                  style={{ backgroundColor: opt.bgColor }}
                >
                  <AnimalIllustration subject={opt.subject} size={68} />
                  <span className="text-xs font-extrabold text-white drop-shadow-sm">
                    {isAr ? opt.labelAr : opt.labelEn}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. COUNT THE SHAPES (Pink/Blue Stars) */}
        {challenge.type === 'count-shapes' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center gap-6 my-2">
            <div className="w-full max-w-[280px] min-h-[190px] p-5 rounded-3xl bg-[#F4F6FF] flex flex-wrap items-center justify-center gap-3">
              {Array.from({ length: challenge.countTarget || 5 }).map((_, idx) => (
                <StarCompanion
                  key={idx}
                  color={challenge.shapeColor || '#EE56CB'}
                  size={56}
                  withLimbs={false}
                />
              ))}
            </div>

            <div className="grid grid-cols-4 gap-3 w-full max-w-[280px]">
              {(challenge.countChoices || [3, 4, 5, 6]).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    if (num === challenge.countTarget) {
                      finishSuccess();
                    } else {
                      triggerWrong();
                    }
                  }}
                  className="min-h-[60px] rounded-2xl bg-[#0D0A6E] hover:bg-[#1c198d] text-white text-2xl font-extrabold tabular-nums shadow-[0_4px_0_#06043b] active:translate-y-[2px] transition-transform"
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. COLOR MATCH (Pick the matching smiling Star Companion) */}
        {challenge.type === 'color-match' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center gap-6 my-2">
            <div className="px-6 py-3 rounded-2xl bg-[#F4F6FF] text-[#0D0A6E] text-center">
              <span className="text-xs font-semibold text-slate-500 block">
                {isAr ? 'اللون المطلوب' : 'Target Color'}
              </span>
              <span className="text-2xl font-extrabold">
                {isAr ? challenge.targetColorNameAr : challenge.targetColorNameEn}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 w-full max-w-[280px]">
              {(challenge.colorOptions || []).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id === challenge.targetColorId) {
                      finishSuccess();
                    } else {
                      triggerWrong();
                    }
                  }}
                  aria-label={isAr ? opt.labelAr : opt.labelEn}
                  className="min-h-[118px] p-4 rounded-3xl bg-[#F4F6FF] hover:bg-[#E8ECFF] flex items-center justify-center shadow-[0_4px_0_rgba(13,10,110,0.12)] active:translate-y-[2px] transition-transform"
                >
                  <StarCompanion color={opt.hex} size={74} withLimbs={false} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. MEMORY MATCH (Progressive 4 / 6 / 8 cards with flash preview in higher stages) */}
        {challenge.type === 'memory-match' && (
          <div
            data-testid="memory-board"
            data-previewing={memoryPreviewing ? '1' : '0'}
            data-card-count={memoryDeck.length}
            className="w-full flex-1 flex flex-col items-center justify-center gap-4 my-2"
          >
            <div className="flex flex-col items-center gap-1 min-h-[38px] justify-center">
              <p className="text-xs font-bold text-slate-500 tabular-nums">
                <span dir="ltr" className="inline-block">
                  {`${matchedCardIds.length / 2} / ${memoryDeck.length / 2}`}
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{isAr ? `${memoryDeck.length} مربعات` : `${memoryDeck.length} cards`}</span>
              </p>
              {memoryPreviewing && (
                <p
                  role="status"
                  className="text-xs font-extrabold text-[#D97706] transition-opacity duration-150"
                >
                  {isAr ? 'احفظ أماكن البطاقات...' : 'Memorize the cards!'}
                </p>
              )}
            </div>

            <div
              className={`grid gap-2.5 w-full ${
                memoryDeck.length >= 8
                  ? 'grid-cols-2 max-w-[270px]'
                  : memoryDeck.length === 6
                  ? 'grid-cols-3 max-w-[310px]'
                  : 'grid-cols-2 max-w-[260px]'
              }`}
            >
              {memoryDeck.map((card) => {
                const isMatched = matchedCardIds.includes(card.id);
                const isFlipped =
                  memoryPreviewing || flippedCardIds.includes(card.id) || isMatched;
                const cardHeight =
                  memoryDeck.length >= 8 ? 'h-[78px]' : memoryDeck.length === 6 ? 'h-[98px]' : 'h-[112px]';
                const artSize = memoryDeck.length >= 8 ? 58 : 66;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleFlipCard(card.id)}
                    aria-label={
                      isFlipped
                        ? card.subject
                        : isAr
                        ? 'بطاقة مقلوبة'
                        : 'Hidden memory card'
                    }
                    className={`${cardHeight} rounded-3xl flex items-center justify-center transition-transform duration-200 active:scale-95 ${
                      isMatched
                        ? 'bg-[#E6FAEE] ring-4 ring-[#13BF5B]'
                        : memoryPreviewing
                        ? 'bg-[#FFFDF2] ring-2 ring-[#FACC13]'
                        : isFlipped
                        ? 'bg-[#F4F6FF] ring-2 ring-[#28ACE4]'
                        : 'bg-[#0D0A6E] shadow-[0_5px_0_#070544] hover:bg-[#1c198d]'
                    }`}
                  >
                    {isFlipped ? (
                      <AnimalIllustration subject={card.subject} size={artSize} />
                    ) : (
                      <StarCompanion
                        color="#FACC13"
                        size={memoryDeck.length >= 8 ? 36 : 44}
                        withLimbs={false}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. VISUAL ADDITION CHALLENGE (50 unique sums) */}
        {challenge.type === 'math-quiz' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center gap-6 my-2">
            <div
              dir="ltr"
              className="w-full max-w-[300px] p-5 rounded-3xl bg-[#F4F6FF] flex flex-col items-center justify-center gap-4"
            >
              {/* Crisp big equation display */}
              <div className="flex items-center justify-center gap-3 tabular-nums">
                <span className="min-w-[54px] h-[54px] px-3 rounded-2xl bg-[#F46C0D] text-white text-3xl font-black flex items-center justify-center shadow-[0_4px_0_#C95200]">
                  {challenge.mathLeft ?? 1}
                </span>
                <span className="text-3xl font-black text-[#0D0A6E]">+</span>
                <span className="min-w-[54px] h-[54px] px-3 rounded-2xl bg-[#28ACE4] text-white text-3xl font-black flex items-center justify-center shadow-[0_4px_0_#1587BC]">
                  {challenge.mathRight ?? 2}
                </span>
                <span className="text-3xl font-black text-[#0D0A6E]">=</span>
                <span className="min-w-[54px] h-[54px] px-3 rounded-2xl bg-white border-2 border-dashed border-[#0D0A6E]/30 text-[#0D0A6E] text-3xl font-black flex items-center justify-center">
                  ?
                </span>
              </div>

              {/* Visual star counters (sized smartly so even 10+10 stays clean) */}
              <div className="flex items-center justify-center gap-4">
                <div className="flex flex-wrap justify-center gap-1 max-w-[116px]">
                  {Array.from({ length: challenge.mathLeft ?? 1 }).map((_, idx) => (
                    <StarCompanion
                      key={`l-${idx}`}
                      color="#F46C0D"
                      size={(challenge.mathLeft ?? 1) > 5 ? 20 : 30}
                      withLimbs={false}
                    />
                  ))}
                </div>
                <span className="text-xl font-black text-slate-300">+</span>
                <div className="flex flex-wrap justify-center gap-1 max-w-[116px]">
                  {Array.from({ length: challenge.mathRight ?? 2 }).map((_, idx) => (
                    <StarCompanion
                      key={`r-${idx}`}
                      color="#28ACE4"
                      size={(challenge.mathRight ?? 2) > 5 ? 20 : 30}
                      withLimbs={false}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 w-full max-w-[290px]">
              {(challenge.mathChoices || [2, 3, 4, 5]).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    if (num === challenge.mathAnswer) {
                      finishSuccess();
                    } else {
                      triggerWrong();
                    }
                  }}
                  className="min-h-[60px] rounded-2xl bg-[#0D0A6E] hover:bg-[#1c198d] text-white text-2xl font-extrabold tabular-nums shadow-[0_4px_0_#06043b] active:translate-y-[2px] transition-transform"
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Celebration overlay */}
      {result && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'أحسنت! إجابة صحيحة' : 'Great job!'}
          className="absolute inset-0 z-30 bg-[#0D0A6E]/80 backdrop-blur-xs flex items-center justify-center p-6 animate-pop-in"
        >
          <ConfettiStars active={Boolean(result)} />
          <div className="w-full max-w-[300px] bg-white rounded-3xl p-6 text-center shadow-2xl relative z-10">
            <div className="flex items-center justify-center mb-2">
              <StarCompanion color="#FACC13" size={76} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#0D0A6E]">
              {isAr ? 'ممتاز يا بطل!' : 'Awesome Job!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mt-1 tabular-nums">
              {isAr ? `ربحت +${result.starsAwarded} نجوم` : `You earned +${result.starsAwarded} stars`}
            </p>

            {result.newlyUnlocked.length > 0 && (
              <div className="mt-4 p-3 rounded-2xl bg-[#FFF8D6] flex items-center justify-center gap-2 text-[#0D0A6E]">
                <Trophy className="w-5 h-5 text-[#F46C0D]" />
                <span className="text-xs font-extrabold">
                  {isAr
                    ? `كأس جديد: ${result.newlyUnlocked[0].titleAr}`
                    : `New Trophy: ${result.newlyUnlocked[0].titleEn}`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onNext}
              className="mt-5 w-full min-h-[50px] rounded-2xl bg-[#13BF5B] hover:bg-[#0fa84f] text-white text-base font-extrabold shadow-[0_4px_0_#0C9445] active:translate-y-[2px]"
            >
              {challengeIndex + 1 < totalInCategory
                ? isAr
                  ? 'المرحلة التالية'
                  : 'Next Stage'
                : isAr
                ? 'استلام الجوائز'
                : 'View Rewards'}
            </button>

            {onOpenStages && (
              <button
                type="button"
                onClick={onOpenStages}
                className="mt-2.5 w-full min-h-[42px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#0D0A6E] text-xs font-bold"
              >
                {isAr ? 'العودة لخريطة المراحل' : 'Back to Stage Map'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
