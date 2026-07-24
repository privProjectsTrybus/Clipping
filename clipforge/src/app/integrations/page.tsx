'use client'

import { useState } from "react"
import {
  Plug,
  Unplug,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Users,
  Eye,
  BarChart3,
  ExternalLink,
  Plus,
  Trash2,
  Settings,
} from "lucide-react"
import { mockSocialAccounts } from "@/lib/mockData"
import { getPlatformLabel, getPlatformColor } from "@/lib/publishing"
import { cn } from "@/lib/utils"
import type { SocialAccount } from "@/lib/types"

export default function IntegrationsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>(mockSocialAccounts)
  const [connecting, setConnecting] = useState<string | null>(null)

  const handleConnect = (platform: string) => {
    setConnecting(platform)
    setTimeout(() => {
      setConnecting(null)
      // Simulate successful connection
      const newAccount: SocialAccount = {
        id: `acct_${platform}_${Date.now()}`,
        platform: platform as any,
        username: `@new${platform}account`,
        displayName: `New ${getPlatformLabel(platform)}`,
        status: 'connected',
        connectedAt: new Date().toISOString(),
        followerCount: Math.floor(Math.random() * 500000),
        metrics: {
          totalVideos: Math.floor(Math.random() * 200),
          totalViews: Math.floor(Math.random() * 10000000),
          avgEngagement: parseFloat((Math.random() * 10 + 2).toFixed(1)),
        },
      }
      setAccounts([...accounts, newAccount])
    }, 2000)
  }

  const handleDisconnect = (id: string) => {
    setAccounts(accounts.map(a => a.id === id ? { ...a, status: 'disconnected' as const } : a))
  }

  const handleReconnect = (id: string) => {
    setAccounts(accounts.map(a => a.id === id ? { ...a, status: 'connected' as const } : a))
  }

  const handleDelete = (id: string) => {
    setAccounts(accounts.filter(a => a.id !== id))
  }

  const connectedCount = accounts.filter(a => a.status === 'connected').length
  const totalFollowers = accounts.reduce((sum, a) => sum + (a.followerCount || 0), 0)
  const totalViews = accounts.reduce((sum, a) => sum + (a.metrics?.totalViews || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Social Integrations</h1>
          <p className="text-muted mt-1">Connect and manage your social media accounts</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Connected Accounts", value: connectedCount, color: "bg-success" },
          { label: "Total Followers", value: `${(totalFollowers / 1000000).toFixed(1)}M`, color: "bg-primary" },
          { label: "Total Views", value: `${(totalViews / 1000000).toFixed(1)}M`, color: "bg-accent" },
          { label: "Platforms", value: new Set(accounts.map(a => a.platform)).size, color: "bg-warning" },
        ].map((stat) => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 border border-border">
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Platform Connect Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['tiktok', 'youtube', 'instagram'] as const).map((platform) => {
          const platformAccounts = accounts.filter(a => a.platform === platform)
          const isConnected = platformAccounts.some(a => a.status === 'connected')
          const color = getPlatformColor(platform)

          return (
            <div key={platform} className="glass-panel rounded-xl border border-border p-5">
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" style={{ color }}>
                    {platform === 'tiktok' && <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.88-2.89 2.89 2.89 0 0 1 2.88-2.89c.3 0 .59.05.86.13V9.4a6.37 6.37 0 0 0-.86-.06A6.34 6.34 0 0 0 2.5 15.68a6.34 6.34 0 0 0 6.33 6.34 6.34 6.34 0 0 0 6.33-6.34V8.56a8.25 8.25 0 0 0 4.83 1.54V6.69h-.4z"/>}
                    {platform === 'youtube' && <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.51 3.5 12 3.5 12 3.5s-7.51 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.87.55 9.38.55 9.38.55s7.51 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.81zM9.55 15.5V8.5l6.27 3.5-6.27 3.5z"/>}
                    {platform === 'instagram' && <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.69-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.18 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 2.7.23.23 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.16 4.35 2.63 6.82 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.16 6.82-2.63 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.77 2.7 21.3.23 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/>}
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{getPlatformLabel(platform)}</h3>
                  <p className="text-xs text-muted">{platformAccounts.length} account{platformAccounts.length !== 1 ? 's' : ''}</p>
                </div>
              </div>

              {platformAccounts.length === 0 ? (
                <button
                  onClick={() => handleConnect(platform)}
                  disabled={connecting === platform}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-border hover:border-primary/50 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {connecting === platform ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Connect Account
                </button>
              ) : (
                <div className="space-y-2">
                  {platformAccounts.map(account => (
                    <div key={account.id} className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-border">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          account.status === 'connected' ? "bg-success" :
                          account.status === 'expired' ? "bg-warning" :
                          account.status === 'error' ? "bg-danger" : "bg-muted"
                        )} />
                        <span className="text-sm text-white">{account.username}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {account.status !== 'connected' && (
                          <button
                            onClick={() => handleReconnect(account.id)}
                            className="p-1.5 text-warning hover:bg-warning/10 rounded transition-colors"
                            title="Reconnect"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {account.status === 'connected' && (
                          <button
                            onClick={() => handleDisconnect(account.id)}
                            className="p-1.5 text-muted hover:text-white hover:bg-surface-hover rounded transition-colors"
                            title="Disconnect"
                          >
                            <Unplug className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(account.id)}
                          className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded transition-colors"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => handleConnect(platform)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-muted hover:text-white border border-dashed border-border hover:border-primary/30 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add another account
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Connected Accounts Detail */}
      <div className="glass-panel rounded-xl border border-border overflow-hidden">
        <div className="p-5 border-b border-border">
          <h2 className="text-lg font-semibold text-white">Connected Accounts</h2>
        </div>
        <div className="divide-y divide-border">
          {accounts.filter(a => a.status === 'connected').map(account => (
            <div key={account.id} className="p-5 flex items-center justify-between hover:bg-surface-hover transition-colors">
              <div className="flex items-center gap-4">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                  style={{ backgroundColor: getPlatformColor(account.platform) }}
                >
                  {account.displayName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{account.displayName}</p>
                  <p className="text-xs text-muted">{account.username} • {getPlatformLabel(account.platform)}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-sm font-bold text-white">{(account.followerCount! / 1000).toFixed(0)}K</p>
                  <p className="text-xs text-muted">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-white">{account.metrics?.totalVideos}</p>
                  <p className="text-xs text-muted">Videos</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-white">{(account.metrics?.totalViews! / 1000000).toFixed(1)}M</p>
                  <p className="text-xs text-muted">Views</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-accent">{account.metrics?.avgEngagement}%</p>
                  <p className="text-xs text-muted">Engagement</p>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span className="text-xs text-success">Connected</span>
                </div>
              </div>
            </div>
          ))}
          {accounts.filter(a => a.status === 'connected').length === 0 && (
            <div className="p-12 text-center text-muted">
              <Plug className="w-8 h-8 mx-auto mb-2" />
              <p>No connected accounts. Connect a platform above to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
