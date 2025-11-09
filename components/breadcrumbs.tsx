'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getBreadcrumbPath } from '@/lib/navigation-utils-client';
import { cn } from '@/lib/utils';

export interface BreadcrumbsProps {
  className?: string;
  maxItems?: number;
}

export function Breadcrumbs({ className, maxItems = 5 }: BreadcrumbsProps) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbPath(pathname);

  // Don't render if there are no breadcrumbs or only one item
  if (breadcrumbs.length <= 1) {
    return null;
  }

  // Truncate breadcrumbs if they exceed maxItems
  const displayBreadcrumbs = breadcrumbs.length > maxItems 
    ? [
        breadcrumbs[0],
        { label: '...', href: undefined },
        ...breadcrumbs.slice(-2)
      ]
    : breadcrumbs;

  return (
    <nav 
      aria-label="Breadcrumb"
      className={cn('flex items-center space-x-1 text-sm text-muted-foreground', className)}
    >
      {displayBreadcrumbs.map((crumb, index) => (
        <div key={`${crumb.href || 'ellipsis'}-${index}`} className="flex items-center">
          {index > 0 && (
            <ChevronRight className="h-4 w-4 mx-1 flex-shrink-0" />
          )}
          
          {crumb.label === '...' ? (
            <span className="px-1">...</span>
          ) : crumb.href ? (
            <Link 
              href={crumb.href}
              className="hover:text-foreground transition-colors truncate max-w-[150px]"
              title={crumb.label}
            >
              {crumb.label}
            </Link>
          ) : (
            <span 
              className="text-foreground font-medium truncate max-w-[150px]" 
              title={crumb.label}
            >
              {crumb.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}

/**
 * Container component that adds appropriate spacing for breadcrumbs
 */
export function BreadcrumbsContainer({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) {
  return (
    <div className={cn('container max-w-7xl mx-auto px-4 py-4', className)}>
      <Breadcrumbs className="mb-4" />
      {children}
    </div>
  );
} 