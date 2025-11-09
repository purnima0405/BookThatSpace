import Link from "next/link";
import { ThemeSwitcher } from "./theme-switcher";

export function Footer() {
  return (
    <footer className="w-full border-t bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">BookThatSpace</h3>
            <p className="text-sm text-muted-foreground">
              Connecting space owners with event organizers. Find and book perfect venues for your events, meetings, and special occasions.
            </p>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-medium">For Organizers</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/venues" className="text-muted-foreground hover:text-foreground transition-colors">
                  Browse Venues
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="text-muted-foreground hover:text-foreground transition-colors">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-medium">For Owners</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/venues/create" className="text-muted-foreground hover:text-foreground transition-colors">
                  List Your Space
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-medium">Account</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/auth/login" className="text-muted-foreground hover:text-foreground transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/auth/sign-up" className="text-muted-foreground hover:text-foreground transition-colors">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © 2024 BookThatSpace. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    </footer>
  );
} 