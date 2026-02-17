'use client'

import { useState, useRef, useCallback } from 'react'
import { Upload, Film, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VideoUploaderProps {
  onUpload: (file: File) => void
  isProcessing?: boolean
}

export function VideoUploader({ onUpload, isProcessing }: VideoUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): boolean => {
    if (!file.type.startsWith('video/')) {
      setError('Please upload a valid video file (MP4, MOV, AVI, etc.)')
      return false
    }
    if (file.size > 2 * 1024 * 1024 * 1024) {
      setError('File size must be less than 2GB')
      return false
    }
    setError(null)
    return true
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (validateFile(file)) {
        onUpload(file)
      }
    }
  }, [onUpload])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (validateFile(file)) {
        onUpload(file)
      }
    }
  }

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center',
          'w-full h-64 rounded-2xl border-2 border-dashed',
          'transition-all duration-200 cursor-pointer',
          'bg-bg-raised backdrop-blur-xl',
          dragActive
            ? 'border-accent bg-accent/10'
            : 'border-border-default hover:border-border-strong hover:bg-bg-hover',
          isProcessing && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          onChange={handleChange}
          disabled={isProcessing}
          className="hidden"
          id="video-input"
        />
        
        <div className="flex flex-col items-center gap-4 p-8 text-center">
          <div
            className={cn(
              'p-4 rounded-full bg-gradient-to-r from-pink-500 to-violet-500',
              'shadow-lg shadow-pink-500/25'
            )}
          >
            {isProcessing ? (
              <Film className="w-8 h-8 text-white animate-pulse" />
            ) : (
              <Upload className="w-8 h-8 text-white" />
            )}
          </div>
          
          <div className="space-y-1">
            <p className="text-lg font-semibold text-text-primary">
              {isProcessing ? 'Analyzing video...' : 'Drop your video here'}
            </p>
            <p className="text-sm text-text-secondary">
              {isProcessing
                ? 'Extracting frames and generating chapters'
                : 'Or click to browse (MP4, MOV, AVI up to 2GB)'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 text-sm text-error">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}