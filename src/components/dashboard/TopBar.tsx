'use client';

import { Search, Plus, Database, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface TopBarProps {
  onMobileMenuClick?: () => void;
}

export function TopBar({ onMobileMenuClick }: TopBarProps) {
  return (
    <header className="flex items-center justify-between h-14 px-4 border-b border-border bg-background shrink-0">
      <div className="flex items-center gap-2 w-48">
        <button
          onClick={onMobileMenuClick}
          className="md:hidden flex items-center justify-center w-8 h-8 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary text-primary-foreground">
          <Database className="w-4 h-4" />
        </div>
        <span className="font-semibold text-foreground tracking-tight">devstash</span>
      </div>

      <div className="relative flex-1 max-w-md mx-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search items..."
          className="pl-9 pr-16 bg-muted border-border text-foreground placeholder:text-muted-foreground"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground bg-background border border-border rounded px-1.5 py-0.5">
          ⌘K
        </kbd>
      </div>

      <div className="flex items-center gap-2 w-48 justify-end">
        <Button variant="outline" size="sm">
          New Collection
        </Button>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" />
          New Item
        </Button>
      </div>
    </header>
  );
}
