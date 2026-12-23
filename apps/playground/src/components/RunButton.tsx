import { Play, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RunButton({
  running,
  onRun,
  onStop,
  className,
}: Readonly<{ running: boolean; onRun: () => void; onStop: () => void; className?: string }>) {
  return (
    <button
      type="button"
      onClick={running ? onStop : onRun}
      title={running ? undefined : 'Ctrl or ⌘ + Enter'}
      className={cn('button button-bus h-14 min-w-[140px] px-8 text-xl', running && 'button-white', className)}
    >
      {running ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
      {running ? 'Stop' : 'Run'}
    </button>
  );
}
