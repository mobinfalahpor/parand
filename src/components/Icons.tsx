import type { CategoryId } from '../types';

interface IconProps {
  className?: string;
}

export function DressLineIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 7l2 6c1.1 2.2 6.9 2.2 8 0l2-6" />
      <path d="M18 7l-1.5 6.5c-.5 2.4-.2 4.8 1.3 6.7l.7 1.1c.6.9.6 2.1 0 3L11.5 40c-.3.6.1 1.2.8 1.2h23.4c.7 0 1.1-.6.8-1.2L29.5 24.3c-.6-.9-.6-2.1 0-3l.7-1.1c1.5-1.9 1.8-4.3 1.3-6.7L30 7" />
      <path d="M18.5 22.5h11" />
    </svg>
  );
}

export function BlouseLineIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 8l5 4 5-4" />
      <path d="M19 8l-7 3.8L7 22l5.2 2.4L15 18v21.2c0 .6.4 1 1 1h16c.6 0 1-.4 1-1V18l2.8 6.4L41 22l-5-10.2L29 8" />
      <path d="M24 12v28" />
      <circle cx="21.5" cy="20" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="21.5" cy="26" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="21.5" cy="32" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TrousersLineIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 8h18l2 32.5c0 .6-.4 1-1 1h-6.8c-.5 0-.9-.4-1-.9L24.3 22h-.6l-1.9 18.6c-.1.5-.5.9-1 .9H14c-.6 0-1-.4-1-1L15 8z" />
      <path d="M15 13h18" />
      <path d="M24 8v6.5" />
      <path d="M19 13l-.7 5.5" />
      <path d="M29 13l.7 5.5" />
    </svg>
  );
}

export function CoatLineIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.5 7L24 19l5.5-12" />
      <path d="M18.5 7l-6.5 4.2L7.5 31l4.5 1 3-13v20.2c0 .6.4 1 1 1h16c.6 0 1-.4 1-1V19l3 13 4.5-1-4.5-19.8L29.5 7" />
      <path d="M24 19v21.2" />
      <path d="M15 26h18" />
      <rect x="22" y="24.2" width="4" height="3.6" rx="0.5" />
    </svg>
  );
}

export function DefaultGarmentIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M24 14a3 3 0 1 0-3-3" />
      <path d="M24 14v3.5L9.5 28.5c-1.1.8-.5 2.5.8 2.5h27.4c1.3 0 1.9-1.7.8-2.5L24 17.5" />
    </svg>
  );
}

export function CategoryIcon({
  category,
  className,
}: {
  category: Exclude<CategoryId, 'all'>;
  className?: string;
}) {
  switch (category) {
    case 'dress':
      return <DressLineIcon className={className} />;
    case 'blouse':
      return <BlouseLineIcon className={className} />;
    case 'trousers':
      return <TrousersLineIcon className={className} />;
    case 'coat':
      return <CoatLineIcon className={className} />;
    default:
      return <DefaultGarmentIcon className={className} />;
  }
}

export function InstagramIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TelegramIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.2 4.6L2.8 11.7c-.8.3-.8 1.5.1 1.7l4.6 1.4 1.8 5.2c.2.6 1 .7 1.4.2l2.6-2.9 4.5 3.3c.6.4 1.4.1 1.6-.6l3-14.2c.2-.8-.6-1.5-1.2-1.2z" />
      <path d="M7.5 14.8L18 8.3" />
    </svg>
  );
}

export function PinterestIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 19l1.8-7.4" />
      <path d="M10.4 14.2c.6.7 1.4 1.1 2.4 1.1 2.1 0 3.7-1.9 3.7-4.4 0-2.1-1.7-3.8-4.2-3.8-2.8 0-4.6 1.9-4.6 4.1 0 1 .4 1.9 1.1 2.4" />
    </svg>
  );
}

export function EnamadBadgeIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 4L33 9.5v9.8c0 8.2-5.4 14.2-13 16.7C12.4 33.5 7 27.5 7 19.3V9.5L20 4z" />
      <path d="M20 11.2l1.6 3.5 3.8.5-2.8 2.6.7 3.8-3.3-1.8-3.3 1.8.7-3.8-2.8-2.6 3.8-.5L20 11.2z" />
      <path d="M15.5 26.5h9" />
    </svg>
  );
}

export function TorobPayBadgeIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="10" width="28" height="20" rx="4" />
      <path d="M6 16h28" />
      <path d="M11 23h7" />
      <circle cx="28" cy="23" r="2.2" />
    </svg>
  );
}

export function DigiPayBadgeIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="14" />
      <path d="M14.5 16h11v8a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-8z" />
      <path d="M17.5 16v-2a2.5 2.5 0 0 1 5 0v2" />
      <path d="M18 21.5l1.5 1.5 3-3" />
    </svg>
  );
}
