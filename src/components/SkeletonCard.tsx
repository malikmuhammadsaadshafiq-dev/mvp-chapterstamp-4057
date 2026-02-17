'use client'

import { cn } from '@/lib/utils'

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default',
        'p-4 space-y-4',
        className
      )}
    >
      <div className="aspect-video rounded-lg skeleton-shimmer" />
      <div className="space-y-2">
        <div className="h-5 w-3/4 rounded skeleton-shimmer" />
        <div className="h-4 w-1/2 rounded skeleton-shimmer" />
      </div>
      <div className="flex gap-2">
        <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
        <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  )
}

export function SkeletonStats({ className }: { className?: string }) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-3 gap-4', className)}>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6 space-y-3"
        >
          <div className="h-4 w-24 rounded skeleton-shimmer" />
          <div className="h-8 w-16 rounded skeleton-shimmer" />
        </div>
      ))}
    </div>
  )
}