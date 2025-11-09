'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'
import Link from 'next/link'

interface ErrorFallbackProps {
  title?: string
  message?: string
  showRetry?: boolean
  onRetry?: () => void
  showGoHome?: boolean
  className?: string
}

export function ErrorFallback({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  showRetry = true,
  onRetry,
  showGoHome = false,
  className = ""
}: ErrorFallbackProps) {
  return (
    <Card className={`max-w-md mx-auto ${className}`}>
      <CardHeader className="text-center pb-4">
        <div className="mx-auto mb-4 w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-destructive" />
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-muted-foreground text-sm">
          {message}
        </p>
        
        <div className="space-y-2 pt-4">
          {showRetry && onRetry && (
            <Button 
              onClick={onRetry}
              className="w-full"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
          
          {showGoHome && (
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Specific error fallbacks for common scenarios
export function DataLoadError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorFallback
      title="Failed to load data"
      message="We couldn't load the requested information. Please check your connection and try again."
      onRetry={onRetry}
      showGoHome={true}
    />
  )
}

export function PermissionError() {
  return (
    <ErrorFallback
      title="Access Denied"
      message="You don't have permission to view this content."
      showRetry={false}
      showGoHome={true}
    />
  )
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorFallback
      title="Connection Error"
      message="Please check your internet connection and try again."
      onRetry={onRetry}
    />
  )
} 