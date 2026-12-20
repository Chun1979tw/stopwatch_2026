import {formatStopwatchParts} from '../utils/timeFormat';

interface ChronoDigitsProps {
  ms: number;
  variant: 'lap' | 'total' | 'row';
  className?: string;
}

function DigitPair({value}: {value: string}) {
  return (
    <>
      <span className="inline-block w-[0.58em] text-center">{value[0]}</span>
      <span className="inline-block w-[0.58em] text-center">{value[1]}</span>
    </>
  );
}

function Separator({className = ''}: {className?: string}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-[0.28em] text-center ${className}`}
    >
      :
    </span>
  );
}

export function ChronoDigits({ms, variant, className = ''}: ChronoDigitsProps) {
  const parts = formatStopwatchParts(ms);
  const isLongHours = parts.hours.length > 2;

  const sizeClass =
    variant === 'row'
      ? isLongHours
        ? 'text-[clamp(1.45rem,5.8vw,1.95rem)] leading-none font-semibold'
        : 'text-[clamp(1.6rem,6.6vw,2.15rem)] leading-none font-semibold'
      : isLongHours
        ? 'text-[clamp(3.15rem,14.8vw,5.1rem)] phone-landscape:text-[clamp(2rem,17.5dvh,4.25rem)] leading-none font-bold'
        : 'text-[clamp(3.6rem,17vw,5.75rem)] phone-landscape:text-[clamp(2.25rem,19.5dvh,4.75rem)] leading-none font-bold';

  const colorClass =
    variant === 'lap'
      ? 'text-[#2DD4CF]'
      : variant === 'total'
        ? 'text-amber-400'
        : '';

  const separatorClass =
    variant === 'total'
      ? 'text-amber-400/65'
      : variant === 'lap'
        ? 'text-[#2DD4CF]/65'
        : 'opacity-60';

  return (
    <span
      className={`chrono-digits inline-flex items-baseline justify-center whitespace-nowrap select-none ${sizeClass} ${colorClass} ${className}`}
      aria-label={parts.fullText}
    >
      <span className="inline-flex">
        {parts.hours.split('').map((digit, index) => (
          <span key={index} className="inline-block w-[0.58em] text-center">
            {digit}
          </span>
        ))}
      </span>
      <Separator className={separatorClass} />
      <DigitPair value={parts.minutes} />
      <Separator className={separatorClass} />
      <DigitPair value={parts.seconds} />
    </span>
  );
}
