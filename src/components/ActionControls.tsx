import {useCallback, useEffect, useRef, useState} from 'react';
import type {MouseEvent, PointerEvent} from 'react';
import {triggerHapticFeedback} from '../utils/timeFormat';

const STOP_HOLD_DURATION_MS = 800;

interface ActionControlsProps {
  isRunning: boolean;
  isIdle: boolean;
  onLapOrReset: () => void;
  onToggleStartStop: () => void;
}

export function ActionControls({
  isRunning,
  isIdle,
  onLapOrReset,
  onToggleStartStop,
}: ActionControlsProps) {
  const [isHoldingStop, setIsHoldingStop] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const suppressResetTimerRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const clearSuppressResetTimer = useCallback(() => {
    if (suppressResetTimerRef.current !== null) {
      window.clearTimeout(suppressResetTimerRef.current);
      suppressResetTimerRef.current = null;
    }
  }, []);

  const scheduleSuppressReset = useCallback(
    (delayMs: number) => {
      clearSuppressResetTimer();
      suppressResetTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressResetTimerRef.current = null;
      }, delayMs);
    },
    [clearSuppressResetTimer],
  );

  const cancelStopHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      clearHoldTimer();
      setIsHoldingStop(false);
      scheduleSuppressReset(150);
    } else {
      setIsHoldingStop(false);
    }
  }, [clearHoldTimer, scheduleSuppressReset]);

  useEffect(() => {
    if (!isRunning) {
      clearHoldTimer();
      setIsHoldingStop(false);
    }
  }, [clearHoldTimer, isRunning]);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      clearSuppressResetTimer();
    };
  }, [clearHoldTimer, clearSuppressResetTimer]);

  const handleRightPointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      if (!isRunning) {
        suppressClickRef.current = false;
        return;
      }

      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      suppressClickRef.current = true;
      clearSuppressResetTimer();
      clearHoldTimer();
      setIsHoldingStop(true);

      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        setIsHoldingStop(false);
        onToggleStartStop();
        triggerHapticFeedback([35, 45, 35]);
        scheduleSuppressReset(600);
      }, STOP_HOLD_DURATION_MS);
    },
    [
      clearHoldTimer,
      clearSuppressResetTimer,
      isRunning,
      onToggleStartStop,
      scheduleSuppressReset,
    ],
  );

  const handleRightClick = useCallback(() => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      clearSuppressResetTimer();
      return;
    }

    onToggleStartStop();
  }, [clearSuppressResetTimer, onToggleStartStop]);

  const handleRightContextMenu = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    },
    [],
  );

  const leftLabel = isRunning ? '分段' : isIdle ? '分段' : '重置';
  const leftDisabled = isIdle;

  const rightLabel = isRunning ? '長按停止' : '開始';

  const leftButtonStyle = leftDisabled
    ? 'bg-[#111318] text-zinc-600 border-white/[0.06] cursor-not-allowed'
    : isRunning
      ? 'bg-[#1D222C] text-white border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] active:bg-[#2A3140] active:scale-[0.95]'
      : 'bg-[#252A36] text-zinc-100 border-white/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] active:bg-[#32394A] active:scale-[0.95]';

  const rightButtonStyle = isRunning
    ? `bg-[#991B1B] text-white border-red-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${
        isHoldingStop ? 'scale-[0.96] border-red-300/70' : ''
      }`
    : 'bg-[#15803D] text-white border-emerald-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] active:bg-[#166534] active:scale-[0.95]';

  const rightTextSize = isRunning
    ? 'text-[24px] sm:text-[28px] phone-landscape:text-[clamp(1.15rem,5.6dvh,1.55rem)] tracking-[0.04em]'
    : 'text-[28px] sm:text-[32px] phone-landscape:text-[clamp(1.35rem,6.5dvh,1.75rem)] tracking-[0.08em]';

  return (
    <div className="shrink-0 grid grid-cols-2 gap-3.5 phone-landscape:gap-3 pt-2 phone-landscape:pt-1.5">
      <button
        type="button"
        disabled={leftDisabled}
        onClick={onLapOrReset}
        aria-label={leftLabel}
        className={`tactile-btn h-[100px] sm:h-[108px] phone-landscape:h-[clamp(56px,22dvh,88px)] w-full rounded-[26px] phone-landscape:rounded-[20px] border flex items-center justify-center text-[28px] sm:text-[32px] phone-landscape:text-[clamp(1.35rem,6.5dvh,1.75rem)] font-bold tracking-[0.08em] whitespace-nowrap transition-[transform,background-color,border-color,color] duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${leftButtonStyle}`}
      >
        {leftLabel}
      </button>

      <button
        type="button"
        onPointerDown={handleRightPointerDown}
        onPointerUp={cancelStopHold}
        onPointerLeave={cancelStopHold}
        onPointerCancel={cancelStopHold}
        onClick={handleRightClick}
        onContextMenu={handleRightContextMenu}
        aria-label={isRunning ? '長按 0.8 秒停止計時' : '開始計時'}
        className={`tactile-btn relative overflow-hidden h-[100px] sm:h-[108px] phone-landscape:h-[clamp(56px,22dvh,88px)] w-full rounded-[26px] phone-landscape:rounded-[20px] border flex items-center justify-center font-bold whitespace-nowrap transition-[transform,background-color,border-color] duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${rightTextSize} ${rightButtonStyle}`}
      >
        {isRunning && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 origin-left bg-[#EF4444] will-change-transform ${
              isHoldingStop
                ? 'scale-x-100 transition-transform duration-[800ms] ease-linear'
                : 'scale-x-0 transition-transform duration-150 ease-out'
            }`}
          />
        )}
        <span className="relative z-10 pointer-events-none">{rightLabel}</span>
      </button>
    </div>
  );
}
