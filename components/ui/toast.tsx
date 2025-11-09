import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface ToastProps {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive'
  onDismiss: (id: string) => void
}

export function Toast({ id, title, description, variant = 'default', onDismiss }: ToastProps) {
  return (
    <div
      className={cn(
        "group pointer-events-auto relative flex w-full items-center justify-between space-x-2 overflow-hidden rounded-md border p-4 pr-6 shadow-lg transition-all",
        variant === 'destructive'
          ? "border-destructive bg-destructive text-destructive-foreground"
          : "border bg-background text-foreground"
      )}
    >
      <div className="grid gap-1">
        <div className="text-sm font-semibold">
          {title}
        </div>
        {description && (
          <div className="text-sm opacity-90">
            {description}
          </div>
        )}
      </div>
      <button
        onClick={() => onDismiss(id)}
        className={cn(
          "absolute right-1 top-1 rounded-md p-1 transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-1 group-hover:opacity-100",
          variant === 'destructive'
            ? "text-red-300 hover:text-red-50 focus:ring-red-400 focus:ring-offset-red-600"
            : "text-foreground/50 hover:text-foreground focus:ring-foreground"
        )}
      >
        <X className="h-3 w-3" />
        <span className="sr-only">Close</span>
      </button>
    </div>
  )
} 