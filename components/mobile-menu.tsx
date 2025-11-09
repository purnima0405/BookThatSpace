'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { NavigationLink } from '@/lib/navigation-utils-client';

// Internal Mobile Menu Context
type MobileMenuContextType = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  open: () => void;
};

const MobileMenuContext = createContext<MobileMenuContextType | null>(null);

function useMobileMenu() {
  const context = useContext(MobileMenuContext);
  if (!context) {
    throw new Error('useMobileMenu must be used within MobileMenu component');
  }
  return context;
}

/**
 * Notification Badge Component
 */
function NotificationBadge({ 
  count, 
  color, 
  tooltip 
}: { 
  count?: number; 
  color?: 'red' | 'blue'; 
  tooltip?: string; 
}) {
  if (!count || count === 0) return null;

  const badgeClasses = cn(
    'absolute -top-1 -right-1 h-5 min-w-[20px] rounded-full text-xs font-medium flex items-center justify-center',
    'transition-all duration-300 hover:scale-110 shadow-sm',
    'animate-pulse ring-1 ring-white/20',
    color === 'red' 
      ? 'bg-red-500 text-white hover:bg-red-600' 
      : 'bg-blue-500 text-white hover:bg-blue-600'
  );

  return (
    <span className={badgeClasses} title={tooltip}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

/**
 * Mobile Menu Button Component
 */
function MobileMenuButton() {
  const { isOpen, toggle } = useMobileMenu();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="md:hidden p-2"
      onClick={toggle}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
    >
      {isOpen ? (
        <X className="h-5 w-5" />
      ) : (
        <Menu className="h-5 w-5" />
      )}
    </Button>
  );
}

/**
 * Helper to determine if a path is currently active
 */
function isActivePath(currentPath: string, linkPath: string): boolean {
  if (linkPath === '/' && currentPath === '/') return true;
  if (linkPath !== '/' && currentPath.startsWith(linkPath)) {
    const nextChar = currentPath[linkPath.length];
    return nextChar === undefined || nextChar === '/' || nextChar === '?';
  }
  return false;
}

/**
 * Mobile Menu Overlay Component
 */
function MobileMenuOverlay({ 
  mobileMenuItems,
  navigationConfig, 
  user, 
  currentPath 
}: { 
  mobileMenuItems: NavigationLink[];
  navigationConfig: { userRole: string };
  user: { name?: string | null; email: string | null; roles?: string[] } | null; 
  currentPath: string; 
}) {
  const { isOpen, close } = useMobileMenu();

  if (!isOpen) return null;

  return (
    <div className="md:hidden">
      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-200 ease-out",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        onClick={close}
      />
      
      {/* Menu Panel */}
      <div 
        className={cn(
          "fixed top-16 left-0 right-0 bg-background border-b border-border z-50 shadow-lg",
          "transform transition-transform duration-300 ease-out",
          isOpen ? "translate-y-0" : "-translate-y-full"
        )}
        style={{
          animationFillMode: 'forwards'
        }}
      >
        <div className="container mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-col space-y-2">
            {mobileMenuItems.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className={cn(
                  'flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                  'opacity-0 animate-in slide-in-from-top-2 fade-in-0',
                  isActivePath(currentPath, link.href)
                    ? 'bg-accent text-accent-foreground'
                    : 'text-foreground hover:bg-accent/50',
                  // Staggered animation
                  isOpen && 'animate-none opacity-100'
                )}
                style={{
                  animationDelay: `${index * 50}ms`,
                  animationDuration: '150ms',
                  animationFillMode: 'forwards'
                }}
              >
                <span>{link.label}</span>
                <NotificationBadge 
                  count={link.showBadge ? link.badgeCount : undefined} 
                  color={link.badgeColor} 
                  tooltip={link.tooltip} 
                />
              </Link>
            ))}
            
            {/* Guest auth actions in mobile */}
            {navigationConfig.userRole === 'guest' && (
              <>
                <div 
                  className={cn(
                    "border-t border-border my-2 opacity-0 transition-opacity duration-200",
                    isOpen && "opacity-100"
                  )}
                  style={{
                    animationDelay: `${(mobileMenuItems.length + 1) * 50}ms`
                  }}
                />
                <div 
                  className={cn(
                    "px-4 space-y-2 opacity-0 transition-all duration-200",
                    isOpen && "opacity-100"
                  )}
                  style={{
                    animationDelay: `${(mobileMenuItems.length + 2) * 50}ms`
                  }}
                >
                  <Button asChild variant="ghost" className="w-full justify-start min-h-[44px]">
                    <Link href="/auth/login" onClick={close}>Sign In</Link>
                  </Button>
                  <Button asChild className="w-full justify-start min-h-[44px]">
                    <Link href="/auth/sign-up" onClick={close}>Sign Up</Link>
                  </Button>
                </div>
              </>
            )}
            
            {/* Authenticated user actions in mobile */}
            {navigationConfig.userRole !== 'guest' && user && (
              <>
                <div 
                  className={cn(
                    "border-t border-border my-2 opacity-0 transition-opacity duration-200",
                    isOpen && "opacity-100"
                  )}
                  style={{
                    animationDelay: `${(mobileMenuItems.length + 1) * 50}ms`
                  }}
                />
                <div 
                  className={cn(
                    "px-4 py-2 opacity-0 transition-all duration-200",
                    isOpen && "opacity-100"
                  )}
                  style={{
                    animationDelay: `${(mobileMenuItems.length + 2) * 50}ms`
                  }}
                >
                  <p className="text-sm font-medium text-foreground">{user.name || user.email || 'User'}</p>
                  {user.email && <p className="text-xs text-muted-foreground">{user.email}</p>}
                  {user.roles && (
                    <p className="text-xs text-muted-foreground capitalize">
                      {user.roles.join(', ')}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Main Mobile Menu Component (Consolidated)
 */
export function MobileMenu({ 
  mobileMenuItems,
  navigationConfig, 
  user, 
  currentPath 
}: { 
  mobileMenuItems: NavigationLink[];
  navigationConfig: { userRole: string };
  user: { name?: string | null; email: string | null; roles?: string[] } | null; 
  currentPath: string; 
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(prev => !prev);
  const close = () => setIsOpen(false);
  const open = () => setIsOpen(true);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        close();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      const style = document.createElement('style');
      style.textContent = `
        .mobile-menu-no-animation * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      `;
      document.head.appendChild(style);
      document.documentElement.classList.add('mobile-menu-no-animation');
      
      return () => {
        document.head.removeChild(style);
        document.documentElement.classList.remove('mobile-menu-no-animation');
      };
    }
  }, []);

  return (
    <MobileMenuContext.Provider value={{ isOpen, toggle, close, open }}>
      <MobileMenuButton />
      <MobileMenuOverlay 
        mobileMenuItems={mobileMenuItems}
        navigationConfig={navigationConfig}
        user={user}
        currentPath={currentPath}
      />
    </MobileMenuContext.Provider>
  );
} 