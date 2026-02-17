'use client'

import { useState } from 'react'
import { Play, Clock, Trash2, Download, ChevronDown, ChevronUp, Film } from 'lucide-react'
import { cn, formatDuration, formatTimestamp } from '@/lib/utils'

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

interface VideoCardProps {
  video: Video
  onDelete: (id: string) => void
  onExport: (video: Video) => void
  style?: React.CSSProperties
}

export function VideoCard({ video, onDelete, onExport, style }: VideoCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = () => {
    setIsDeleting(true)
    setTimeout(() => {
      onDelete(video.id)
    }, 200)
  }

  const exportYouTubeChapters = () => {
    const chaptersText = video.chapters
      .map((c) => `${formatTimestamp(c.timestamp)} ${c.title}`)
      .join('\n')
    navigator.clipboard.writeText(chaptersText)
    onExport(video)
  }

  return (
    <div
      style={style}
      className={cn(
        'bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default',
        'overflow-hidden card-hover transition-all duration-200',
        isDeleting && 'opacity-0 scale-95'
      )}
    >
      <div className="aspect-video relative bg-bg-base overflow-hidden">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-bg-raised">
            <Film className="w-12 h-12 text-text-tertiary" />
          </div>
        )}
        <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/60 text-xs font-medium text-white">
          {formatDuration(video.duration)}
        </div>
        {video.status === 'processing' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium text-white">Analyzing...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-text-primary text-balance line-clamp-2">
            {video.title}
          </h3>
          <button
            onClick={handleDelete}
            className="p-1.5 hover:bg-error/10 rounded-lg transition-colors shrink-0"
            aria-label="Delete video"
          >
            <Trash2 className="w-4 h-4 text-error" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Clock className="w-3.5 h-3.5" />
          <span>{new Date(video.createdAt).toLocaleDateString()}</span>
          <span className="text-text-tertiary">•</span>
          <span>{video.chapters.length} chapters</span>
        </div>

        {video.status === 'completed' && (
          <>
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-between text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              <span>View Chapters</span>
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {expanded && (
              <div className="space-y-2 animate-fade-in">
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                  {video.chapters.map((chapter, idx) => (
                    <div
                      key={chapter.id}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg bg-bg-base/50 text-sm"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <span className="font-mono text-xs text-accent tabular-nums">
                        {formatTimestamp(chapter.timestamp)}
                      </span>
                      <span className="text-text-primary truncate">{chapter.title}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={exportYouTubeChapters}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-bg-hover hover:bg-bg-active transition-colors text-sm font-medium text-text-primary"
                >
                  <Download className="w-4 h-4" />
                  Copy YouTube Format
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}