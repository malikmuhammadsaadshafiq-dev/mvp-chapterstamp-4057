'use client'

import { useState, useEffect } from 'react'
import { Moon, Sun, User, Download, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsViewProps {
  userName: string
  setUserName: (name: string) => void
  darkMode: boolean
  setDarkMode: (dark: boolean) => void
  onExport: () => void
}

export function SettingsView({
  userName,
  setUserName,
  darkMode,
  setDarkMode,
  onExport,
}: SettingsViewProps) {
  const [localName, setLocalName] = useState(userName)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setLocalName(userName)
  }, [userName])

  const handleSave = () => {
    setUserName(localName)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-6">Profile Settings</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Display Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
              <input
                type="text"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                placeholder="e.g., Sarah Chen"
                className={cn(
                  'w-full h-9 pl-10 pr-4 rounded-lg bg-bg-base border border-border-default',
                  'text-sm text-text-primary placeholder:text-text-tertiary',
                  'input-focus transition-all'
                )}
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saved}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm',
              'bg-gradient-to-r from-pink-500 to-violet-500 text-white',
              'shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40',
              'hover:-translate-y-0.5 transition-all btn-press',
              saved && 'opacity-75 cursor-default'
            )}
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" />
                Saved
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>

      <div className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-6">Appearance</h3>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="w-5 h-5 text-text-secondary" />
            ) : (
              <Sun className="w-5 h-5 text-text-secondary" />
            )}
            <div>
              <p className="font-medium text-text-primary">Dark Mode</p>
              <p className="text-sm text-text-secondary">Toggle between light and dark themes</p>
            </div>
          </div>
          
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={cn(
              'relative w-14 h-7 rounded-full transition-colors',
              darkMode ? 'bg-accent' : 'bg-bg-hover'
            )}
          >
            <span
              className={cn(
                'absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform',
                darkMode ? 'translate-x-7' : 'translate-x-0'
              )}
            />
          </button>
        </div>
      </div>

      <div className="bg-bg-raised backdrop-blur-xl rounded-2xl border border-border-default p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-6">Data Management</h3>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-text-primary">Export Data</p>
            <p className="text-sm text-text-secondary">Download all your videos and chapters as JSON</p>
          </div>
          
          <button
            onClick={onExport}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm',
              'border border-border-default hover:bg-bg-hover transition-colors',
              'text-text-primary'
            )}
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>
    </div>
  )
}