import type { ClipCandidate, Source, ProcessingJob } from './types'

export interface AutomationRule {
  id: string
  name: string
  enabled: boolean
  trigger: 'new_video' | 'transcription_complete' | 'clip_generated' | 'score_threshold' | 'schedule_time'
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  sourceIds?: string[]
  createdAt: string
}

export interface AutomationCondition {
  field: string
  operator: 'eq' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'in'
  value: string | number | string[]
}

export interface AutomationAction {
  type: 'auto_clip' | 'auto_approve' | 'auto_render' | 'auto_publish' | 'notify' | 'add_to_queue' | 'tag'
  config?: Record<string, any>
}

export interface AutomationLog {
  id: string
  ruleId: string
  ruleName: string
  trigger: string
  status: 'success' | 'failed' | 'skipped'
  message: string
  timestamp: string
  clipId?: string
  sourceId?: string
}

export interface RetryConfig {
  maxRetries: number
  retryDelay: number
  exponentialBackoff: boolean
  backoffMultiplier: number
}

export const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  retryDelay: 60,
  exponentialBackoff: true,
  backoffMultiplier: 2,
}

export const defaultAutomationRules: AutomationRule[] = [
  {
    id: 'rule_1',
    name: 'Auto-Clip New Videos',
    enabled: true,
    trigger: 'new_video',
    conditions: [{ field: 'source.autoClip', operator: 'eq', value: 'true' }],
    actions: [{ type: 'auto_clip' }],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'rule_2',
    name: 'Auto-Approve High Scores',
    enabled: true,
    trigger: 'clip_generated',
    conditions: [{ field: 'clip.score', operator: 'gte', value: 90 }],
    actions: [{ type: 'auto_approve' }],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'rule_3',
    name: 'Auto-Publish Gaming Clips',
    enabled: false,
    trigger: 'clip_generated',
    conditions: [
      { field: 'clip.topic', operator: 'eq', value: 'Highlight' },
      { field: 'clip.score', operator: 'gte', value: 85 },
    ],
    actions: [
      { type: 'auto_approve' },
      { type: 'auto_render', config: { platform: 'tiktok' } },
      { type: 'auto_publish', config: { platform: 'tiktok', accountId: 'acct_tiktok_2' } },
    ],
    createdAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 'rule_4',
    name: 'Notify on Viral Potential',
    enabled: true,
    trigger: 'clip_generated',
    conditions: [{ field: 'clip.score', operator: 'gte', value: 95 }],
    actions: [{ type: 'notify', config: { message: 'High viral potential clip detected!' } }],
    createdAt: '2024-01-10T00:00:00Z',
  },
]

export const mockAutomationLogs: AutomationLog[] = [
  {
    id: 'log_1',
    ruleId: 'rule_1',
    ruleName: 'Auto-Clip New Videos',
    trigger: 'new_video',
    status: 'success',
    message: 'Auto-clipped "The Future of AI in 2024" - 6 candidates generated',
    timestamp: '2024-01-19T10:05:00Z',
    sourceId: 'src_1',
  },
  {
    id: 'log_2',
    ruleId: 'rule_2',
    ruleName: 'Auto-Approve High Scores',
    trigger: 'clip_generated',
    status: 'success',
    message: 'Auto-approved "The Greatest Play in Gaming History" (score: 97)',
    timestamp: '2024-01-18T16:05:00Z',
    clipId: 'clip_3',
  },
  {
    id: 'log_3',
    ruleId: 'rule_1',
    ruleName: 'Auto-Clip New Videos',
    trigger: 'new_video',
    status: 'success',
    message: 'Auto-clipped "Standup Special - The Internet" - 4 candidates generated',
    timestamp: '2024-01-16T20:05:00Z',
    sourceId: 'src_4',
  },
  {
    id: 'log_4',
    ruleId: 'rule_4',
    ruleName: 'Notify on Viral Potential',
    trigger: 'clip_generated',
    status: 'success',
    message: 'Viral alert: "The Greatest Play in Gaming History" scored 97/100',
    timestamp: '2024-01-18T16:05:00Z',
    clipId: 'clip_3',
  },
  {
    id: 'log_5',
    ruleId: 'rule_1',
    ruleName: 'Auto-Clip New Videos',
    trigger: 'new_video',
    status: 'failed',
    message: 'Failed to auto-clip "Business Insights Ep. 42": Transcription timeout',
    timestamp: '2024-01-18T12:10:00Z',
    sourceId: 'src_3',
  },
  {
    id: 'log_6',
    ruleId: 'rule_2',
    ruleName: 'Auto-Approve High Scores',
    trigger: 'clip_generated',
    status: 'success',
    message: 'Auto-approved "AI Energy Crisis Nobody Talks About" (score: 94)',
    timestamp: '2024-01-19T12:01:00Z',
    clipId: 'clip_1',
  },
  {
    id: 'log_7',
    ruleId: 'rule_1',
    ruleName: 'Auto-Clip New Videos',
    trigger: 'new_video',
    status: 'success',
    message: 'Auto-clipped "Interview with OpenAI CEO" - 8 candidates generated',
    timestamp: '2024-01-17T09:30:00Z',
    sourceId: 'src_1',
  },
]

export function evaluateRule(rule: AutomationRule, context: Record<string, any>): boolean {
  return rule.conditions.every(condition => {
    const value = getNestedValue(context, condition.field)
    switch (condition.operator) {
      case 'eq': return value === condition.value
      case 'gt': return Number(value) > Number(condition.value)
      case 'lt': return Number(value) < Number(condition.value)
      case 'gte': return Number(value) >= Number(condition.value)
      case 'lte': return Number(value) <= Number(condition.value)
      case 'contains': return String(value).includes(String(condition.value))
      case 'in': return (condition.value as string[]).includes(String(value))
      default: return false
    }
  })
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => acc?.[part], obj)
}

export function calculateRetryDelay(attempt: number, config: RetryConfig): number {
  if (config.exponentialBackoff) {
    return config.retryDelay * Math.pow(config.backoffMultiplier, attempt - 1)
  }
  return config.retryDelay
}

export function simulateSourceCheck(
  source: Source,
  onProgress: (msg: string) => void
): Promise<{ newVideos: number; error?: string }> {
  return new Promise((resolve) => {
    const steps = ['Checking RSS feed...', 'Parsing feed...', 'Comparing with known videos...', 'Found new content!']
    let i = 0
    const interval = setInterval(() => {
      if (i < steps.length) {
        onProgress(steps[i])
        i++
      } else {
        clearInterval(interval)
        // Simulate finding 0-3 new videos
        const newVideos = source.active && source.status === 'approved' ? Math.floor(Math.random() * 3) : 0
        resolve({ newVideos })
      }
    }, 400)
  })
}

export function getPipelineStatus(): { stage: string; status: 'idle' | 'running' | 'error'; progress: number }[] {
  return [
    { stage: 'Source Monitoring', status: 'running', progress: 100 },
    { stage: 'Content Download', status: 'running', progress: 78 },
    { stage: 'Transcription', status: 'running', progress: 45 },
    { stage: 'AI Analysis', status: 'idle', progress: 0 },
    { stage: 'Clip Generation', status: 'idle', progress: 0 },
    { stage: 'Auto-Approval', status: 'idle', progress: 0 },
    { stage: 'Rendering', status: 'idle', progress: 0 },
    { stage: 'Publishing', status: 'idle', progress: 0 },
  ]
}
