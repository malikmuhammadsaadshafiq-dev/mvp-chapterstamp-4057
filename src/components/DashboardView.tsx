'use client'

import { Film, Clock, Layers, TrendingUp } from 'lucide-react'
import { cn, formatDuration } from '@/lib/utils'
import { SkeletonStats } from './SkeletonCard'

interface Chapter {
  id: string
  timestamp: number
  title: string
}

interface Video {
  id: string
  title: string
  duration: number
  thumbnail: string
  createdAt: string
  status: 'processing' | 'completed' | 'error'
  chapters: Chapter[]
}

interface DashboardViewProps {
  videos: Video[]
  loading?: boolean
}

export function DashboardView({ videos, loading }: DashboardViewProps) {
  const totalVideos = videos.length
  const totalChapters = videos.reduce((acc, v) => acc + v.chapters.length, 0)
  const totalDuration = videos.reduce((acc, v) => acc + v.duration, 0)
  const completedVideos = videos.filter((v) => v.status === 'completed').length
  const processingVideos = videos.filter((v) => v.status === 'processing').length

  const stats = [
    {
      label: 'Total Videos',
      value: totalVideos,
      icon: Film,
      color: 'from-pink-500 to-rose-500',
    },
    {
      label: 'Chapters Generated',
      value: totalChapters,
      icon: Layers,
      color: 'from-violet-500 to-purple-500',
    },
    {
      label: 'Time Saved',
      value: `${Math.round(totalVideos * 4.5)}m`,
      icon: Clock,
      color: 'from-cyan-500 to-blue-500',
    },
  ]

  const recentActivity = videos
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <SkeletonStats />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6 card-hover"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-text-primary tabular-nums">
                  {stat.value}
                </p>
              </div>
              <div
                className={cn(
                  'p-3 rounded-xl bg-gradient-to-r shadow-lg',
                  stat.color,
                  'shadow-pink-500/20'
                )}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Processing Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Completed</span>
              <span className="text-success font-medium">{completedVideos}</span>
            </div>
            <div className="w-full h-2 bg-bg-base rounded-full overflow-hidden">
              <div
                className="h-full bg-success rounded-full transition-all duration-500"
                style={{ width: `${totalVideos ? (completedVideos / totalVideos) * 100 : 0}%` }}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Processing</span>
              <span className="text-accent font-medium">{processingVideos}</span>
            </div>
            <div className="w-full h-2 bg-bg-base rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-500"
                style={{ width: `${totalVideos ? (processingVideos / totalVideos) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Activity</h3>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No activity yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((video, idx) => (
                <div
                  key={video.id}
                  className="flex items-center justify-between py-2 border-b border-border-default last:border-0"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent" />
                    <span className="text-sm text-text-primary truncate max-w-[200px]">
                      {video.title}
                    </span>
                  </div>
                  <span className="text-xs text-text-tertiary">
                    {new Date(video.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}