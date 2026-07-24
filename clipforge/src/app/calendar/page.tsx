'use client'

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Play,
  CheckCircle2,
  XCircle,
  Filter,
  Plus,
  Video,
  Instagram,
  Youtube,
  Music2,
} from "lucide-react"
import { mockScheduledPosts, mockClipCandidates, mockSocialAccounts } from "@/lib/mockData"
import { getPlatformLabel, getPlatformColor } from "@/lib/publishing"
import { formatDate, cn } from "@/lib/utils"
import type { ScheduledPost } from "@/lib/types"

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date('2024-01-21'))
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [showScheduleModal, setShowScheduleModal] = useState(false)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  const posts = mockScheduledPosts
  const filteredPosts = filter === 'all' ? posts : posts.filter(p => p.platform === filter)

  function getPostsForDate(date: Date): ScheduledPost[] {
    return filteredPosts.filter(p => {
      const pDate = new Date(p.scheduledFor)
      return pDate.getDate() === date.getDate() && 
             pDate.getMonth() === date.getMonth() && 
             pDate.getFullYear() === date.getFullYear()
    })
  }

  function getPostsForDay(day: number): ScheduledPost[] {
    return filteredPosts.filter(p => {
      const pDate = new Date(p.scheduledFor)
      return pDate.getDate() === day && pDate.getMonth() === month && pDate.getFullYear() === year
    })
  }

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']

  const selectedPosts = selectedDate ? getPostsForDate(selectedDate) : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Content Calendar</h1>
          <p className="text-muted mt-1">Schedule and manage your publishing calendar</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-surface rounded-lg p-1 border border-border">
            {['all', 'tiktok', 'youtube', 'instagram'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-all",
                  filter === f ? "bg-primary text-white" : "text-muted hover:text-white"
                )}
              >
                {f === 'all' ? 'All' : getPlatformLabel(f)}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Schedule
          </button>
        </div>
      </div>

      {/* Calendar Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Scheduled", value: posts.filter(p => p.status === 'scheduled').length, color: "bg-primary" },
          { label: "Publishing", value: posts.filter(p => p.status === 'publishing').length, color: "bg-accent" },
          { label: "Published", value: posts.filter(p => p.status === 'published').length, color: "bg-success" },
          { label: "Failed", value: posts.filter(p => p.status === 'failed').length, color: "bg-danger" },
        ].map(stat => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 border border-border">
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 glass-panel rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={prevMonth} className="p-1.5 hover:bg-surface-hover rounded-lg transition-colors">
                <ChevronLeft className="w-5 h-5 text-gray-400" />
              </button>
              <h2 className="text-lg font-semibold text-white min-w-[180px] text-center">
                {monthNames[month]} {year}
              </h2>
              <button onClick={nextMonth} className="p-1.5 hover:bg-surface-hover rounded-lg transition-colors">
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1.5 text-xs font-medium bg-surface-hover text-gray-300 rounded-lg hover:text-white border border-border transition-colors"
            >
              Today
            </button>
          </div>

          <div className="p-4">
            {/* Days header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {daysOfWeek.map(day => (
                <div key={day} className="text-center text-xs font-medium text-muted py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Previous month days */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`prev-${i}`} className="aspect-square p-1.5 rounded-lg bg-surface-hover/50 text-muted/40 text-sm">
                  {daysInPrevMonth - firstDay + i + 1}
                </div>
              ))}

              {/* Current month days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                const dayPosts = getPostsForDay(day)
                const isToday = day === 21 && month === 0 && year === 2024
                const isSelected = selectedDate?.getDate() === day

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(new Date(year, month, day))}
                    className={cn(
                      "aspect-square p-1.5 rounded-lg text-sm text-left transition-all relative border",
                      isSelected 
                        ? "border-primary bg-primary/10 text-white" 
                        : isToday
                        ? "border-accent/30 bg-accent/5 text-white"
                        : "border-transparent hover:border-border bg-surface-hover text-gray-300"
                    )}
                  >
                    <span className={cn("font-medium", isToday && "text-accent")}>{day}</span>
                    {dayPosts.length > 0 && (
                      <div className="absolute bottom-1 left-1.5 right-1.5 flex gap-0.5">
                        {dayPosts.slice(0, 3).map((p, j) => (
                          <div 
                            key={j} 
                            className="h-1.5 flex-1 rounded-full"
                            style={{ backgroundColor: getPlatformColor(p.platform) }}
                          />
                        ))}
                        {dayPosts.length > 3 && (
                          <span className="text-[8px] text-muted leading-none">+{dayPosts.length - 3}</span>
                        )}
                      </div>
                    )}
                  </button>
                )
              })}

              {/* Next month days */}
              {Array.from({ length: (7 - ((firstDay + daysInMonth) % 7)) % 7 }).map((_, i) => (
                <div key={`next-${i}`} className="aspect-square p-1.5 rounded-lg bg-surface-hover/50 text-muted/40 text-sm">
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Day Detail Panel */}
        <div className="glass-panel rounded-xl border border-border overflow-hidden flex flex-col">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-white">
              {selectedDate ? formatDate(selectedDate.toISOString()) : 'Select a date'}
            </h3>
            <p className="text-xs text-muted mt-0.5">
              {selectedPosts.length} post{selectedPosts.length !== 1 ? 's' : ''} scheduled
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {selectedPosts.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <CalendarIcon className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">No posts scheduled</p>
                <p className="text-xs mt-1">Select a date with posts or schedule new content</p>
              </div>
            ) : (
              selectedPosts.map(post => (
                <div key={post.id} className="p-3 bg-surface-hover rounded-lg border border-border hover:border-primary/30 transition-all">
                  <div className="flex items-start gap-3">
                    <img src={post.thumbnail} alt="" className="w-16 h-9 rounded object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{post.clipTitle}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span 
                          className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                          style={{ 
                            backgroundColor: `${getPlatformColor(post.platform)}20`,
                            color: getPlatformColor(post.platform)
                          }}
                        >
                          {getPlatformLabel(post.platform)}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-muted">
                          <Clock className="w-3 h-3" />
                          {new Date(post.scheduledFor).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-1 truncate">{post.metadata.caption}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border">
                    <span className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded-full capitalize",
                      post.status === 'scheduled' ? "bg-primary/10 text-primary" :
                      post.status === 'publishing' ? "bg-accent/10 text-accent" :
                      post.status === 'published' ? "bg-success/10 text-success" :
                      "bg-danger/10 text-danger"
                    )}>
                      {post.status}
                    </span>
                    <button className="ml-auto text-[10px] text-muted hover:text-white transition-colors">Edit</button>
                    <button className="text-[10px] text-danger hover:text-danger/80 transition-colors">Cancel</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Schedule List */}
      <div className="glass-panel rounded-xl border border-border">
        <div className="p-5 border-b border-border">
          <h2 className="text-lg font-semibold text-white">Upcoming Schedule</h2>
        </div>
        <div className="divide-y divide-border">
          {posts
            .filter(p => p.status === 'scheduled' || p.status === 'publishing')
            .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())
            .map(post => (
            <div key={post.id} className="p-4 flex items-center gap-4 hover:bg-surface-hover transition-colors">
              <img src={post.thumbnail} alt="" className="w-20 h-12 rounded object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">{post.clipTitle}</p>
                <p className="text-xs text-muted mt-0.5">{post.metadata.caption}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span 
                  className="text-xs px-2 py-1 rounded-lg font-medium"
                  style={{ 
                    backgroundColor: `${getPlatformColor(post.platform)}15`,
                    color: getPlatformColor(post.platform)
                  }}
                >
                  {getPlatformLabel(post.platform)}
                </span>
                <div className="text-right">
                  <p className="text-sm text-white">{formatDate(post.scheduledFor)}</p>
                  <p className="text-xs text-muted">{new Date(post.scheduledFor).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full capitalize",
                  post.status === 'scheduled' ? "bg-primary/10 text-primary border border-primary/20" :
                  post.status === 'publishing' ? "bg-accent/10 text-accent border border-accent/20 animate-pulse" :
                  "bg-muted/10 text-muted"
                )}>
                  {post.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
