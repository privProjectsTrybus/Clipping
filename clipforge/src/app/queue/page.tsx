'use client'

import { useState } from "react"
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Edit3,
  Calendar,
  Send,
  Filter,
  Search,
  Clock,
  AlertCircle,
  Trash2,
  ChevronDown,
  Instagram,
  Youtube,
  Music2,
  Loader2,
  ArrowRight,
  X,
} from "lucide-react"
import { mockClipCandidates, mockSocialAccounts, mockScheduledPosts, mockVideos } from "@/lib/mockData"
import { getPlatformLabel, getPlatformColor, generatePlatformMetadata, simulatePublish } from "@/lib/publishing"
import { formatDuration, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { ClipCandidate, ScheduledPost } from "@/lib/types"

export default function QueuePage() {
  const [clips, setClips] = useState<ClipCandidate[]>(mockClipCandidates)
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>(mockScheduledPosts)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [selectedClips, setSelectedClips] = useState<Set<string>>(new Set())
  const [schedulingClip, setSchedulingClip] = useState<ClipCandidate | null>(null)
  const [publishingClip, setPublishingClip] = useState<ClipCandidate | null>(null)
  const [publishProgress, setPublishProgress] = useState(0)
  const [scheduleForm, setScheduleForm] = useState({
    platform: 'tiktok' as 'tiktok' | 'youtube' | 'instagram',
    accountId: '',
    date: '',
    time: '',
    caption: '',
    title: '',
    hashtags: '',
  })

  const handleApprove = (id: string) => {
    setClips(clips.map(c => c.id === id ? { ...c, status: 'approved' as const } : c))
  }

  const handleReject = (id: string) => {
    setClips(clips.map(c => c.id === id ? { ...c, status: 'rejected' as const } : c))
  }

  const handleBulkApprove = () => {
    setClips(clips.map(c => selectedClips.has(c.id) ? { ...c, status: 'approved' as const } : c))
    setSelectedClips(new Set())
  }

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedClips)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedClips(newSet)
  }

  const openSchedule = (clip: ClipCandidate) => {
    const meta = generatePlatformMetadata(clip, 'tiktok')
    setScheduleForm({
      platform: 'tiktok',
      accountId: mockSocialAccounts.find(a => a.platform === 'tiktok' && a.status === 'connected')?.id || '',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '14:00',
      caption: meta.caption || '',
      title: meta.title || '',
      hashtags: meta.hashtags.join(' '),
    })
    setSchedulingClip(clip)
  }

  const handleSchedule = () => {
    if (!schedulingClip) return
    const scheduledFor = `${scheduleForm.date}T${scheduleForm.time}:00Z`
    const newPost: ScheduledPost = {
      id: `sched_${Date.now()}`,
      clipId: schedulingClip.id,
      clipTitle: schedulingClip.title,
      platform: scheduleForm.platform,
      accountId: scheduleForm.accountId,
      scheduledFor,
      status: 'scheduled',
      metadata: {
        caption: scheduleForm.caption,
        title: scheduleForm.title,
        hashtags: scheduleForm.hashtags.split(/\s+/).filter(Boolean),
      },
      thumbnail: mockVideos.find(v => v.id === schedulingClip.videoId)?.thumbnail,
    }
    setScheduledPosts([...scheduledPosts, newPost])
    setClips(clips.map(c => c.id === schedulingClip.id ? { ...c, status: 'scheduled' as const, platform: scheduleForm.platform, scheduledFor } : c))
    setSchedulingClip(null)
  }

  const handlePublishNow = async (clip: ClipCandidate) => {
    setPublishingClip(clip)
    setPublishProgress(0)

    const result = await simulatePublish(
      {
        clipId: clip.id,
        platform: (clip.platform || 'tiktok') as any,
        accountId: mockSocialAccounts.find(a => a.platform === (clip.platform || 'tiktok'))?.id || '',
        metadata: {
          caption: clip.suggestedCaption,
          hashtags: clip.suggestedHashtags,
        },
        videoUrl: '#',
      },
      (p) => setPublishProgress(p)
    )

    if (result.success) {
      setClips(clips.map(c => c.id === clip.id ? { ...c, status: 'published' as const, publishedAt: new Date().toISOString(), publishUrl: result.url } : c))
    } else {
      setClips(clips.map(c => c.id === clip.id ? { ...c, status: 'failed' as const } : c))
    }
    setPublishingClip(null)
  }

  const allItems = [...clips, ...scheduledPosts.map(p => ({
    ...clips.find(c => c.id === p.clipId),
    id: p.id,
    status: p.status,
    platform: p.platform,
    scheduledFor: p.scheduledFor,
    _isScheduled: true,
  }))].filter(Boolean) as any[]

  const filtered = clips.filter((c) => {
    const matchesFilter = filter === "all" || c.status === filter
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const stats = {
    draft: clips.filter(c => c.status === 'draft').length,
    approved: clips.filter(c => c.status === 'approved').length,
    scheduled: clips.filter(c => c.status === 'scheduled').length,
    published: clips.filter(c => c.status === 'published').length,
    failed: clips.filter(c => c.status === 'failed').length,
  }

  const workflowSteps = [
    { status: 'draft', label: 'Draft', count: stats.draft, color: 'bg-accent' },
    { status: 'approved', label: 'Approved', count: stats.approved, color: 'bg-success' },
    { status: 'scheduled', label: 'Scheduled', count: stats.scheduled, color: 'bg-warning' },
    { status: 'published', label: 'Published', count: stats.published, color: 'bg-primary' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Approval Queue</h1>
          <p className="text-muted mt-1">Review, approve, schedule, and publish clips</p>
        </div>
        {selectedClips.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">{selectedClips.size} selected</span>
            <button onClick={handleBulkApprove} className="flex items-center gap-2 px-4 py-2.5 bg-success hover:bg-success/90 text-white rounded-lg font-medium transition-colors text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Bulk Approve
            </button>
            <button onClick={() => setSelectedClips(new Set())} className="px-4 py-2.5 bg-surface border border-border text-muted rounded-lg text-sm hover:text-white transition-colors">
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Workflow Pipeline */}
      <div className="glass-panel rounded-xl border border-border p-5">
        <div className="flex items-center justify-between">
          {workflowSteps.map((step, index) => (
            <div key={step.status} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center mb-2", step.color, "bg-opacity-20")}>
                  <span className={cn("text-lg font-bold", step.color.replace('bg-', 'text-'))}>{step.count}</span>
                </div>
                <span className="text-xs font-medium text-gray-300">{step.label}</span>
              </div>
              {index < workflowSteps.length - 1 && <div className="flex-1 h-0.5 bg-border mx-4" />}
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search queue..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          {["all", "draft", "approved", "scheduled", "published", "failed"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all", filter === f ? "bg-primary text-white" : "bg-surface text-muted hover:text-white border border-border")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Publishing Progress */}
      {publishingClip && (
        <div className="glass-panel rounded-lg border border-accent/30 p-4 bg-accent/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white font-medium">Publishing "{publishingClip.title}"...</span>
            <span className="text-sm text-accent">{Math.round(publishProgress)}%</span>
          </div>
          <div className="w-full bg-background rounded-full h-2">
            <div className="h-2 rounded-full bg-accent transition-all duration-300" style={{ width: `${publishProgress}%` }} />
          </div>
        </div>
      )}

      {/* Queue Table */}
      <div className="glass-panel rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 w-10"><input type="checkbox" className="rounded border-border bg-background" /></th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Clip</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Duration</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Platform</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Schedule</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((clip) => (
                <tr key={clip.id} className="hover:bg-surface-hover transition-colors">
                  <td className="px-5 py-4">
                    <input type="checkbox" checked={selectedClips.has(clip.id)} onChange={() => toggleSelection(clip.id)} className="rounded border-border bg-background" />
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-white">{clip.title}</p>
                      <p className="text-xs text-muted">{clip.videoTitle}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border capitalize",
                      clip.status === 'approved' ? "bg-success/10 text-success border-success/20" :
                      clip.status === 'rejected' ? "bg-danger/10 text-danger border-danger/20" :
                      clip.status === 'draft' ? "bg-accent/10 text-accent border-accent/20" :
                      clip.status === 'scheduled' ? "bg-warning/10 text-warning border-warning/20" :
                      clip.status === 'published' ? "bg-primary/10 text-primary border-primary/20" :
                      clip.status === 'failed' ? "bg-danger/10 text-danger border-danger/20" :
                      "bg-muted/10 text-muted border-muted/20"
                    )}>
                      {clip.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                      {clip.status === 'rejected' && <XCircle className="w-3 h-3" />}
                      {clip.status === 'scheduled' && <Calendar className="w-3 h-3" />}
                      {clip.status === 'published' && <Send className="w-3 h-3" />}
                      {clip.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                      {clip.status}
                    </span>
                  </td>
                  <td className="px-5 py-4"><span className="text-sm text-gray-300">{formatDuration(clip.duration)}</span></td>
                  <td className="px-5 py-4">
                    {clip.platform ? (
                      <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ backgroundColor: `${getPlatformColor(clip.platform)}15`, color: getPlatformColor(clip.platform) }}>
                        {getPlatformLabel(clip.platform)}
                      </span>
                    ) : <span className="text-xs text-muted">Not set</span>}
                  </td>
                  <td className="px-5 py-4">
                    {clip.scheduledFor ? (
                      <span className="text-sm text-muted">{formatDate(clip.scheduledFor)}</span>
                    ) : <span className="text-xs text-muted">—</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      {(clip.status === 'candidate' || clip.status === 'draft') && (
                        <>
                          <button onClick={() => handleApprove(clip.id)} className="p-1.5 text-success hover:bg-success/10 rounded transition-colors" title="Approve"><CheckCircle2 className="w-4 h-4" /></button>
                          <button onClick={() => handleReject(clip.id)} className="p-1.5 text-danger hover:bg-danger/10 rounded transition-colors" title="Reject"><XCircle className="w-4 h-4" /></button>
                        </>
                      )}
                      {clip.status === 'approved' && (
                        <>
                          <button onClick={() => openSchedule(clip)} className="p-1.5 text-warning hover:bg-warning/10 rounded transition-colors" title="Schedule"><Calendar className="w-4 h-4" /></button>
                          <button onClick={() => handlePublishNow(clip)} className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors" title="Publish Now"><Send className="w-4 h-4" /></button>
                        </>
                      )}
                      <button className="p-1.5 text-muted hover:text-white hover:bg-surface-hover rounded transition-colors" title="Edit"><Edit3 className="w-4 h-4" /></button>
                      <button className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted">
            <ClipboardCheck className="w-8 h-8 mx-auto mb-2" />
            <p>No clips in the queue.</p>
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      {schedulingClip && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Schedule Post</h2>
              <button onClick={() => setSchedulingClip(null)} className="p-2 text-muted hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-background rounded-lg border border-border">
                <p className="text-sm font-medium text-white">{schedulingClip.title}</p>
                <p className="text-xs text-muted mt-0.5">{formatDuration(schedulingClip.duration)}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">Platform</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['tiktok', 'youtube', 'instagram'] as const).map(p => (
                    <button key={p} onClick={() => {
                      setScheduleForm({ ...scheduleForm, platform: p, accountId: mockSocialAccounts.find(a => a.platform === p && a.status === 'connected')?.id || '' })
                    }} className={cn("p-3 rounded-lg border text-sm font-medium transition-all", scheduleForm.platform === p ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-gray-300 hover:border-primary/30")}>
                      {getPlatformLabel(p)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">Account</label>
                <select value={scheduleForm.accountId} onChange={e => setScheduleForm({ ...scheduleForm, accountId: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                  {mockSocialAccounts.filter(a => a.platform === scheduleForm.platform && a.status === 'connected').map(a => (
                    <option key={a.id} value={a.id}>{a.username} ({a.followerCount?.toLocaleString()} followers)</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1">Date</label>
                  <input type="date" value={scheduleForm.date} onChange={e => setScheduleForm({ ...scheduleForm, date: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1">Time</label>
                  <input type="time" value={scheduleForm.time} onChange={e => setScheduleForm({ ...scheduleForm, time: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1">
                  {scheduleForm.platform === 'youtube' ? 'Title' : 'Caption'}
                </label>
                <textarea 
                  value={scheduleForm.platform === 'youtube' ? scheduleForm.title : scheduleForm.caption}
                  onChange={e => scheduleForm.platform === 'youtube' ? setScheduleForm({ ...scheduleForm, title: e.target.value }) : setScheduleForm({ ...scheduleForm, caption: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50 resize-none"
                />
              </div>
              {scheduleForm.platform === 'youtube' && (
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1">Description</label>
                  <textarea 
                    value={scheduleForm.caption}
                    onChange={e => setScheduleForm({ ...scheduleForm, caption: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50 resize-none"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1">Hashtags</label>
                <input type="text" value={scheduleForm.hashtags} onChange={e => setScheduleForm({ ...scheduleForm, hashtags: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" placeholder="#hashtag1 #hashtag2" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button onClick={() => setSchedulingClip(null)} className="px-4 py-2 text-sm text-muted hover:text-white transition-colors">Cancel</button>
              <button onClick={handleSchedule} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Schedule Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
