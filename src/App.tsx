import {useEffect} from 'react';
import {ActionControls} from './components/ActionControls';
import {ChronoDigits} from './components/ChronoDigits';
import {LapList} from './components/LapList';
import {useStopwatch} from './hooks/useStopwatch';

export default function App() {
  const {
    isRunning,
    isIdle,
    totalMs,
    currentLapMs,
    laps,
    extremes,
    toggleStartStop,
    handleLapOrReset,
  } = useStopwatch();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        toggleStartStop();
      } else if (event.key === 'l' || event.key === 'L') {
        if (isRunning) {
          event.preventDefault();
          handleLapOrReset();
        }
      } else if (event.key === 'r' || event.key === 'R') {
        if (!isRunning && !isIdle) {
          event.preventDefault();
          handleLapOrReset();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleLapOrReset, isIdle, isRunning, toggleStartStop]);

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#050608] text-white flex justify-center">
      <main className="safe-area-shell w-full max-w-2xl h-full flex flex-col overflow-hidden">
        {/* 第一欄（上方）：目前分段時間 */}
        <section
          aria-label="目前分段時間"
          className="shrink-0 pt-1 pb-3.5 sm:pb-4 border-b border-white/[0.1] phone-landscape:flex-1 phone-landscape:min-h-0 phone-landscape:flex phone-landscape:flex-col phone-landscape:justify-center phone-landscape:py-1"
        >
          <div className="flex items-center justify-between px-1 mb-1.5 phone-landscape:mb-0.5">
            <h1 className="text-sm sm:text-base phone-landscape:text-xs font-semibold tracking-[0.06em] text-zinc-400">
              目前分段時間
            </h1>
            <span className="chrono-digits text-sm phone-landscape:text-xs font-medium text-zinc-500 whitespace-nowrap">
              第 {String(laps.length + 1).padStart(2, '0')} 段
            </span>
          </div>
          <div className="flex items-center justify-center py-1 phone-landscape:py-0">
            <ChronoDigits ms={currentLapMs} variant="lap" />
          </div>
        </section>

        {/* 第二欄（中間）：個別分段時間清單（直向唯一可垂直捲動區塊；手機橫向隱藏） */}
        <section
          aria-label="個別分段時間"
          className="flex-1 min-h-0 flex flex-col bg-[#0A0C10] border-b border-white/[0.1] phone-landscape:hidden"
        >
          {laps.length > 0 && (
            <div className="shrink-0 flex items-center justify-between px-4 py-2 border-b border-white/[0.06] text-xs sm:text-sm font-medium text-zinc-500">
              <span>個別分段（共 {laps.length} 筆）</span>
              <span>單段時間</span>
            </div>
          )}
          <LapList laps={laps} extremes={extremes} />
        </section>

        {/* 第三欄（中下）：總時間 */}
        <section
          aria-label="總時間"
          className="shrink-0 pt-3 pb-2.5 sm:pt-3.5 sm:pb-3 phone-landscape:flex-1 phone-landscape:min-h-0 phone-landscape:flex phone-landscape:flex-col phone-landscape:justify-center phone-landscape:py-1"
        >
          <div className="flex items-center justify-between px-1 mb-1.5 phone-landscape:mb-0.5">
            <h2 className="text-sm sm:text-base phone-landscape:text-xs font-semibold tracking-[0.06em] text-amber-400/90">
              總時間
            </h2>
          </div>
          <div className="flex items-center justify-center py-0.5 phone-landscape:py-0">
            <ChronoDigits ms={totalMs} variant="total" />
          </div>
        </section>

        {/* 第四欄（最下方）：並排超大圓角拇指按鈕 */}
        <ActionControls
          isRunning={isRunning}
          isIdle={isIdle}
          onLapOrReset={handleLapOrReset}
          onToggleStartStop={toggleStartStop}
        />
      </main>
    </div>
  );
}
