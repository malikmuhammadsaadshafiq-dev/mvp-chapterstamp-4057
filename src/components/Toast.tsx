'use client'

import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info'
  onClose: () => void
  className?: string
}

export function Toast({ message, type = 'info', onClose, className }: ToastProps) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success" />,
    error: <AlertCircle className="w-5 h-5 text-error" />,
    info: <Info className="w-5 h-5 text-accent" />,
  }

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl',
        'bg-bg-raised backdrop-blur-xl border border-border-default',
        'shadow-lg animate-slide-in-right',
        className
      )}
    >
      {icons[type]}
      <span className="text-sm font-medium text-text-primary">{message}</span>
      <button
        onClick={onClose}
        className="p-1 hover:bg-bg-hover rounded-lg transition-colors"
        aria-label="Close toast"
      >
        <X className="w-4 h-4 text-text-secondary" />
      </button>
    </div>
  )
}