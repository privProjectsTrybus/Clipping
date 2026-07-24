'use client'

import { useState } from "react"
import Link from "next/link"
import {
  Video, Scissors, Clock, CheckCircle2, Eye, Heart, MessageCircle, Share2,
  TrendingUp, AlertCircle, ArrowUpRight, ArrowDownRight, Activity,
  Film, Zap, Play, Pause, Bot, RotateCcw, Gauge, Radio,
} from "lucide-react"
import { mockStats, mockJobs, mockClipCandidates, mockVideos, mockSources } from "@/lib/mockData"
import { defaultAutomationRules, getPipelineStatus, mockAutomationLogs } from "@/lib/automation"
import { formatNumber, formatDuration, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"

function StatCard({ title, value, icon: Icon, change, changeType, color }: {
  title: string; value: string; icon: React.ElementType; change?: string; changeType?: "up" | "down"; color: string
}) {
  return (
    <div className="glass-panel rounded-xl p-5 hover:border-primary/30 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-2.5 rounded-lg", color)}><Icon className="w-5 h-5 text-white" /></div>
        {change && (
          <div className={cn("flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full", changeType === "up" ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>
            {changeType === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{change}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-sm text-muted">{title}</p>
    </div>
  )
}

function ActivityItem({ icon: Icon, color, title, description, time }: {
  icon: React.ElementType; color: string; title: string; description: string; time: string
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-hover transition-colors">
      <div className={cn("p-2 rounded-lg shrink-0", color)}><Icon className="w-4 h-4 text-white" /></div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{title}</p>
        <p className="text-xs text-muted mt-0.5">{description}</p>
      </div>
      <span className="text-xs text-muted shrink-0">{time}</span>
    </div>
  )
}

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState("7d")
  const [pipelineRunning, setPipelineRunning] = useState(true)
  const [checkingSource, setCheckingSource] = useState<string | null>(null)
  const [sourceStatus, setSourceStatus] = useState<Record<string, string>>({})

  const recentCandidates = mockClipCandidates.filter(c => c.status === 'candidate').slice(0, 3)
  const recentVideos = mockVideos.slice(0, 3)
  const activeJobs = mockJobs.filter(j => j.status !== 'ready' && j.status !== 'failed')
  const pipeline = getPipelineStatus()
  const autoRules = defaultAutomationRules
  const logs = mockAutomationLogs.slice(0, 5)
  const activeSources = mockSources.filter(s => s.active && s.status === 'approved')

  const handleCheckSource = async (sourceId: string, sourceName: string) => {
    setCheckingSource(sourceId)
    setSourceStatus({ ...sourceStatus, [sourceId]: 'Checking...' })

    // Simulate check
    await new Promise(r => setTimeout(r, 1500))
    const found = Math.random() > 0.5 ? Math.floor(Math.random() * 3) + 1 : 0

    setSourceStatus({ ...sourceStatus, [sourceId]: found > 0 ? `Found ${found} new` : 'No new content' })
    setCheckingSource(null)

    setTimeout(() => {
      setSourceStatus(prev => { const n = { ...prev }; delete n[sourceId]; return n })
    }, 3000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-muted mt-1">Overview of your clipping operation</p>
        </div>
        <div className="flex items-center gap-2 bg-surface rounded-lg p-1 border border-border">
          {["24h", "7d", "30d", "90d"].map(range => (
            <button key={range} onClick={() => setTimeRange(range)}
              className={cn("px-3 py-1.5 text-sm font-medium rounded-md transition-all", timeRange === range ? "bg-primary text-white" : "text-muted hover:text-white")}>
              {range === "24h" ? "Last 24h" : range === "7d" ? "Last 7 days" : range === "30d" ? "Last 30 days" : "Last 90 days"}
            </button>
          ))}
        </div>
      </div>

      {/* Automation Status Banner */}
      <div className="glass-panel rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg", pipelineRunning ? "bg-success/10" : "bg-warning/10")}>
              <Gauge className={cn("w-5 h-5", pipelineRunning ? "text-success" : "text-warning")} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white">Automation Pipeline</h3>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full uppercase font-medium",
                  pipelineRunning ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>
                  {pipelineRunning ? 'Running' : 'Paused'}
                </span>
              </div>
              <p className="text-xs text-muted">
                {autoRules.filter(r => r.enabled).length} rules active • {activeSources.length} sources monitored • {activeJobs.length} jobs processing
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/settings" className="px-3 py-1.5 text-xs font-medium bg-surface-hover text-gray-300 rounded-lg hover:text-white border border-border transition-colors">
              Configure
            </Link>
            <button onClick={() => setPipelineRunning(!pipelineRunning)}
              className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                pipelineRunning ? "bg-success/10 text-success hover:bg-success/20 border border-success/20" : "bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20")}>
              {pipelineRunning ? <><Pause className="w-3 h-3" />Pause</> : <><Play className="w-3 h-3" />Resume</>}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Videos" value={formatNumber(mockStats.totalVideos)} icon={Video} change="12%" changeType="up" color="bg-primary" />
        <StatCard title="Clips Generated" value={formatNumber(mockStats.totalClips)} icon={Scissors} change="8%" changeType="up" color="bg-accent" />
        <StatCard title="Awaiting Approval" value={mockStats.clipsAwaitingApproval.toString()} icon={Clock} change="3" changeType="down" color="bg-warning" />
        <StatCard title="Published Clips" value={formatNumber(mockStats.clipsPublished)} icon={CheckCircle2} change="24%" changeType="up" color="bg-success" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Views" value={formatNumber(mockStats.totalViews)} icon={Eye} change="18%" changeType="up" color="bg-blue-500" />
        <StatCard title="Total Likes" value={formatNumber(mockStats.totalLikes)} icon={Heart} change="15%" changeType="up" color="bg-pink-500" />
        <StatCard title="Total Comments" value={formatNumber(mockStats.totalComments)} icon={MessageCircle} change="22%" changeType="up" color="bg-purple-500" />
        <StatCard title="Total Shares" value={formatNumber(mockStats.totalShares)} icon={Share2} change="9%" changeType="up" color="bg-cyan-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Processing Queue */}
        <div className="lg:col-span-2 glass-panel rounded-xl border border-border">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-white">Processing Queue</h2>
            </div>
            <Link href="/queue" className="text-sm text-primary hover:text-primary-hover transition-colors">View all</Link>
          </div>
          <div className="p-2">
            {activeJobs.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-success" />
                <p>All caught up! No active jobs.</p>
              </div>
            ) : (
              activeJobs.map(job => (
                <div key={job.id} className="p-3 rounded-lg hover:bg-surface-hover transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2 h-2 rounded-full animate-pulse",
                        job.status === 'analyzing' ? 'bg-warning' : job.status === 'downloading' ? 'bg-primary' : job.status === 'rendering' ? 'bg-accent' : 'bg-success')} />
                      <span className="text-sm font-medium text-white">{job.task}</span>
                    </div>
                    <span className="text-xs text-muted">{job.estimatedCompletion} remaining</span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2 mb-1">
                    <div className={cn("h-2 rounded-full transition-all duration-500",
                      job.status === 'analyzing' ? 'bg-warning' : job.status === 'downloading' ? 'bg-primary' : job.status === 'rendering' ? 'bg-accent' : 'bg-success'
                    )} style={{ width: `${job.progress}%` }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted capitalize">{job.status}</span>
                    <span className="text-xs text-white font-medium">{job.progress}%</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-panel rounded-xl border border-border">
          <div className="p-5 border-b border-border">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
          </div>
          <div className="p-2 space-y-1">
            <ActivityItem icon={Film} color="bg-primary" title="New video imported" description="The Future of AI in 2024" time="2h ago" />
            <ActivityItem icon={Scissors} color="bg-accent" title="6 clip candidates generated" description="From 'World Championship Finals'" time="4h ago" />
            <ActivityItem icon={CheckCircle2} color="bg-success" title="Clip approved" description="The Play That Broke The Internet" time="6h ago" />
            <ActivityItem icon={Zap} color="bg-warning" title="Auto-publishing completed" description="3 clips published to TikTok" time="8h ago" />
            <ActivityItem icon={AlertCircle} color="bg-danger" title="Processing failed" description="Business Insights podcast import" time="12h ago" />
            <ActivityItem icon={TrendingUp} color="bg-blue-500" title="Viral alert!" description="Clip hit 500K views on TikTok" time="1d ago" />
          </div>
        </div>
      </div>

      {/* Source Monitoring */}
      <div className="glass-panel rounded-xl border border-border">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-white">Source Monitoring</h2>
          </div>
          <Link href="/sources" className="text-sm text-primary hover:text-primary-hover transition-colors">Manage sources</Link>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeSources.map(source => (
            <div key={source.id} className="p-3 bg-surface-hover rounded-lg border border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-sm font-medium text-white">{source.name}</span>
                </div>
                <button 
                  onClick={() => handleCheckSource(source.id, source.name)}
                  disabled={checkingSource === source.id}
                  className="p-1.5 text-muted hover:text-accent hover:bg-accent/10 rounded transition-colors disabled:opacity-50"
                  title="Check now"
                >
                  <RotateCcw className={cn("w-3.5 h-3.5", checkingSource === source.id && "animate-spin")} />
                </button>
              </div>
              <p className="text-xs text-muted">Last: {source.lastChecked ? formatDate(source.lastChecked) : 'Never'}</p>
              {sourceStatus[source.id] ? (
                <p className={cn("text-xs mt-1 font-medium",
                  sourceStatus[source.id].includes('Found') ? "text-accent" : "text-muted"
                )}>{sourceStatus[source.id]}</p>
              ) : (
                <p className="text-xs text-accent mt-1">{source.newContentFound || 0} new videos detected</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Automation Pipeline Status */}
      <div className="glass-panel rounded-xl border border-border p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bot className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-white">Pipeline Status</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {pipeline.map(stage => (
            <div key={stage.stage} className="p-3 bg-surface-hover rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-2">
                <div className={cn("w-2 h-2 rounded-full",
                  stage.status === 'running' ? "bg-success animate-pulse" :
                  stage.status === 'error' ? "bg-danger" : "bg-muted"
                )} />
                <span className="text-xs font-medium text-white">{stage.stage}</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5">
                <div className={cn("h-1.5 rounded-full",
                  stage.status === 'running' ? "bg-success" :
                  stage.status === 'error' ? "bg-danger" : "bg-muted"
                )} style={{ width: `${stage.progress}%` }} />
              </div>
              <p className="text-[10px] text-muted mt-1">{stage.status === 'idle' ? 'Waiting' : stage.status === 'running' ? 'Processing...' : 'Error'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <div className="glass-panel rounded-xl border border-border p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-white">AI Performance Insights</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-hover rounded-lg p-4 border border-border">
            <p className="text-sm text-accent font-medium mb-1">Story-based clips outperform interview clips by 42%</p>
            <p className="text-xs text-muted">Based on your last 50 published clips</p>
          </div>
          <div className="bg-surface-hover rounded-lg p-4 border border-border">
            <p className="text-sm text-accent font-medium mb-1">Clips between 35-55 seconds perform best</p>
            <p className="text-xs text-muted">Average watch time: 87% for this range</p>
          </div>
          <div className="bg-surface-hover rounded-lg p-4 border border-border">
            <p className="text-sm text-accent font-medium mb-1">Strong questions in first 3s = +68% comments</p>
            <p className="text-xs text-muted">Hook strategy recommendation</p>
          </div>
        </div>
      </div>

      {/* New AI Clip Candidates */}
      <div className="glass-panel rounded-xl border border-border">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-white">New AI Clip Candidates</h2>
          </div>
          <Link href="/clips" className="text-sm text-primary hover:text-primary-hover transition-colors">Review all</Link>
        </div>
        <div className="divide-y divide-border">
          {recentCandidates.map(clip => (
            <div key={clip.id} className="p-4 hover:bg-surface-hover transition-colors flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center border border-primary/20">
                  <span className="text-lg font-bold text-primary">{clip.score}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{clip.title}</p>
                  <p className="text-xs text-muted mt-0.5">From {clip.videoTitle} • {formatDuration(clip.duration)} • {clip.topic}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 text-xs font-medium bg-success/10 text-success rounded-lg hover:bg-success/20 transition-colors">Approve</button>
                <button className="px-3 py-1.5 text-xs font-medium bg-surface-hover text-muted rounded-lg hover:text-white transition-colors">Preview</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
