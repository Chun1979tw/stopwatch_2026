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
  const leftLabel = isRunning ? '分段' : isIdle ? '分段' : '重置';
  const leftDisabled = isIdle;

  const rightLabel = isRunning ? '停止' : '開始';

  const leftButtonStyle = leftDisabled
    ? 'bg-[#111318] text-zinc-600 border-white/[0.06] cursor-not-allowed'
    : isRunning
      ? 'bg-[#1D222C] text-white border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] active:bg-[#2A3140] active:scale-[0.95]'
      : 'bg-[#252A36] text-zinc-100 border-white/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] active:bg-[#32394A] active:scale-[0.95]';

  const rightButtonStyle = isRunning
    ? 'bg-[#DC2626] text-white border-red-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] active:bg-[#B91C1C] active:scale-[0.95]'
    : 'bg-[#15803D] text-white border-emerald-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] active:bg-[#166534] active:scale-[0.95]';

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
        onClick={onToggleStartStop}
        aria-label={rightLabel}
        className={`tactile-btn h-[100px] sm:h-[108px] phone-landscape:h-[clamp(56px,22dvh,88px)] w-full rounded-[26px] phone-landscape:rounded-[20px] border flex items-center justify-center text-[28px] sm:text-[32px] phone-landscape:text-[clamp(1.35rem,6.5dvh,1.75rem)] font-bold tracking-[0.08em] whitespace-nowrap transition-[transform,background-color] duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${rightButtonStyle}`}
      >
        {rightLabel}
      </button>
    </div>
  );
}
