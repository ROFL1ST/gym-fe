import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function SunDiscIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="7" />
      <line x1="2" y1="12" x2="22" y2="12" />
    </svg>
  );
}

export function DumbbellIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <line x1="6" y1="12" x2="18" y2="12" />
      <rect x="3" y="8" width="3" height="8" />
      <rect x="18" y="8" width="3" height="8" />
      <line x1="1" y1="10" x2="1" y2="14" />
      <line x1="23" y1="10" x2="23" y2="14" />
    </svg>
  );
}

export function HomeFloorIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <path d="M3 11L12 4L21 11V20H3V11Z" />
      <line x1="9" y1="20" x2="9" y2="14" />
      <line x1="15" y1="20" x2="15" y2="14" />
      <line x1="9" y1="14" x2="15" y2="14" />
    </svg>
  );
}

export function MealPlateIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="4" x2="12" y2="8" />
    </svg>
  );
}

export function ChartTrendIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <polyline points="3 18 3 20 21 20" />
      <polyline points="5 15 10 10 14 13 20 6" />
      <polyline points="16 6 20 6 20 10" />
    </svg>
  );
}

export function UserFrameIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20C5 16.5 8 14 12 14C16 14 19 16.5 19 20" />
    </svg>
  );
}

export function SwapActionIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <polyline points="16 3 20 7 16 11" />
      <line x1="4" y1="7" x2="20" y2="7" />
      <polyline points="8 21 4 17 8 13" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

export function RefreshActionIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <path d="M20 11A8 8 0 1 0 18 17" />
      <polyline points="20 5 20 11 14 11" />
    </svg>
  );
}

export function CheckMarkIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} className={className} aria-hidden="true" {...props}>
      <polyline points="5 12 10 17 19 7" />
    </svg>
  );
}

export function TimerRingIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="13" r="8" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="13" x2="15" y2="15" />
      <line x1="9" y1="2" x2="15" y2="2" />
    </svg>
  );
}

export function MenuBarsIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export function CloseCrossIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  );
}

export function ArrowRightIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className} aria-hidden="true" {...props}>
      <line x1="4" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}
