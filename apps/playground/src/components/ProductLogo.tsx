import { cn } from '@/lib/utils';

type ProductLogoProps = {
  className?: string;
};

export function ProductLogo({ className }: Readonly<ProductLogoProps>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[0.7rem] border border-primary/35',
        'bg-gradient-to-br from-sky-500 to-blue-700 shadow-sm',
        className
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        role="img"
        aria-label="MalayalamLang logo"
      >
        <defs>
          <linearGradient id="mlg-cut" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.8)" />
          </linearGradient>
        </defs>

        <circle cx="32" cy="32" r="23" fill="rgba(255,255,255,0.12)" />
        <path
          d="M17 43V21h8l7 11 7-11h8v22h-7V32l-8 12h-1l-8-12v11h-7z"
          fill="url(#mlg-cut)"
        />
      </svg>
    </div>
  );
}
