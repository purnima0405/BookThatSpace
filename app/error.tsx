'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, RotateCcw, Home, Bug } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('App Error:', error)
    
    // In a production app, you would send this to an error reporting service
    // like Sentry, LogRocket, etc.
    if (process.env.NODE_ENV === 'production') {
      // Example: errorReportingService.captureException(error)
    }
  }, [error])

  // Determine error type for better user messaging
  const getErrorInfo = () => {
    const message = error.message.toLowerCase()
    
    if (message.includes('network') || message.includes('fetch')) {
      return {
        title: 'Connection Error',
        description: 'Unable to connect to our servers. Please check your internet connection and try again.',
        showRetry: true
      }
    }
    
    if (message.includes('unauthorized') || message.includes('permission')) {
      return {
        title: 'Access Denied',
        description: 'You don\'t have permission to access this resource. Please log in and try again.',
        showRetry: false
      }
    }
    
    if (message.includes('not found')) {
      return {
        title: 'Page Not Found',
        description: 'The page you\'re looking for doesn\'t exist or has been moved.',
        showRetry: false
      }
    }
    
    return {
      title: 'Something went wrong',
      description: 'An unexpected error occurred. Our team has been notified and is working on a fix.',
      showRetry: true
    }
  }

  const errorInfo = getErrorInfo()

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background to-muted/20">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-4 w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl">{errorInfo.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground text-center">
            {errorInfo.description}
          </p>
          
          <div className="space-y-3">
            {errorInfo.showRetry && (
              <Button 
                onClick={reset}
                className="w-full"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            )}
            
            <Button 
              asChild
              variant="outline"
              className="w-full"
            >
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Link>
            </Button>
          </div>
          
          {/* Error Details for Development */}
          {process.env.NODE_ENV === 'development' && (
            <details className="mt-6">
              <summary className="cursor-pointer text-sm font-medium flex items-center gap-2 hover:text-foreground text-muted-foreground">
                <Bug className="w-4 h-4" />
                Error Details (Development Only)
              </summary>
              <div className="mt-3 p-3 bg-muted rounded text-xs overflow-auto">
                <div className="space-y-2">
                  <div>
                    <strong>Error:</strong> {error.message}
                  </div>
                  {error.digest && (
                    <div>
                      <strong>Digest:</strong> {error.digest}
                    </div>
                  )}
                  {error.stack && (
                    <div>
                      <strong>Stack:</strong>
                      <pre className="mt-1 text-xs whitespace-pre-wrap">
                        {error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </details>
          )}
          
          <div className="pt-4 border-t text-center">
            <p className="text-xs text-muted-foreground">
              If this problem persists, please contact{' '}
              <a 
                href="mailto:support@bookthatspace.com" 
                className="text-primary hover:underline"
              >
                support@bookthatspace.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 