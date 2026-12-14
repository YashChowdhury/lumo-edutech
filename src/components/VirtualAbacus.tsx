import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { numberToRods, rodsToNumber } from '../utils/abacusEngine';

interface VirtualAbacusProps {
  rodCount?: number;
  onRodCountChange?: (n: number) => void;
  controlledValue?: number | null;
  onChangeValue?: (val: number) => void;
  readOnly?: boolean;
  compact?: boolean;
}

export const VirtualAbacus: React.FC<VirtualAbacusProps> = ({
  rodCount = 7,
  onRodCountChange,
  controlledValue = null,
  onChangeValue,
  readOnly = false,
  compact = false,
}) => {
  // rods[0] is rightmost (ones place). Each value 0..9
  const [rods, setRods] = useState<number[]>(() => numberToRods(controlledValue ?? 0, rodCount));

  useEffect(() => {
    setRods((prev) => {
      if (controlledValue !== null && controlledValue !== undefined) {
        return numberToRods(controlledValue, rodCount);
      }
      const next = Array.from({ length: rodCount }, (_, i) => prev[i] ?? 0);
      return next;
    });
  }, [rodCount, controlledValue]);

  const totalValue = rodsToNumber(rods);

  const updateRod = (rodIdx: number, newDigit: number) => {
    if (readOnly) return;
    setRods((prev) => {
      const next = [...prev];
      next[rodIdx] = newDigit;
      onChangeValue?.(rodsToNumber(next));
      return next;
    });
  };

  const toggleHeaven = (rodIdx: number) => {
    const curr = rods[rodIdx] ?? 0;
    const hasHeaven = curr >= 5;
    const earth = curr % 5;
    updateRod(rodIdx, (hasHeaven ? 0 : 5) + earth);
  };

  const clickEarth = (rodIdx: number, beadPosition1to4: number) => {
    const curr = rods[rodIdx] ?? 0;
    const heaven = curr >= 5 ? 5 : 0;
    const currentEarth = curr % 5;
    // If clicking an active bead, lower it and those below; otherwise raise up to this bead
    const nextEarth = beadPosition1to4 <= currentEarth ? beadPosition1to4 - 1 : beadPosition1to4;
    updateRod(rodIdx, heaven + nextEarth);
  };

  const handleReset = () => {
    if (readOnly) return;
    const zeros = Array.from({ length: rodCount }, () => 0);
    setRods(zeros);
    onChangeValue?.(0);
  };

  // Display left-to-right (highest place value on the left, ones on the right)
  const displayIndices = Array.from({ length: rodCount }, (_, i) => rodCount - 1 - i);

  return (
    <div className="rounded-2xl border-2 border-amber-700/60 bg-gradient-to-b from-[#3A2416] to-[#26160C] p-3 sm:p-4 shadow-xl select-none">
      {/* Wooden Frame Inner */}
      <div className="rounded-xl border-4 border-[#8B5A2B] bg-[#F3E1C0] px-2 sm:px-4 py-3 relative overflow-x-auto">
        <div
          className="grid gap-1 sm:gap-2 min-w-fit mx-auto"
          style={{ gridTemplateColumns: `repeat(${rodCount}, minmax(${compact ? '34px' : '42px'}, 1fr))` }}
        >
          {displayIndices.map((rodIdx) => {
            const digit = rods[rodIdx] ?? 0;
            const heavenActive = digit >= 5;
            const earthActiveCount = digit % 5;
            const isUnitRod = rodIdx === 0;
            const isThousandRod = rodIdx > 0 && rodIdx % 3 === 0;

            return (
              <div key={rodIdx} className="flex flex-col items-center relative">
                {/* Rod vertical pole */}
                <div className="absolute top-0 bottom-0 w-1 bg-[#7C5B3E]/60 rounded-full z-0" />

                {/* Heaven Section (1 bead worth 5) */}
                <div className={`${compact ? 'h-12' : 'h-14'} flex flex-col justify-start items-center z-10 w-full`}>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => toggleHeaven(rodIdx)}
                    aria-label={`Rod ${rodIdx + 1} heaven bead (5)`}
                    className={`w-8 sm:w-9 ${compact ? 'h-5' : 'h-6'} rounded-full border border-amber-950/40 shadow-md transition-transform duration-150 cursor-pointer ${
                      heavenActive
                        ? 'translate-y-6 bg-gradient-to-b from-amber-400 to-amber-600 ring-2 ring-amber-300/60'
                        : 'translate-y-0.5 bg-gradient-to-b from-amber-700 to-amber-900 hover:brightness-110'
                    }`}
                  />
                </div>

                {/* Reckoning Beam */}
                <div className="w-full h-2.5 bg-[#5C3A21] border-y border-amber-950/50 z-20 flex items-center justify-center my-0.5">
                  {(isUnitRod || isThousandRod) && (
                    <span
                      className={`w-2 h-2 rounded-full ${isUnitRod ? 'bg-amber-300' : 'bg-white'}`}
                      title={isUnitRod ? 'Ones unit marker' : 'Thousands marker'}
                    />
                  )}
                </div>

                {/* Earth Section (4 beads worth 1 each) */}
                <div className={`${compact ? 'h-24' : 'h-28'} flex flex-col justify-between items-center py-1 z-10 w-full`}>
                  {[1, 2, 3, 4].map((pos) => {
                    const isActive = pos <= earthActiveCount;
                    return (
                      <button
                        key={pos}
                        type="button"
                        disabled={readOnly}
                        onClick={() => clickEarth(rodIdx, pos)}
                        aria-label={`Rod ${rodIdx + 1} earth bead ${pos}`}
                        className={`w-8 sm:w-9 ${compact ? 'h-4' : 'h-5'} rounded-full border border-amber-950/40 shadow-sm transition-transform duration-150 cursor-pointer ${
                          isActive
                            ? '-translate-y-1.5 bg-gradient-to-b from-amber-400 to-amber-600 ring-2 ring-amber-300/60'
                            : 'translate-y-1.5 bg-gradient-to-b from-amber-700 to-amber-900 hover:brightness-110'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Abacus Footer Controls */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-amber-100 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-amber-300/80 text-xs uppercase tracking-wider font-semibold">Shows:</span>
          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-950/80 border border-amber-500/40 font-display font-bold text-amber-300 text-base">
            {totalValue.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onRodCountChange && (
            <label className="flex items-center gap-1.5 text-xs text-amber-200/90">
              Rods
              <select
                value={rodCount}
                onChange={(e) => onRodCountChange(Number(e.target.value))}
                className="bg-indigo-950 border border-amber-500/40 rounded-lg px-2 py-1 text-xs text-amber-100"
              >
                {[3, 5, 7, 9, 11, 13, 17].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
