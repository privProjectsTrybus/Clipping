import type { VideoLayout, CaptionSettings, BrandApplication, ClipEdit } from './types'

export interface FFmpegCommand {
  input: string
  output: string
  filters: string[]
  options: string[]
  command: string
}

export function generateVerticalCommand(
  inputPath: string,
  outputPath: string,
  layout: VideoLayout,
  startTime: number,
  endTime: number
): FFmpegCommand {
  const duration = endTime - startTime
  const filters: string[] = []

  // Base crop/scale for vertical
  if (layout.mode === 'vertical') {
    filters.push('crop=ih*9/16:ih:(iw-ih*9/16)/2:0')
    filters.push('scale=1080:1920')
  } else if (layout.mode === 'center') {
    filters.push('crop=iw*0.8:ih*0.8:iw*0.1:ih*0.1')
    filters.push('scale=1080:1920:force_original_aspect_ratio=decrease')
    filters.push('pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black')
  } else if (layout.mode === 'smart') {
    // Smart crop with face detection simulation
    filters.push('crop=ih*9/16:ih:(iw-ih*9/16)/2:0')
    filters.push('scale=1080:1920')
    filters.push('smartblur=lr=1')
  } else if (layout.mode === 'split') {
    filters.push('[0:v]split[main][facecam]')
    filters.push('[main]scale=1080:1920[main2]')
    filters.push('[facecam]scale=320:180[facecam2]')
    filters.push('[main2][facecam2]overlay=20:20')
  }

  // Background handling
  if (layout.background?.type === 'blur') {
    filters.push('split[orig][blur];[blur]boxblur=20:20[bg];[bg][orig]overlay=(W-w)/2:(H-h)/2')
  }

  // Zoom
  if (layout.zoom !== 1) {
    filters.push(`zoompan=z='min(zoom+0.0015,${layout.zoom})':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`)
  }

  const filterComplex = filters.length > 0 ? `-filter_complex "${filters.join(';')}"` : ''

  const command = `ffmpeg -ss ${startTime} -t ${duration} -i "${inputPath}" ${filterComplex} -c:v libx264 -preset fast -crf 23 -c:a aac -b:a 128k -movflags +faststart "${outputPath}"`

  return {
    input: inputPath,
    output: outputPath,
    filters,
    options: ['-c:v libx264', '-preset fast', '-crf 23', '-c:a aac', '-b:a 128k'],
    command,
  }
}

export function generateCaptionFilter(captions: CaptionSettings, segments: { start: number; end: number; text: string }[]): string {
  if (!captions.enabled) return ''

  const fontFile = captions.font.replace(/\s/g, '\\ ')
  const drawtexts: string[] = []

  segments.forEach((seg, i) => {
    const style = captions.style
    const color = captions.textColor.replace('#', '\#')
    const bgColor = captions.backgroundColor.replace('#', '\#')
    const hlColor = captions.highlightColor.replace('#', '\#')

    let expr = `drawtext=fontfile=${fontFile}:text='${seg.text.replace(/'/g, "\'")}':fontsize=${captions.fontSize}:fontcolor=${color}`

    if (captions.strokeWidth > 0) {
      expr += `:borderw=${captions.strokeWidth}:bordercolor=${captions.strokeColor.replace('#', '\#')}`
    }

    if (captions.backgroundOpacity > 0) {
      expr += `:box=1:boxcolor=${bgColor}@${captions.backgroundOpacity}`
    }

    // Position
    const yPos = captions.position === 'bottom' ? 'h-text_h-80' : 
                 captions.position === 'top' ? '40' : '(h-text_h)/2'
    expr += `:x=(w-text_w)/2:y=${yPos}`

    // Enable timing
    expr += `:enable='between(t\,${seg.start}\,${seg.end})'`

    drawtexts.push(expr)
  })

  return drawtexts.join(',')
}

export function generateBrandOverlay(brand: BrandApplication): string[] {
  const overlays: string[] = []

  if (brand.logoEnabled && brand.presetId) {
    overlays.push('overlay=20:20:enable=\'between(t\,0\,999)\'')
  }

  if (brand.watermarkEnabled) {
    overlays.push('overlay=W-w-20:H-h-20:enable=\'between(t\,0\,999)\'')
  }

  return overlays
}

// Simulated render progress
export function simulateRenderProgress(
  onProgress: (progress: number) => void,
  onComplete: () => void,
  duration: number = 3000
): () => void {
  let progress = 0
  const interval = setInterval(() => {
    progress += Math.random() * 15
    if (progress >= 100) {
      progress = 100
      clearInterval(interval)
      onProgress(100)
      setTimeout(onComplete, 200)
    } else {
      onProgress(Math.min(progress, 99))
    }
  }, duration / 20)

  return () => clearInterval(interval)
}

export function getLayoutLabel(mode: string): string {
  const labels: Record<string, string> = {
    vertical: '9:16 Vertical',
    center: 'Center Crop',
    smart: 'Smart AI Crop',
    split: 'Split Screen',
    podcast: 'Podcast Mode',
    gameplay: 'Gameplay Mode',
  }
  return labels[mode] || mode
}

export function getLayoutDescription(mode: string): string {
  const descs: Record<string, string> = {
    vertical: 'Standard short-form format',
    center: 'Center focus with padding',
    smart: 'AI face tracking crop',
    split: 'Multiple video layers',
    podcast: 'Speaker-focused layout',
    gameplay: 'Game + facecam overlay',
  }
  return descs[mode] || ''
}

export const defaultLayout: VideoLayout = {
  mode: 'vertical',
  aspectRatio: '9:16',
  zoom: 1,
  position: { x: 0, y: 0 },
  facecam: {
    enabled: false,
    position: 'bottom-right',
    size: 25,
    borderRadius: 12,
  },
  background: {
    type: 'blur',
    value: '20',
  },
}

export const defaultCaptions: CaptionSettings = {
  enabled: true,
  style: 'word-highlight',
  font: 'Inter',
  fontSize: 32,
  fontWeight: 700,
  textColor: '#ffffff',
  highlightColor: '#22d3ee',
  backgroundColor: '#000000',
  backgroundOpacity: 0.6,
  position: 'bottom',
  maxLines: 2,
  animation: 'pop',
  wordLevelTiming: true,
  safeZone: true,
  uppercase: true,
  strokeWidth: 3,
  strokeColor: '#000000',
}
