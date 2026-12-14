import { useState, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  className?: string;
}

export function Tabs({ items, defaultTabId, className }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id ?? '');
  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-label="Product information tabs"
        className="flex border-b border-[var(--color-border)] gap-6 overflow-x-auto"
      >
        {items.map((tab) => {
          const isActive = tab.id === activeTab?.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                'relative whitespace-nowrap pb-3 text-sm font-medium transition-colors cursor-pointer',
                isActive
                  ? 'text-[var(--color-charcoal)]'
                  : 'text-[var(--color-muted-text)] hover:text-[var(--color-charcoal)]',
              )}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-terracotta)]" />
              )}
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div
          role="tabpanel"
          id={`panel-${activeTab.id}`}
          aria-labelledby={`tab-${activeTab.id}`}
          className="pt-5"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}
