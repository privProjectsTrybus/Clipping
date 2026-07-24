import type { ClipCandidate, SocialAccount, ScheduledPost, PublishedPost } from './types'

export interface PublishRequest {
  clipId: string
  platform: 'tiktok' | 'youtube' | 'instagram'
  accountId: string
  metadata: {
    caption?: string
    title?: string
    description?: string
    hashtags: string[]
  }
  videoUrl: string
  thumbnailUrl?: string
}

export interface PublishResult {
  success: boolean
  postId?: string
  url?: string
  error?: string
}

export function validatePublishRequest(req: PublishRequest): string | null {
  if (!req.clipId) return 'Clip ID is required'
  if (!req.platform) return 'Platform is required'
  if (!req.accountId) return 'Account ID is required'
  if (!req.videoUrl) return 'Video URL is required'

  if (req.platform === 'youtube' && !req.metadata.title) {
    return 'YouTube Shorts require a title'
  }

  if ((req.platform === 'tiktok' || req.platform === 'instagram') && !req.metadata.caption) {
    return 'Caption is required for this platform'
  }

  return null
}

export function generatePlatformMetadata(
  clip: ClipCandidate,
  platform: 'tiktok' | 'youtube' | 'instagram'
): { caption?: string; title?: string; description?: string; hashtags: string[] } {
  const hashtags = clip.suggestedHashtags || []

  switch (platform) {
    case 'tiktok':
      return {
        caption: clip.suggestedCaption || clip.title,
        hashtags: hashtags.slice(0, 5),
      }
    case 'youtube':
      return {
        title: clip.suggestedTitle || clip.title,
        description: `${clip.transcript?.substring(0, 200) || clip.title}

${hashtags.join(' ')}`,
        hashtags: hashtags.slice(0, 15),
      }
    case 'instagram':
      return {
        caption: clip.suggestedCaption || clip.title,
        hashtags: hashtags.slice(0, 10),
      }
  }
}

export function simulatePublish(
  req: PublishRequest,
  onProgress: (progress: number) => void
): Promise<PublishResult> {
  return new Promise((resolve) => {
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 20
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        onProgress(100)

        // Simulate occasional failure (5% chance)
        if (Math.random() < 0.05) {
          resolve({
            success: false,
            error: `Failed to publish to ${req.platform}: API rate limit exceeded`,
          })
        } else {
          resolve({
            success: true,
            postId: `post_${Date.now()}`,
            url: `https://${req.platform}.com/p/${Date.now()}`,
          })
        }
      } else {
        onProgress(Math.min(progress, 99))
      }
    }, 300)
  })
}

export function getPlatformIcon(platform: string): string {
  const icons: Record<string, string> = {
    tiktok: 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.88-2.89 2.89 2.89 0 0 1 2.88-2.89c.3 0 .59.05.86.13V9.4a6.37 6.37 0 0 0-.86-.06A6.34 6.34 0 0 0 2.5 15.68a6.34 6.34 0 0 0 6.33 6.34 6.34 6.34 0 0 0 6.33-6.34V8.56a8.25 8.25 0 0 0 4.83 1.54V6.69h-.4z',
    youtube: 'M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.51 3.5 12 3.5 12 3.5s-7.51 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.87.55 9.38.55 9.38.55s7.51 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.81zM9.55 15.5V8.5l6.27 3.5-6.27 3.5z',
    instagram: 'M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.69-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.18 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 2.7.23.23 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.16 4.35 2.63 6.82 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.16 6.82-2.63 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.77 2.7 21.3.23 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z',
  }
  return icons[platform] || ''
}

export function getPlatformLabel(platform: string): string {
  const labels: Record<string, string> = {
    tiktok: 'TikTok',
    youtube: 'YouTube Shorts',
    instagram: 'Instagram Reels',
  }
  return labels[platform] || platform
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    tiktok: '#ff0050',
    youtube: '#ff0000',
    instagram: '#e4405f',
  }
  return colors[platform] || '#6366f1'
}

export function formatHashtags(hashtags: string[]): string {
  return hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' ')
}

export function parseHashtags(text: string): string[] {
  return text.split(/\s+/).filter(w => w.startsWith('#')).map(h => h.slice(1))
}
