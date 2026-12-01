import React from 'react';
import type {
  Language,
  MatrixCell,
  PuzzleVisual,
  RotationGrid,
  ScaleToken,
  ShapeKind,
  FillKind,
} from '../types/game';

const COLOR_HEX: Record<'cobalt' | 'amber' | 'emerald' | 'coral', string> = {
  cobalt: '#2563EB',
  amber: '#D97706',
  emerald: '#059669',
  coral: '#E11D48',
};

function renderShapeSvg(
  shape: ShapeKind,
  fill: FillKind,
  color: 'cobalt' | 'amber' | 'emerald' | 'coral',
  patternId: string,
  size = 34
) {
  const hex = COLOR_HEX[color];
  const fillAttr =
    fill === 'solid' ? hex : fill === 'striped' ? `url(#${patternId})` : 'none';
  const strokeWidth = fill === 'outline' ? 3 : 2.2;

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0">
      <defs>
        <pattern
          id={patternId}
          width="5"
          height="5"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="5" stroke={hex} strokeWidth="2.4" />
        </pattern>
      </defs>
      {shape === 'circle' && (
        <circle cx="20" cy="20" r="14" fill={fillAttr} stroke={hex} strokeWidth={strokeWidth} />
      )}
      {shape === 'square' && (
        <rect
          x="7"
          y="7"
          width="26"
          height="26"
          rx="4"
          fill={fillAttr}
          stroke={hex}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'triangle' && (
        <polygon
          points="20,5 35,33 5,33"
          strokeLinejoin="round"
          fill={fillAttr}
          stroke={hex}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'diamond' && (
        <polygon
          points="20,4 35,20 20,36 5,20"
          strokeLinejoin="round"
          fill={fillAttr}
          stroke={hex}
          strokeWidth={strokeWidth}
        />
      )}
      {shape === 'hex' && (
        <polygon
          points="20,4 34,12 34,28 20,36 6,28 6,12"
          strokeLinejoin="round"
          fill={fillAttr}
          stroke={hex}
          strokeWidth={strokeWidth}
        />
      )}
    </svg>
  );
}

export const MatrixTileView: React.FC<{
  cell: MatrixCell | null;
  uid: string;
  compact?: boolean;
}> = ({ cell, uid, compact = false }) => {
  if (!cell) {
    return (
      <div className="w-full h-full flex items-center justify-center rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-50/70 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-display font-bold text-2xl">
        ?
      </div>
    );
  }

  const iconSize = compact ? (cell.count > 1 ? 18 : 28) : cell.count > 1 ? 22 : 36;

  return (
    <div className="w-full h-full flex items-center justify-center gap-0.5 flex-wrap p-1">
      {Array.from({ length: cell.count }).map((_, i) => (
        <React.Fragment key={i}>
          {renderShapeSvg(
            cell.shape,
            cell.fill,
            cell.color,
            `pat_${uid}_${i}`,
            iconSize
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export const RotationGridView: React.FC<{
  grid: RotationGrid;
  compact?: boolean;
}> = ({ grid, compact = false }) => {
  const cellSize = compact
    ? grid.size === 4
      ? 'w-3.5 h-3.5 rounded-[3px]'
      : 'w-4.5 h-4.5 rounded-[4px]'
    : grid.size === 4
    ? 'w-7 h-7 sm:w-8 sm:h-8 rounded-md'
    : 'w-9 h-9 sm:w-10 sm:h-10 rounded-lg';

  return (
    <div
      dir="ltr"
      className="inline-grid gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
      style={{ gridTemplateColumns: `repeat(${grid.size}, minmax(0, 1fr))` }}
    >
      {grid.cells.map((val, idx) => (
        <div
          key={idx}
          className={`${cellSize} flex items-center justify-center transition-colors ${
            val === 2
              ? 'bg-amber-500 shadow-sm'
              : val === 1
              ? 'bg-blue-600'
              : 'bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70'
          }`}
        >
          {val === 2 && (
            <span
              className={`${
                compact ? 'w-1.5 h-1.5' : 'w-2.5 h-2.5'
              } rotate-45 bg-white/95 rounded-[1px]`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

const ScaleTokenView: React.FC<{ token: ScaleToken }> = ({ token }) => {
  const hex = COLOR_HEX[token.color];
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" className="shrink-0">
      {token.shape === 'cube' && (
        <rect x="5" y="5" width="22" height="22" rx="5" fill={hex} />
      )}
      {token.shape === 'orb' && <circle cx="16" cy="16" r="11" fill={hex} />}
      {token.shape === 'prism' && (
        <polygon points="16,4 28,26 4,26" strokeLinejoin="round" fill={hex} />
      )}
    </svg>
  );
};

export const PuzzleVisualBoard: React.FC<{
  visual: PuzzleVisual;
  puzzleId: string;
  lang: Language;
}> = ({ visual, puzzleId, lang }) => {
  if (visual.kind === 'matrix') {
    const cellBox =
      visual.size === 2
        ? 'w-20 h-20 sm:w-24 sm:h-24'
        : 'w-16 h-16 sm:w-20 sm:h-20';
    return (
      <div className="flex justify-center py-1">
        <div
          dir="ltr"
          className="inline-grid gap-2 p-2.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
          style={{ gridTemplateColumns: `repeat(${visual.size}, minmax(0, 1fr))` }}
        >
          {visual.cells.map((cell, idx) => (
            <div
              key={idx}
              className={`${cellBox} rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center`}
            >
              <MatrixTileView cell={cell} uid={`${puzzleId}_m_${idx}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'scale') {
    return (
      <div dir="ltr" className="flex flex-col gap-2 max-w-sm mx-auto py-1">
        {visual.equations.map((eq, rowIdx) => {
          const isQuestion = eq.result === undefined;
          return (
            <div
              key={rowIdx}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${
                isQuestion
                  ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80'
              }`}
            >
              <div className="flex items-center gap-2 flex-wrap">
                {eq.terms.map((term, tIdx) => (
                  <React.Fragment key={tIdx}>
                    {tIdx > 0 && (
                      <span className="text-slate-400 font-bold text-base">+</span>
                    )}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: term.coefficient }).map((_, cIdx) => (
                        <ScaleTokenView key={cIdx} token={term.token} />
                      ))}
                    </div>
                  </React.Fragment>
                ))}
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-slate-400 font-bold text-lg">=</span>
                <span
                  className={`font-mono-num font-bold text-xl min-w-[2.2rem] text-center ${
                    isQuestion
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {isQuestion ? '?' : eq.result}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (visual.kind === 'rotation') {
    return (
      <div className="flex flex-col items-center gap-2.5 py-1">
        <RotationGridView grid={visual.target} />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {visual.angleLabel[lang]}
        </span>
      </div>
    );
  }

  if (visual.kind === 'sequence') {
    return (
      <div dir="ltr" className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap py-4">
        {visual.items.map((item, idx) => {
          const isMissing = item === null;
          return (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span className="text-slate-300 dark:text-slate-600 font-bold select-none">
                  →
                </span>
              )}
              <div
                className={`min-w-[3.1rem] sm:min-w-[3.6rem] h-13 sm:h-14 px-3 rounded-xl flex items-center justify-center font-mono-num font-bold text-lg sm:text-xl border ${
                  isMissing
                    ? 'border-2 border-dashed border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                }`}
              >
                {isMissing ? '?' : item}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  if (visual.kind === 'grid_count') {
    const cellBox =
      visual.size === 4
        ? 'w-12 h-12 sm:w-14 sm:h-14'
        : 'w-16 h-16 sm:w-18 sm:h-18';
    const iconSize = visual.size === 4 ? 26 : 32;
    return (
      <div className="flex justify-center py-1">
        <div
          dir="ltr"
          className="inline-grid gap-2 p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
          style={{ gridTemplateColumns: `repeat(${visual.size}, minmax(0, 1fr))` }}
        >
          {visual.items.map((item, idx) => (
            <div
              key={idx}
              className={`${cellBox} rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center`}
            >
              {renderShapeSvg(
                item.shape,
                item.fill,
                item.color,
                `gc_${puzzleId}_${idx}`,
                iconSize
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Concept Bridge
  return (
    <div className="py-4 px-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center max-w-md mx-auto">
      <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
        {visual.badge[lang]}
      </div>
      <div className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 text-balance">
        {visual.clueTitle[lang]}
      </div>
      {visual.clueFormula && (
        <div className="mt-2 font-display font-semibold text-base sm:text-lg text-amber-600 dark:text-amber-400">
          {visual.clueFormula[lang]}
        </div>
      )}
    </div>
  );
};
