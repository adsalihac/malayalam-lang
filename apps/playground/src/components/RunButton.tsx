import { Bell, Square } from 'lucide-react';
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
      className={cn('button button-bus min-w-[92px]', className)}
    >
      {running ? <Square className="h-4 w-4 fill-current" /> : <Bell className="h-4 w-4 fill-current" />}
      {running ? 'Stop' : 'Run'}
    </button>
  );
}
