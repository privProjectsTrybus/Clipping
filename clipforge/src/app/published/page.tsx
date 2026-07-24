'use client'

import { useState } from "react"
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  TrendingUp,
  Filter,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Instagram,
  Youtube,
  Music2,
} from "lucide-react"
import { mockPublishedPosts, mockSocialAccounts } from "@/lib/mockData"
import { getPlatformLabel, getPlatformColor } from "@/lib/publishing"
import { formatDate, formatNumber } from "@/lib/utils"
import { cn } from "@/lib/utils"

export default function PublishedPage() {
  const [posts, setPosts] = useState(mockPublishedPosts)
  const [filter, setFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [selectedPost, setSelectedPost] = useState<string | null>(null)

  const filtered = posts.filter(p => {
    const matchesFilter = filter === 'all' || p.platform === filter
    const matchesSearch = p.clipTitle.toLowerCase().includes(search.toLowerCase()) ||
                         p.accountUsername.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const totalViews = posts.reduce((sum, p) => sum + p.analytics.views, 0)
  const totalLikes = posts.reduce((sum, p) => sum + p.analytics.likes, 0)
  const totalComments = posts.reduce((sum, p) => sum + p.analytics.comments, 0)
  const avgEngagement = posts.length > 0 
    ? (posts.reduce((sum, p) => sum + (p.analytics.likes + p.analytics.comments + p.analytics.shares) / p.analytics.views * 100, 0) / posts.length).toFixed(1)
    : '0'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Published Clips</h1>
          <p className="text-muted mt-1">Track performance of published content across platforms</p>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Views", value: formatNumber(totalViews), change: "+18%", up: true, color: "bg-primary" },
          { label: "Total Likes", value: formatNumber(totalLikes), change: "+24%", up: true, color: "bg-pink-500" },
          { label: "Total Comments", value: formatNumber(totalComments), change: "+12%", up: true, color: "bg-purple-500" },
          { label: "Avg Engagement", value: `${avgEngagement}%`, change: "+3.2%", up: true, color: "bg-accent" },
        ].map(stat => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 border border-border">
            <div className="flex items-start justify-between mb-2">
              <div className={cn("p-2 rounded-lg", stat.color, "bg-opacity-20")}>
                <TrendingUp className={cn("w-4 h-4", stat.color.replace('bg-', 'text-'))} />
              </div>
              <div className={cn("flex items-center gap-0.5 text-xs", stat.up ? "text-success" : "text-danger")}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Platform Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['tiktok', 'youtube', 'instagram'] as const).map(platform => {
          const platformPosts = posts.filter(p => p.platform === platform)
          const platformViews = platformPosts.reduce((sum, p) => sum + p.analytics.views, 0)
          const platformLikes = platformPosts.reduce((sum, p) => sum + p.analytics.likes, 0)
          const color = getPlatformColor(platform)

          return (
            <div key={platform} className="glass-panel rounded-xl border border-border p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" style={{ color }}>
                    {platform === 'tiktok' && <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.88-2.89 2.89 2.89 0 0 1 2.88-2.89c.3 0 .59.05.86.13V9.4a6.37 6.37 0 0 0-.86-.06A6.34 6.34 0 0 0 2.5 15.68a6.34 6.34 0 0 0 6.33 6.34 6.34 6.34 0 0 0 6.33-6.34V8.56a8.25 8.25 0 0 0 4.83 1.54V6.69h-.4z"/>}
                    {platform === 'youtube' && <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.51 3.5 12 3.5 12 3.5s-7.51 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.87.55 9.38.55 9.38.55s7.51 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.81zM9.55 15.5V8.5l6.27 3.5-6.27 3.5z"/>}
                    {platform === 'instagram' && <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.69-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.18 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 2.7.23.23 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.16 4.35 2.63 6.82 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.16 6.82-2.63 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.77 2.7 21.3.23 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/>}
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{getPlatformLabel(platform)}</h3>
                  <p className="text-xs text-muted">{platformPosts.length} posts</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-lg font-bold text-white">{formatNumber(platformViews)}</p>
                  <p className="text-xs text-muted">Views</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white">{formatNumber(platformLikes)}</p>
                  <p className="text-xs text-muted">Likes</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search published clips..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          {['all', 'tiktok', 'youtube', 'instagram'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all", filter === f ? "bg-primary text-white" : "bg-surface text-muted hover:text-white border border-border")}>
              {f === 'all' ? 'All' : getPlatformLabel(f)}
            </button>
          ))}
        </div>
      </div>

      {/* Published Posts Table */}
      <div className="glass-panel rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Clip</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Platform</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Views</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Likes</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Comments</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Shares</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Engagement</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Published</th>
                <th className="text-left text-xs font-medium text-muted uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(post => {
                const engagement = ((post.analytics.likes + post.analytics.comments + post.analytics.shares) / post.analytics.views * 100).toFixed(1)
                return (
                  <tr key={post.id} className="hover:bg-surface-hover transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-white">{post.clipTitle}</p>
                        <p className="text-xs text-muted">{post.accountUsername}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ backgroundColor: `${getPlatformColor(post.platform)}15`, color: getPlatformColor(post.platform) }}>
                        {getPlatformLabel(post.platform)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-muted" />
                        <span className="text-sm text-white">{formatNumber(post.analytics.views)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-pink-500" />
                        <span className="text-sm text-white">{formatNumber(post.analytics.likes)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-sm text-white">{formatNumber(post.analytics.comments)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-sm text-white">{formatNumber(post.analytics.shares)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn("text-sm font-medium", Number(engagement) > 8 ? "text-success" : Number(engagement) > 5 ? "text-accent" : "text-muted")}>
                        {engagement}%
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-muted">{formatDate(post.publishedAt)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <a href={post.url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-muted hover:text-white hover:bg-surface-hover rounded transition-colors inline-flex">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
            <p>No published clips found.</p>
          </div>
        )}
      </div>
    </div>
  )
}
