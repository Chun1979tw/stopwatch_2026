import {memo, useEffect, useRef} from 'react';
import type {LapExtremes, LapRecord} from '../hooks/useStopwatch';
import {ChronoDigits} from './ChronoDigits';

interface LapListProps {
  laps: LapRecord[];
  extremes: LapExtremes;
}

export const LapList = memo(function LapList({laps, extremes}: LapListProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const previousCountRef = useRef(0);

  useEffect(() => {
    if (laps.length > previousCountRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    previousCountRef.current = laps.length;
  }, [laps.length]);

  if (laps.length === 0) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-lg font-semibold text-zinc-400 tracking-wide">
          尚無分段紀錄
        </p>
        <p className="mt-1.5 text-sm text-zinc-500">
          開始計時後點擊「分段」記錄每一段時間
        </p>
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="lap-scroll flex-1 min-h-0 px-3 sm:px-4"
      role="list"
      aria-label="個別分段時間清單"
    >
      <ul className="divide-y divide-white/[0.08]">
        {laps.map((lap) => {
          const isFastest = extremes.fastestId === lap.id;
          const isSlowest = extremes.slowestId === lap.id;

          const rowTone = isFastest
            ? 'text-emerald-400'
            : isSlowest
              ? 'text-red-400'
              : 'text-zinc-100';

          const indexTone = isFastest
            ? 'text-emerald-400'
            : isSlowest
              ? 'text-red-400'
              : 'text-zinc-400';

          return (
            <li
              key={lap.id}
              role="listitem"
              className={`flex items-center justify-between gap-3 py-3.5 sm:py-4 px-1.5 ${rowTone}`}
            >
              <div className="flex items-baseline gap-2.5 min-w-0">
                <span
                  className={`chrono-digits text-lg sm:text-xl font-bold whitespace-nowrap ${indexTone}`}
                >
                  分段 {String(lap.lapNumber).padStart(2, '0')}
                </span>
                {isFastest && (
                  <span className="text-sm sm:text-base font-bold tracking-wide text-emerald-400 whitespace-nowrap">
                    · 最快
                  </span>
                )}
                {isSlowest && (
                  <span className="text-sm sm:text-base font-bold tracking-wide text-red-400 whitespace-nowrap">
                    · 最慢
                  </span>
                )}
              </div>

              <ChronoDigits ms={lap.durationMs} variant="row" />
            </li>
          );
        })}
      </ul>
    </div>
  );
});
