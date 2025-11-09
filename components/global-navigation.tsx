import Link from 'next/link';
import { headers } from 'next/headers';
import { Button } from '@/components/ui/button';
import { getInitialAuthData } from '@/lib/get-initial-auth-data';
import { MobileMenu } from './mobile-menu';
import { AuthMenuDropdown } from './auth-menu-client';
import { isActivePath, getMobileMenuItems } from '@/lib/navigation-utils-client';
import { cn } from '@/lib/utils';
import { Menu } from 'lucide-react';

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
 * Navigation Link Component (Server-side)
 */
function NavigationLink({
  href,
  label,
  isPrimary = false,
  isSecondary = false,
  showBadge = false,
  badgeCount,
  badgeColor,
  tooltip,
  className,
  currentPath,
}: {
  href: string;
  label: string;
  isPrimary?: boolean;
  isSecondary?: boolean;
  showBadge?: boolean;
  badgeCount?: number;
  badgeColor?: 'red' | 'blue';
  tooltip?: string;
  className?: string;
  currentPath: string;
}) {
  const isActive = isActivePath(currentPath, href);

  const linkClasses = cn(
    'relative px-3 py-2 rounded-md text-sm transition-all duration-200 flex items-center gap-2',
    'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
    isPrimary && [
      'font-semibold text-foreground',
      isActive 
        ? 'bg-accent text-accent-foreground' 
        : 'hover:bg-accent/50 hover:scale-[1.02]'
    ],
    isSecondary && [
      'font-medium text-muted-foreground',
      isActive 
        ? 'bg-muted text-foreground' 
        : 'hover:text-foreground hover:bg-muted/50'
    ],
    !isPrimary && !isSecondary && [
      'font-medium text-foreground',
      isActive 
        ? 'bg-accent text-accent-foreground' 
        : 'hover:bg-accent/50'
    ],
    className
  );

  return (
    <Link href={href} className={linkClasses}>
      <span>{label}</span>
      <NotificationBadge 
        count={showBadge ? badgeCount : undefined} 
        color={badgeColor} 
        tooltip={tooltip} 
      />
    </Link>
  );
}

/**
 * Guest Authentication Actions
 */
function GuestAuthActions() {
  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost" size="sm">
        <Link href="/auth/login">Sign In</Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/auth/sign-up">Sign Up</Link>
      </Button>
    </div>
  );
}

/**
 * Main Navigation Component (Server Component)
 */
export async function GlobalNavigation() {
  // Get current path from headers
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '/';
  
  // Don't show navigation on auth pages
  if (pathname.startsWith('/auth/')) {
    return null;
  }
  
  // Fetch auth data server-side
  const authData = await getInitialAuthData();
  const { navigationConfig } = authData;

  if (!navigationConfig) {
    return (
      <nav className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link 
              href="/" 
              className="text-xl font-bold text-foreground hover:text-foreground/80 transition-colors"
            >
              BookThatSpace
            </Link>
          </div>
          <div className="hidden md:flex">
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth/sign-up">Sign Up</Link>
              </Button>
            </div>
          </div>
          <div className="md:hidden">
            <Button variant="ghost" size="sm">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo and Primary Navigation */}
        <div className="flex items-center gap-6">
          <Link 
            href="/" 
            className="text-xl font-bold text-foreground hover:text-foreground/80 transition-colors"
          >
            BookThatSpace
          </Link>

          {/* Desktop Primary Links */}
          <div className="hidden md:flex items-center gap-1">
            {navigationConfig.primaryLinks.map((link) => (
              <NavigationLink
                key={link.href}
                {...link}
                currentPath={pathname}
              />
            ))}
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-4">
          {/* Desktop Secondary Links */}
          <div className="hidden md:flex items-center gap-1">
            {navigationConfig.secondaryLinks.map((link) => (
              <NavigationLink
                key={link.href}
                {...link}
                currentPath={pathname}
              />
            ))}
          </div>

          {/* Mobile Primary Action (for owners/hybrids) */}
          {navigationConfig.mobilePrimaryAction && (
            <div className="md:hidden">
              <NavigationLink
                {...navigationConfig.mobilePrimaryAction}
                currentPath={pathname}
              />
            </div>
          )}

          {/* Auth Menu (Desktop) - Only for authenticated users */}
          {navigationConfig.userRole !== 'guest' && (
            <div className="hidden md:flex">
              <AuthMenuDropdown 
                authMenuLinks={navigationConfig.authMenuLinks}
                user={authData.user}
              />
            </div>
          )}

          {/* Consolidated Mobile Menu */}
          <MobileMenu 
            mobileMenuItems={getMobileMenuItems(navigationConfig)}
            navigationConfig={navigationConfig}
            user={authData.user}
            currentPath={pathname}
          />
        </div>
      </div>
    </nav>
  );
} 