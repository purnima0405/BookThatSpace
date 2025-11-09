'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User } from '@/lib/types/database';
import type { NavigationConfig } from '@/lib/navigation-utils-client';
import { getUserDisplayName } from '@/lib/client-user-utils';
import { signOutUser } from '@/lib/actions/auth';

export function AuthMenuDropdown({ 
  authMenuLinks, 
  user 
}: { 
  authMenuLinks: NavigationConfig['authMenuLinks'];
  user: User | null;
}) {
  if (!user) return null;

  const displayName = getUserDisplayName(user);

  const handleSignOut = async () => {
    await signOutUser();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex items-center gap-2 hover:ring-2 hover:ring-muted hover:scale-105 transition-all duration-200"
        >
          <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-xs font-medium border border-border hover:border-border/50 transition-colors">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:inline text-sm">{displayName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 shadow-lg border border-border/50">
        <div className="px-3 py-2 border-b border-border/50">
          <p className="text-sm font-medium truncate">{displayName}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          {user.roles && (
            <p className="text-xs text-muted-foreground capitalize mt-1">
              {user.roles.join(', ')}
            </p>
          )}
        </div>
        
        {authMenuLinks.length > 0 && (
          <>
            <DropdownMenuSeparator />
            {authMenuLinks.map((link) => (
              <DropdownMenuItem key={link.href} asChild>
                <Link href={link.href} className="cursor-pointer flex items-center hover:bg-accent/50 transition-colors">
                  {link.label}
                </Link>
              </DropdownMenuItem>
            ))}
          </>
        )}
        
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-red-600 focus:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors">
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 