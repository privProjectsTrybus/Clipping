'use client'

import { useState } from "react"
import {
  Plus, Search, Filter, MoreHorizontal, CheckCircle2, XCircle, Clock, Archive,
  ExternalLink, Tag, Bot, Power, RotateCcw, Radio, AlertTriangle,
} from "lucide-react"
import { mockSources } from "@/lib/mockData"
import { simulateSourceCheck } from "@/lib/automation"
import { formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { Source } from "@/lib/types"

const statusConfig = {
  approved: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10", border: "border-success/20" },
  pending: { icon: Clock, color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" },
  rejected: { icon: XCircle, color: "text-danger", bg: "bg-danger/10", border: "border-danger/20" },
  archived: { icon: Archive, color: "text-muted", bg: "bg-muted/10", border: "border-muted/20" },
}

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>(mockSources)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [checkingSource, setCheckingSource] = useState<string | null>(null)
  const [checkResults, setCheckResults] = useState<Record<string, { newVideos: number; message: string }>>({})

  const handleCheckSource = async (source: Source) => {
    setCheckingSource(source.id)
    const messages: string[] = []

    const result = await simulateSourceCheck(source, (msg) => {
      messages.push(msg)
    })

    setCheckResults({
      ...checkResults,
      [source.id]: {
        newVideos: result.newVideos,
        message: result.newVideos > 0 
          ? `Found ${result.newVideos} new video${result.newVideos !== 1 ? 's' : ''}! Auto-clipping will begin shortly.`
          : 'No new content found.',
      }
    })

    if (result.newVideos > 0) {
      setSources(sources.map(s => s.id === source.id ? { ...s, newContentFound: result.newVideos } : s))
    }

    setCheckingSource(null)
    setTimeout(() => {
      setCheckResults(prev => { const n = { ...prev }; delete n[source.id]; return n })
    }, 5000)
  }

  const toggleAutoClip = (id: string) => {
    setSources(sources.map(s => s.id === id ? { ...s, autoClip: !s.autoClip } : s))
  }

  const toggleActive = (id: string) => {
    setSources(sources.map(s => s.id === id ? { ...s, active: !s.active } : s))
  }

  const filtered = sources.filter(s => {
    const matchesFilter = filter === "all" || s.status === filter
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                         s.creator.toLowerCase().includes(search.toLowerCase()) ||
                         s.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    return matchesFilter && matchesSearch
  })

  const stats = {
    total: sources.length,
    approved: sources.filter(s => s.status === 'approved').length,
    pending: sources.filter(s => s.status === 'pending').length,
    active: sources.filter(s => s.active).length,
    monitored: sources.filter(s => s.active && s.status === 'approved' && s.autoClip).length,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Content Sources</h1>
          <p className="text-muted mt-1">Manage approved content sources for clipping</p>
        </div>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors">
          <Plus className="w-4 h-4" />Add Source
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Sources", value: stats.total, color: "bg-primary" },
          { label: "Approved", value: stats.approved, color: "bg-success" },
          { label: "Pending Review", value: stats.pending, color: "bg-warning" },
          { label: "Active Monitoring", value: stats.active, color: "bg-accent" },
          { label: "Auto-Clip Enabled", value: stats.monitored, color: "bg-purple-500" },
        ].map(stat => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 border border-border">
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search sources..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          {["all", "approved", "pending", "rejected", "archived"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all", filter === f ? "bg-primary text-white" : "bg-surface text-muted hover:text-white border border-border")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Source</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Category</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Auto-Clip</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Monitoring</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Last Checked</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(source => {
                const status = statusConfig[source.status]
                const StatusIcon = status.icon
                const checkResult = checkResults[source.id]
                return (
                  <tr key={source.id} className="hover:bg-surface-hover transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-white">{source.name}</p>
                        <p className="text-xs text-muted">{source.creator}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border", status.bg, status.color, status.border)}>
                        <StatusIcon className="w-3 h-3" />{source.status}
                      </span>
                    </td>
                    <td className="px-5 py-4"><span className="text-sm text-gray-300">{source.category}</span></td>
                    <td className="px-5 py-4">
                      <button onClick={() => toggleAutoClip(source.id)} className="flex items-center gap-2">
                        <Bot className={cn("w-4 h-4", source.autoClip ? "text-accent" : "text-muted")} />
                        <span className={cn("text-sm", source.autoClip ? "text-accent" : "text-muted")}>{source.autoClip ? "Enabled" : "Disabled"}</span>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => toggleActive(source.id)} className="flex items-center gap-2">
                        <Power className={cn("w-4 h-4", source.active ? "text-success" : "text-muted")} />
                        <span className={cn("text-sm", source.active ? "text-success" : "text-muted")}>{source.active ? "Active" : "Inactive"}</span>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-muted">{source.lastChecked ? formatDate(source.lastChecked) : "Never"}</span>
                      {source.newContentFound ? (
                        <span className="ml-2 text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">+{source.newContentFound} new</span>
                      ) : null}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {source.status === 'approved' && source.active && (
                          <button 
                            onClick={() => handleCheckSource(source)}
                            disabled={checkingSource === source.id}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors border border-accent/20 disabled:opacity-50"
                          >
                            <RotateCcw className={cn("w-3 h-3", checkingSource === source.id && "animate-spin")} />
                            Check Now
                          </button>
                        )}
                        <button className="p-1.5 text-muted hover:text-white transition-colors"><ExternalLink className="w-4 h-4" /></button>
                        <button className="p-1.5 text-muted hover:text-white transition-colors"><MoreHorizontal className="w-4 h-4" /></button>
                      </div>
                      {checkResult && (
                        <div className={cn("mt-2 text-xs px-2 py-1 rounded-lg",
                          checkResult.newVideos > 0 ? "bg-accent/10 text-accent border border-accent/20" : "bg-muted/10 text-muted border border-border"
                        )}>
                          {checkResult.message}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted">
            <Search className="w-8 h-8 mx-auto mb-2" />
            <p>No sources found matching your criteria.</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">Add New Source</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Source Name</label>
                <input type="text" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" placeholder="e.g., My Podcast" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">URL</label>
                <input type="url" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Creator</label>
                  <input type="text" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                  <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                    <option>Technology</option><option>Gaming</option><option>Business</option><option>Comedy</option><option>Education</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="autoClip" className="rounded border-border bg-background" />
                <label htmlFor="autoClip" className="text-sm text-gray-300">Enable automatic clipping</label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-muted hover:text-white transition-colors">Cancel</button>
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors">Add Source</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
