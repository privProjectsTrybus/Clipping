'use client'

import { useState } from "react"
import {
  Settings,
  Bell,
  Zap,
  RotateCcw,
  Clock,
  Plus,
  Trash2,
  Edit3,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Save,
  X,
  Sliders,
  Radio,
  Activity,
  Gauge,
} from "lucide-react"
import { defaultAutomationRules, mockAutomationLogs, defaultRetryConfig, getPipelineStatus } from "@/lib/automation"
import { mockSources } from "@/lib/mockData"
import { formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { AutomationRule, RetryConfig } from "@/lib/automation"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'automation' | 'notifications' | 'pipeline'>('automation')
  const [rules, setRules] = useState<AutomationRule[]>(defaultAutomationRules)
  const [retryConfig, setRetryConfig] = useState<RetryConfig>(defaultRetryConfig)
  const [editingRule, setEditingRule] = useState<AutomationRule | null>(null)
  const [showRuleModal, setShowRuleModal] = useState(false)
  const [pipelineRunning, setPipelineRunning] = useState(true)
  const [logs, setLogs] = useState(mockAutomationLogs)
  const [showLogs, setShowLogs] = useState(true)

  const toggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
  }

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id))
  }

  const saveRule = (rule: AutomationRule) => {
    if (rules.find(r => r.id === rule.id)) {
      setRules(rules.map(r => r.id === rule.id ? rule : r))
    } else {
      setRules([...rules, rule])
    }
    setShowRuleModal(false)
    setEditingRule(null)
  }

  const pipeline = getPipelineStatus()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-muted mt-1">Configure automation, notifications, and system preferences</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-surface rounded-lg p-1 border border-border w-fit">
        {([
          { id: 'automation' as const, label: 'Automation', icon: Zap },
          { id: 'pipeline' as const, label: 'Pipeline', icon: Activity },
          { id: 'notifications' as const, label: 'Notifications', icon: Bell },
          { id: 'general' as const, label: 'General', icon: Settings },
        ]).map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={cn("flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all", activeTab === tab.id ? "bg-primary text-white" : "text-muted hover:text-white")}>
            <tab.icon className="w-4 h-4" />{tab.label}
          </button>
        ))}
      </div>

      {/* AUTOMATION TAB */}
      {activeTab === 'automation' && (
        <div className="space-y-6">
          {/* Pipeline Toggle */}
          <div className="glass-panel rounded-xl border border-border p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn("p-3 rounded-xl", pipelineRunning ? "bg-success/10" : "bg-muted/10")}>
                  <Gauge className={cn("w-6 h-6", pipelineRunning ? "text-success" : "text-muted")} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Automation Pipeline</h3>
                  <p className="text-sm text-muted">
                    {pipelineRunning ? 'Pipeline is actively monitoring sources and processing content' : 'Pipeline is paused - no automatic processing'}
                  </p>
                </div>
              </div>
              <button onClick={() => setPipelineRunning(!pipelineRunning)}
                className={cn("flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all",
                  pipelineRunning ? "bg-success/10 text-success hover:bg-success/20 border border-success/20" : "bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20")}>
                {pipelineRunning ? <><Pause className="w-4 h-4" />Running</> : <><Play className="w-4 h-4" />Paused</>}
              </button>
            </div>
          </div>

          {/* Rules */}
          <div className="glass-panel rounded-xl border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Automation Rules</h3>
                <p className="text-sm text-muted mt-0.5">{rules.filter(r => r.enabled).length} of {rules.length} rules active</p>
              </div>
              <button onClick={() => { setEditingRule(null); setShowRuleModal(true) }}
                className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors text-sm">
                <Plus className="w-4 h-4" />New Rule
              </button>
            </div>
            <div className="divide-y divide-border">
              {rules.map(rule => (
                <div key={rule.id} className="p-5 hover:bg-surface-hover transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <button onClick={() => toggleRule(rule.id)} className="mt-0.5">
                        {rule.enabled ? <ToggleRight className="w-6 h-6 text-success" /> : <ToggleLeft className="w-6 h-6 text-muted" />}
                      </button>
                      <div>
                        <h4 className={cn("text-sm font-semibold", rule.enabled ? "text-white" : "text-muted")}>{rule.name}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-xs text-muted capitalize">Trigger: {rule.trigger.replace('_', ' ')}</span>
                          <span className="text-xs text-muted">{rule.conditions.length} condition{rule.conditions.length !== 1 ? 's' : ''}</span>
                          <span className="text-xs text-muted">{rule.actions.length} action{rule.actions.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {rule.actions.map((action, i) => (
                            <span key={i} className={cn("text-[10px] px-2 py-0.5 rounded-full border font-medium",
                              action.type === 'auto_publish' ? "bg-danger/10 text-danger border-danger/20" :
                              action.type === 'auto_approve' ? "bg-success/10 text-success border-success/20" :
                              action.type === 'auto_clip' ? "bg-primary/10 text-primary border-primary/20" :
                              action.type === 'notify' ? "bg-warning/10 text-warning border-warning/20" :
                              "bg-accent/10 text-accent border-accent/20"
                            )}>
                              {action.type.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditingRule(rule); setShowRuleModal(true) }} className="p-2 text-muted hover:text-white hover:bg-surface-hover rounded-lg transition-colors">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteRule(rule.id)} className="p-2 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Retry Configuration */}
          <div className="glass-panel rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold text-white mb-4">Retry Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">Max Retries</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="0" max="10" value={retryConfig.maxRetries}
                    onChange={e => setRetryConfig({ ...retryConfig, maxRetries: Number(e.target.value) })}
                    className="flex-1 accent-primary" />
                  <span className="text-sm text-white font-mono w-8">{retryConfig.maxRetries}</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">Base Delay (seconds)</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="10" max="600" step="10" value={retryConfig.retryDelay}
                    onChange={e => setRetryConfig({ ...retryConfig, retryDelay: Number(e.target.value) })}
                    className="flex-1 accent-primary" />
                  <span className="text-sm text-white font-mono w-12">{retryConfig.retryDelay}s</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setRetryConfig({ ...retryConfig, exponentialBackoff: !retryConfig.exponentialBackoff })}
                  className={cn("w-10 h-5 rounded-full transition-colors relative", retryConfig.exponentialBackoff ? "bg-primary" : "bg-border")}>
                  <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform", retryConfig.exponentialBackoff ? "left-5" : "left-0.5")} />
                </button>
                <div>
                  <p className="text-sm text-white">Exponential Backoff</p>
                  <p className="text-xs text-muted">Double delay after each retry</p>
                </div>
              </div>
            </div>
          </div>

          {/* Automation Logs */}
          <div className="glass-panel rounded-xl border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-accent" />
                <h3 className="text-lg font-semibold text-white">Automation Logs</h3>
              </div>
              <button onClick={() => setShowLogs(!showLogs)} className="p-1.5 text-muted hover:text-white transition-colors">
                {showLogs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            {showLogs && (
              <div className="max-h-80 overflow-y-auto">
                <div className="divide-y divide-border">
                  {logs.map(log => (
                    <div key={log.id} className="p-4 flex items-start gap-3 hover:bg-surface-hover transition-colors">
                      <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0",
                        log.status === 'success' ? "bg-success" :
                        log.status === 'failed' ? "bg-danger" : "bg-warning"
                      )} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white">{log.ruleName}</span>
                          <span className="text-[10px] text-muted uppercase">{log.trigger.replace('_', ' ')}</span>
                        </div>
                        <p className="text-sm text-gray-300 mt-0.5">{log.message}</p>
                        <p className="text-xs text-muted mt-1">{formatDate(log.timestamp)}</p>
                      </div>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize",
                        log.status === 'success' ? "bg-success/10 text-success" :
                        log.status === 'failed' ? "bg-danger/10 text-danger" :
                        "bg-warning/10 text-warning"
                      )}>{log.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PIPELINE TAB */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold text-white mb-4">Processing Pipeline</h3>
            <div className="space-y-3">
              {pipeline.map((stage, index) => (
                <div key={stage.stage} className="flex items-center gap-4">
                  <div className="w-8 flex justify-center">
                    <div className={cn("w-3 h-3 rounded-full",
                      stage.status === 'running' ? "bg-success animate-pulse" :
                      stage.status === 'error' ? "bg-danger" : "bg-muted"
                    )} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-white">{stage.stage}</span>
                      <span className={cn("text-xs",
                        stage.status === 'running' ? "text-success" :
                        stage.status === 'error' ? "text-danger" : "text-muted"
                      )}>{stage.status === 'idle' ? 'Idle' : stage.status === 'running' ? 'Processing...' : 'Error'}</span>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div className={cn("h-2 rounded-full transition-all",
                        stage.status === 'running' ? "bg-success" :
                        stage.status === 'error' ? "bg-danger" : "bg-muted"
                      )} style={{ width: `${stage.progress}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Source Monitoring Status */}
          <div className="glass-panel rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold text-white mb-4">Source Monitoring</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mockSources.filter(s => s.status === 'approved').map(source => (
                <div key={source.id} className="flex items-center justify-between p-3 bg-surface-hover rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <div>
                      <p className="text-sm font-medium text-white">{source.name}</p>
                      <p className="text-xs text-muted">Last checked: {source.lastChecked ? formatDate(source.lastChecked) : 'Never'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-accent font-medium">{source.newContentFound || 0} new</p>
                    <p className="text-xs text-muted">Auto-clip: {source.autoClip ? 'On' : 'Off'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold text-white mb-4">Notification Preferences</h3>
            <div className="space-y-4">
              {[
                { id: 'viral', label: 'Viral Potential Alert', desc: 'Notify when a clip scores above 95', enabled: true },
                { id: 'publish', label: 'Publish Success', desc: 'Notify when a clip is successfully published', enabled: true },
                { id: 'publish_fail', label: 'Publish Failure', desc: 'Notify when publishing fails after all retries', enabled: true },
                { id: 'approval', label: 'Approval Required', desc: 'Notify when clips need manual review', enabled: false },
                { id: 'source', label: 'New Source Content', desc: 'Notify when new content is detected from sources', enabled: false },
                { id: 'render', label: 'Render Complete', desc: 'Notify when video rendering finishes', enabled: true },
              ].map(notif => (
                <div key={notif.id} className="flex items-center justify-between p-3 bg-surface-hover rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-white">{notif.label}</p>
                    <p className="text-xs text-muted">{notif.desc}</p>
                  </div>
                  <button className={cn("w-10 h-5 rounded-full transition-colors relative", notif.enabled ? "bg-primary" : "bg-border")}>
                    <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform", notif.enabled ? "left-5" : "left-0.5")} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GENERAL TAB */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold text-white mb-4">System Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Default Clip Duration</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="15" max="120" defaultValue={60} className="flex-1 accent-primary" />
                  <span className="text-sm text-white font-mono w-12">60s</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Auto-Approval Score Threshold</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="50" max="100" defaultValue={90} className="flex-1 accent-primary" />
                  <span className="text-sm text-white font-mono w-12">90</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Source Check Interval</label>
                <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                  <option>Every 15 minutes</option>
                  <option>Every 30 minutes</option>
                  <option>Every hour</option>
                  <option>Every 6 hours</option>
                  <option>Daily</option>
                </select>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-white">Dark Mode</p>
                  <p className="text-xs text-muted">Always enabled in this version</p>
                </div>
                <div className="w-10 h-5 rounded-full bg-primary relative">
                  <div className="absolute top-0.5 left-5 w-4 h-4 rounded-full bg-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rule Modal */}
      {showRuleModal && (
        <RuleModal rule={editingRule} onSave={saveRule} onClose={() => { setShowRuleModal(false); setEditingRule(null) }} />
      )}
    </div>
  )
}

function RuleModal({ rule, onSave, onClose }: {
  rule: AutomationRule | null
  onSave: (r: AutomationRule) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<AutomationRule>(rule || {
    id: `rule_${Date.now()}`,
    name: '',
    enabled: true,
    trigger: 'clip_generated',
    conditions: [{ field: 'clip.score', operator: 'gte', value: 85 }],
    actions: [{ type: 'auto_approve' }],
    createdAt: new Date().toISOString(),
  })

  const addCondition = () => {
    setForm({ ...form, conditions: [...form.conditions, { field: 'clip.score', operator: 'gte', value: 80 }] })
  }

  const removeCondition = (i: number) => {
    setForm({ ...form, conditions: form.conditions.filter((_, idx) => idx !== i) })
  }

  const updateCondition = (i: number, field: string, value: any) => {
    setForm({ ...form, conditions: form.conditions.map((c, idx) => idx === i ? { ...c, [field]: value } : c) })
  }

  const addAction = () => {
    setForm({ ...form, actions: [...form.actions, { type: 'notify' }] })
  }

  const removeAction = (i: number) => {
    setForm({ ...form, actions: form.actions.filter((_, idx) => idx !== i) })
  }

  const updateAction = (i: number, type: string) => {
    setForm({ ...form, actions: form.actions.map((a, idx) => idx === i ? { ...a, type: type as any } : a) })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">{rule ? 'Edit Rule' : 'New Automation Rule'}</h2>
          <button onClick={onClose} className="p-2 text-muted hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Rule Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" placeholder="e.g., Auto-Publish Gaming Highlights" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Trigger</label>
            <select value={form.trigger} onChange={e => setForm({ ...form, trigger: e.target.value as any })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
              <option value="new_video">New Video Uploaded</option>
              <option value="transcription_complete">Transcription Complete</option>
              <option value="clip_generated">Clip Generated</option>
              <option value="score_threshold">Score Threshold Reached</option>
              <option value="schedule_time">Scheduled Time</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-300">Conditions</label>
              <button onClick={addCondition} className="text-xs text-primary hover:text-primary-hover">+ Add condition</button>
            </div>
            <div className="space-y-2">
              {form.conditions.map((cond, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select value={cond.field} onChange={e => updateCondition(i, 'field', e.target.value)} className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                    <option value="clip.score">Clip Score</option>
                    <option value="clip.topic">Clip Topic</option>
                    <option value="clip.duration">Clip Duration</option>
                    <option value="source.autoClip">Source Auto-Clip</option>
                    <option value="source.category">Source Category</option>
                  </select>
                  <select value={cond.operator} onChange={e => updateCondition(i, 'operator', e.target.value)} className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                    <option value="eq">=</option>
                    <option value="gt">&gt;</option>
                    <option value="lt">&lt;</option>
                    <option value="gte">&gt;=</option>
                    <option value="lte">&lt;=</option>
                    <option value="contains">contains</option>
                  </select>
                  <input value={String(cond.value)} onChange={e => updateCondition(i, 'value', e.target.value)} className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" />
                  <button onClick={() => removeCondition(i)} className="p-2 text-muted hover:text-danger"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-300">Actions</label>
              <button onClick={addAction} className="text-xs text-primary hover:text-primary-hover">+ Add action</button>
            </div>
            <div className="space-y-2">
              {form.actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select value={action.type} onChange={e => updateAction(i, e.target.value)} className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50">
                    <option value="auto_clip">Auto-Clip</option>
                    <option value="auto_approve">Auto-Approve</option>
                    <option value="auto_render">Auto-Render</option>
                    <option value="auto_publish">Auto-Publish</option>
                    <option value="notify">Send Notification</option>
                    <option value="add_to_queue">Add to Queue</option>
                    <option value="tag">Add Tag</option>
                  </select>
                  <button onClick={() => removeAction(i)} className="p-2 text-muted hover:text-danger"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-muted hover:text-white transition-colors">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors">{rule ? 'Save Changes' : 'Create Rule'}</button>
        </div>
      </div>
    </div>
  )
}
