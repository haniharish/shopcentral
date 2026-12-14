import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  side?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const widthClasses = {
  sm: 'max-w-xs',
  md: 'max-w-md',
  lg: 'max-w-lg',
};

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  side = 'right',
  size = 'md',
  children,
  footer,
  className,
}: DrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const initialX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Drawer panel'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-[var(--color-charcoal)]/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: initialX }}
            animate={{ x: 0 }}
            exit={{ x: initialX }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 flex h-full w-full flex-col bg-[var(--color-warm-ivory)] shadow-[var(--shadow-lg)]',
              side === 'right' ? 'ml-auto border-l border-[var(--color-border)]' : 'mr-auto border-r border-[var(--color-border)]',
              widthClasses[size],
              className,
            )}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
              <div>
                {title && (
                  <h2 className="font-editorial text-xl font-medium text-[var(--color-charcoal)]">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[var(--color-muted-text)]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-[var(--radius-sm)] p-2 text-[var(--color-muted-text)] transition-colors hover:bg-[var(--color-soft-neutral)] hover:text-[var(--color-charcoal)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="border-t border-[var(--color-border)] bg-[var(--color-pure-white)] px-6 py-4">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
