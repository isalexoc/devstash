'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Code,
  Sparkles,
  Terminal,
  StickyNote,
  File,
  Image as ImageIcon,
  Link as LinkIcon,
  Star,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  mockItemTypes,
  mockCollections,
  mockUser,
  mockItemTypeCounts,
} from '@/lib/mock-data';

type LucideIcon = React.ComponentType<{
  className?: string;
  style?: React.CSSProperties;
}>;

const ICON_MAP: Record<string, LucideIcon> = {
  Code,
  Sparkles,
  Terminal,
  StickyNote,
  File,
  Image: ImageIcon,
  Link: LinkIcon,
};

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(true);

  const favoriteCollections = mockCollections.filter((c) => c.isFavorite);
  const recentCollections = mockCollections
    .filter((c) => !c.isFavorite)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  const initials = mockUser.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed top-14 left-0 right-0 bottom-0 z-40 bg-black/60 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'flex flex-col border-r border-border bg-sidebar',
          // Desktop: always visible, in-flow, animated width
          'md:relative md:flex md:flex-col md:shrink-0',
          'md:transition-[width] md:duration-200 md:ease-in-out',
          collapsed ? 'md:w-16' : 'md:w-64',
          // Mobile: hidden by default, fixed overlay when open
          mobileOpen
            ? 'fixed top-14 bottom-0 left-0 z-50 w-64 shadow-xl md:top-auto md:bottom-auto md:left-auto'
            : 'hidden md:flex',
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-center h-14 px-3 border-b border-border shrink-0',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          {!collapsed && (
            <span className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Types
            </span>
          )}
          {/* Desktop collapse toggle */}
          <button
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
          {/* Mobile close */}
          <button
            onClick={onMobileClose}
            className="flex md:hidden items-center justify-center w-7 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex flex-col flex-1 overflow-y-auto py-2">
          {/* Item type links */}
          <nav className="px-2 space-y-0.5">
            {mockItemTypes.map((type) => {
              const Icon = ICON_MAP[type.icon];
              const count = mockItemTypeCounts[type.name] ?? 0;
              return (
                <Link
                  key={type.id}
                  href={`/items/${type.name}s`}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm',
                    'text-muted-foreground hover:text-foreground hover:bg-muted',
                    'transition-colors',
                    collapsed && 'justify-center',
                  )}
                  title={collapsed ? `${type.name}s` : undefined}
                >
                  {Icon && (
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: type.color }}
                    />
                  )}
                  {!collapsed && (
                    <>
                      <span className="flex-1 capitalize">{type.name}s</span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {count}
                      </span>
                    </>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Collections — hidden when collapsed */}
          {!collapsed && (
            <div className="mt-4">
              <button
                onClick={() => setCollectionsOpen((prev) => !prev)}
                className="flex items-center gap-1.5 w-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                {collectionsOpen ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
                Collections
              </button>

              {collectionsOpen && (
                <div className="mt-1 space-y-0.5">
                  {/* Favorites */}
                  <p className="px-3 pt-1 pb-0.5 text-xs uppercase tracking-wider text-muted-foreground/60">
                    Favorites
                  </p>
                  {favoriteCollections.map((col) => (
                    <Link
                      key={col.id}
                      href={`/collections/${col.id}`}
                      className="flex items-center gap-2 px-3 py-1.5 mx-1 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 shrink-0 fill-yellow-400 text-yellow-400" />
                      <span className="flex-1 truncate">{col.name}</span>
                    </Link>
                  ))}

                  {/* Recent non-favorite collections */}
                  {recentCollections.length > 0 && (
                    <>
                      <p className="px-3 pt-2 pb-0.5 text-xs uppercase tracking-wider text-muted-foreground/60">
                        Recent
                      </p>
                      {recentCollections.map((col) => (
                        <Link
                          key={col.id}
                          href={`/collections/${col.id}`}
                          className="flex items-center gap-2 px-3 py-1.5 mx-1 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                        >
                          <div
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: col.dominantTypeColor }}
                          />
                          <span className="flex-1 truncate">{col.name}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {col.itemCount}
                          </span>
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User area */}
        <div
          className={cn(
            'shrink-0 border-t border-border p-3',
            collapsed ? 'flex justify-center' : 'flex items-center gap-2.5',
          )}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-semibold shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {mockUser.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {mockUser.email}
                </p>
              </div>
              <button
                className="flex items-center justify-center w-7 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
                aria-label="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
