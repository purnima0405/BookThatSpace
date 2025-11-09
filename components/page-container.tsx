import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: React.ReactNode
  variant?: 'default' | 'narrow' | 'wide'
  className?: string
}

export function PageContainer({ 
  children, 
  variant = 'default', 
  className 
}: PageContainerProps) {
  const containerClasses = cn(
    'container mx-auto px-4 py-6',
    {
      'max-w-6xl': variant === 'default',
      'max-w-4xl': variant === 'narrow', 
      'max-w-7xl': variant === 'wide'
    },
    className
  )

  return (
    <div className={containerClasses}>
      {children}
    </div>
  )
} 