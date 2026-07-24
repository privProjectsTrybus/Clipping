'use client'

import { useState } from "react"
import Link from "next/link"
import {
  Scissors,
  Search,
  Filter,
  Star,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  Eye,
  Zap,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Instagram,
  Youtube,
  Music2,
  Calendar,
  Send,
  Edit3,
} from "lucide-react"
import { mockClipCandidates, mockSocialAccounts } from "@/lib/mockData"
import { getPlatformLabel, getPlatformColor, generatePlatformMetadata } from "@/lib/publishing"
import { formatDuration } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { ClipCandidate } from "@/lib/types"

type SortField = 'score' | 'duration' | 'dateCreated'
type SortDir = 'asc' | 'desc'

export default function ClipsPage() {
  const [clips, setClips] = useState<ClipCandidate[]>(mockClipCandidates)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [sortField, setSortField] = useState<SortField>('score')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [expandedClip, setExpandedClip] = useState<string | null>(null)
  const [editingMetadata, setEditingMetadata] = useState<string | null>(null)
  const [metaForm, setMetaForm] = useState({ caption: '', title: '', hashtags: '' })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  const handleApprove = (id: string) => {
    setClips(clips.map(c => c.id === id ? { ...c, status: 'approved' as const } : c))
  }

  const handleReject = (id: string) => {
    setClips(clips.map(c => c.id === id ? { ...c, status: 'rejected' as const } : c))
  }

  const openMetaEdit = (clip: ClipCandidate) => {
    setMetaForm({
      caption: clip.suggestedCaption,
      title: clip.suggestedTitle,
      hashtags: clip.suggestedHashtags.join(' '),
    })
    setEditingMetadata(clip.id)
  }

  const saveMetadata = (id: string) => {
    setClips(clips.map(c => c.id === id ? {
      ...c,
      suggestedCaption: metaForm.caption,
      suggestedTitle: metaForm.title,
      suggestedHashtags: metaForm.hashtags.split(/\s+/).filter(Boolean),
    } : c))
    setEditingMetadata(null)
  }

  const filtered = clips
    .filter((c) => {
      const matchesFilter = filter === "all" || c.status === filter
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
                           c.topic.toLowerCase().includes(search.toLowerCase()) ||
                           c.videoTitle.toLowerCase().includes(search.toLowerCase())
      return matchesFilter && matchesSearch
    })
    .sort((a, b) => {
      const multiplier = sortDir === 'asc' ? 1 : -1
      if (sortField === 'score') return (a.score - b.score) * multiplier
      if (sortField === 'duration') return (a.duration - b.duration) * multiplier
      return (new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()) * multiplier
    })

  const stats = {
    total: clips.length,
    candidates: clips.filter(c => c.status === 'candidate').length,
    drafts: clips.filter(c => c.status === 'draft').length,
    approved: clips.filter(c => c.status === 'approved').length,
    avgScore: Math.round(clips.reduce((acc, c) => acc + c.score, 0) / clips.length),
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-success"
    if (score >= 75) return "text-accent"
    if (score >= 60) return "text-warning"
    return "text-muted"
  }

  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-success/10 border-success/20"
    if (score >= 75) return "bg-accent/10 border-accent/20"
    if (score >= 60) return "bg-warning/10 border-warning/20"
    return "bg-muted/10 border-muted/20"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Clip Candidates</h1>
          <p className="text-muted mt-1">Review and approve AI-generated clip candidates</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border hover:border-primary/50 text-white rounded-lg font-medium transition-colors text-sm">
            <Zap className="w-4 h-4 text-accent" />
            Auto-Process All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Candidates", value: stats.total, color: "bg-primary" },
          { label: "New", value: stats.candidates, color: "bg-accent" },
          { label: "Drafts", value: stats.drafts, color: "bg-warning" },
          { label: "Approved", value: stats.approved, color: "bg-success" },
          { label: "Avg Score", value: stats.avgScore, color: "bg-purple-500" },
        ].map(stat => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 border border-border">
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search clips..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted" />
          {["all", "candidate", "draft", "approved", "rejected"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all", filter === f ? "bg-primary text-white" : "bg-surface text-muted hover:text-white border border-border")}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-muted">Sort by:</span>
          {([{ field: 'score' as SortField, label: 'Score' }, { field: 'duration' as SortField, label: 'Duration' }, { field: 'dateCreated' as SortField, label: 'Date' }]).map(({ field, label }) => (
            <button key={field} onClick={() => handleSort(field)}
              className={cn("flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all", sortField === field ? "bg-primary/20 text-primary border border-primary/20" : "bg-surface text-muted hover:text-white border border-border")}>
              {label}
              {sortField === field && (sortDir === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((clip) => {
          const isExpanded = expandedClip === clip.id
          const isEditingMeta = editingMetadata === clip.id
          return (
            <div key={clip.id} className={cn("glass-panel rounded-xl border transition-all overflow-hidden", isExpanded ? "border-primary/30" : "border-border hover:border-primary/20")}>
              <div className="p-4 flex items-start gap-4">
                <div className={cn("w-14 h-14 rounded-xl flex flex-col items-center justify-center border shrink-0", getScoreBg(clip.score))}>
                  <span className={cn("text-lg font-bold", getScoreColor(clip.score))}>{clip.score}</span>
                  <span className="text-[10px] text-muted uppercase">Score</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">{clip.title}</h3>
                      <p className="text-xs text-muted mt-0.5">From: {clip.videoTitle}</p>
                    </div>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium border capitalize",
                      clip.status === 'approved' ? "bg-success/10 text-success border-success/20" :
                      clip.status === 'rejected' ? "bg-danger/10 text-danger border-danger/20" :
                      clip.status === 'draft' ? "bg-accent/10 text-accent border-accent/20" :
                      "bg-primary/10 text-primary border-primary/20"
                    )}>{clip.status}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1 text-xs text-muted"><Clock className="w-3 h-3" />{formatDuration(clip.duration)}</span>
                    <span className="flex items-center gap-1 text-xs text-muted"><Tag className="w-3 h-3" />{clip.topic}</span>
                    <span className="flex items-center gap-1 text-xs text-accent"><TrendingUp className="w-3 h-3" />{clip.hook}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <button onClick={() => setExpandedClip(isExpanded ? null : clip.id)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface-hover text-gray-300 rounded-lg hover:text-white transition-colors border border-border">
                      <Eye className="w-3 h-3" />{isExpanded ? "Hide Details" : "View Details"}
                    </button>
                    {clip.status === 'candidate' && (
                      <>
                        <button onClick={() => handleApprove(clip.id)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-success/10 text-success rounded-lg hover:bg-success/20 transition-colors border border-success/20"><CheckCircle2 className="w-3 h-3" />Approve</button>
                        <button onClick={() => handleReject(clip.id)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-danger/10 text-danger rounded-lg hover:bg-danger/20 transition-colors border border-danger/20"><XCircle className="w-3 h-3" />Reject</button>
                      </>
                    )}
                    <Link href={`/editor?clip=${clip.id}`} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors border border-primary/20"><Scissors className="w-3 h-3" />Edit</Link>
                    <button onClick={() => openMetaEdit(clip)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors border border-accent/20"><Edit3 className="w-3 h-3" />Metadata</button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-border mt-2 pt-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Transcript</h4>
                      <div className="bg-surface-hover rounded-lg p-3 border border-border">
                        <p className="text-sm text-gray-300 leading-relaxed">{clip.transcript}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-1">AI Reasoning</h4>
                        <p className="text-sm text-gray-300">{clip.reason}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-1">Suggested Caption</h4>
                        <p className="text-sm text-accent">{clip.suggestedCaption}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-1">Hashtags</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {clip.suggestedHashtags.map(tag => (
                            <span key={tag} className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs border border-primary/20">{tag}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-1">Title</h4>
                        <p className="text-sm text-white font-medium">{clip.suggestedTitle}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isEditingMeta && (
                <div className="px-4 pb-4 border-t border-border mt-2 pt-4">
                  <h4 className="text-xs font-medium text-muted uppercase tracking-wider mb-3">Edit Metadata</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-muted mb-1">Caption</label>
                      <textarea value={metaForm.caption} onChange={e => setMetaForm({ ...metaForm, caption: e.target.value })} rows={2} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50 resize-none" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted mb-1">Title</label>
                      <input value={metaForm.title} onChange={e => setMetaForm({ ...metaForm, title: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted mb-1">Hashtags</label>
                      <input value={metaForm.hashtags} onChange={e => setMetaForm({ ...metaForm, hashtags: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" placeholder="#tag1 #tag2" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => saveMetadata(clip.id)} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors">Save</button>
                      <button onClick={() => setEditingMetadata(null)} className="px-4 py-2 text-sm text-muted hover:text-white transition-colors">Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted">
          <Scissors className="w-12 h-12 mx-auto mb-3" />
          <p className="text-lg font-medium">No clips found</p>
          <p className="text-sm mt-1">Upload and analyze videos to generate clip candidates</p>
        </div>
      )}
    </div>
  )
}
