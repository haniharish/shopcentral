import type { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/utils';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-none border border-[#1B0E0D] bg-white px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center border border-[#1B0E0D] bg-[#E3E2DE] text-[#1B0E0D]">
        {icon ?? <PackageOpen className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="font-editorial text-2xl font-bold uppercase text-[#1B0E0D]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#594D4A]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
