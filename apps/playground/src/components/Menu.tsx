'use client';

import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';

export function Menu({
  trigger,
  children,
  align = 'start',
}: Readonly<{
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'end';
}>) {
  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger asChild>{trigger}</Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[200px] overflow-y-auto rounded-lg border bg-surface p-1.5 text-ink shadow-lg"
        >
          {children}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

export function MenuItem({
  className,
  ...props
}: React.ComponentProps<typeof Dropdown.Item>) {
  return (
    <Dropdown.Item
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded px-3 py-2 text-[15px] outline-none data-[highlighted]:bg-sunken',
        className
      )}
      {...props}
    />
  );
}
