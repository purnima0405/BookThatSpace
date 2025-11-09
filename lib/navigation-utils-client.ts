/**
 * Client-safe navigation utilities
 * Contains pure functions that work in both server and client environments
 */

export interface NavigationLink {
  href: string;
  label: string;
  isPrimary?: boolean;
  isSecondary?: boolean;
  showBadge?: boolean;
  badgeCount?: number;
  badgeColor?: 'red' | 'blue';
  tooltip?: string;
}

export interface NavigationConfig {
  userRole: 'guest' | 'organiser' | 'owner' | 'hybrid';
  primaryLinks: NavigationLink[];
  secondaryLinks: NavigationLink[];
  authMenuLinks: NavigationLink[];
  mobilePrimaryAction?: NavigationLink;
}

/**
 * Generate breadcrumb navigation from pathname
 * Pure function - works in both server and client
 */
export function getBreadcrumbPath(pathname: string): Array<{ label: string; href?: string }> {
  // Remove leading slash and split into segments
  const segments = pathname.replace(/^\//, '').split('/').filter(Boolean);
  
  if (segments.length === 0) {
    return [{ label: 'Home', href: '/' }];
  }

  const breadcrumbs: Array<{ label: string; href?: string }> = [];
  
  // Build breadcrumbs based on route patterns
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    const isLast = i === segments.length - 1;
    
    // Build path up to current segment
    const href = '/' + segments.slice(0, i + 1).join('/');
    
    // Route-specific breadcrumb generation
    if (i === 0) {
      switch (segment) {
        case 'dashboard':
          breadcrumbs.push({ 
            label: 'Dashboard', 
            href: isLast ? undefined : href 
          });
          break;
          
        case 'venues':
          breadcrumbs.push({ 
            label: 'Venues', 
            href: isLast ? undefined : href 
          });
          break;
          
        case 'bookings':
          breadcrumbs.push({ 
            label: 'My Bookings', 
            href: isLast ? undefined : href 
          });
          break;
          
        case 'profile':
          breadcrumbs.push({ 
            label: 'Profile', 
            href: isLast ? undefined : href 
          });
          break;
          
        default:
          breadcrumbs.push({ 
            label: segment.charAt(0).toUpperCase() + segment.slice(1), 
            href: isLast ? undefined : href 
          });
      }
    } else {
      // Handle nested routes
      const parentSegment = segments[i - 1];
      
      if (parentSegment === 'dashboard') {
        switch (segment) {
          case 'venues':
            breadcrumbs.push({ 
              label: 'My Venues', 
              href: isLast ? undefined : href 
            });
            break;
          case 'bookings':
            breadcrumbs.push({ 
              label: 'Bookings', 
              href: isLast ? undefined : href 
            });
            break;
          default:
            breadcrumbs.push({ 
              label: segment.charAt(0).toUpperCase() + segment.slice(1), 
              href: isLast ? undefined : href 
            });
        }
      } else if (parentSegment === 'venues') {
        if (segment === 'create') {
          breadcrumbs.push({ 
            label: 'Create Venue', 
            href: isLast ? undefined : href 
          });
        } else if (segment === 'edit') {
          breadcrumbs.push({ 
            label: 'Edit', 
            href: isLast ? undefined : href 
          });
        } else if (segment === 'book') {
          breadcrumbs.push({ 
            label: 'Book', 
            href: isLast ? undefined : href 
          });
        } else if (segment === 'hours') {
          breadcrumbs.push({ 
            label: 'Hours', 
            href: isLast ? undefined : href 
          });
        } else {
          // Venue ID - show generic name
          breadcrumbs.push({ 
            label: 'Venue Details', 
            href: isLast ? undefined : href 
          });
        }
      } else if (parentSegment === 'bookings') {
        // Booking ID
        breadcrumbs.push({ 
          label: `Booking #${segment}`, 
          href: isLast ? undefined : href 
        });
      } else {
        // Generic handling for other nested routes
        breadcrumbs.push({ 
          label: segment.charAt(0).toUpperCase() + segment.slice(1), 
          href: isLast ? undefined : href 
        });
      }
    }
  }
  
  return breadcrumbs;
}

/**
 * Check if a path is currently active
 * Pure function - works in both server and client
 */
export function isActivePath(currentPath: string, linkPath: string): boolean {
  if (linkPath === '/' && currentPath === '/') return true;
  if (linkPath !== '/' && currentPath.startsWith(linkPath)) {
    const nextChar = currentPath[linkPath.length];
    return nextChar === undefined || nextChar === '/' || nextChar === '?';
  }
  return false;
}

/**
 * Get mobile menu items from navigation config
 * Pure function - works in both server and client
 */
export function getMobileMenuItems(config: NavigationConfig): NavigationLink[] {
  const items: NavigationLink[] = [];
  
  // Add primary links (except mobile primary action which is shown separately)
  config.primaryLinks.forEach(link => {
    if (config.mobilePrimaryAction?.href !== link.href) {
      items.push(link);
    }
  });
  
  // Add secondary links
  items.push(...config.secondaryLinks);
  
  // Add auth menu links for authenticated users
  if (config.userRole !== 'guest') {
    items.push(...config.authMenuLinks);
  }
  
  return items;
}

/**
 * Get all navigation links organized by type
 * Pure function - works in both server and client
 */
export function getNavigationLinks(config: NavigationConfig): {
  allLinks: NavigationLink[];
  primaryLinks: NavigationLink[];
  secondaryLinks: NavigationLink[];
  authMenuLinks: NavigationLink[];
} {
  return {
    allLinks: [...config.primaryLinks, ...config.secondaryLinks, ...config.authMenuLinks],
    primaryLinks: config.primaryLinks,
    secondaryLinks: config.secondaryLinks,
    authMenuLinks: config.authMenuLinks,
  };
} 