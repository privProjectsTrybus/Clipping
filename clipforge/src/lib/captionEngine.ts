import type { CaptionSettings, WordTiming, TranscriptSegment } from './types'

export interface RenderedCaption {
  id: string
  text: string
  words: WordTiming[]
  start: number
  end: number
  style: CaptionSettings
  lines: string[][]
}

export function generateWordTimings(text: string, startTime: number, endTime: number): WordTiming[] {
  const words = text.split(/\s+/)
  const duration = endTime - startTime
  const wordDuration = duration / words.length

  return words.map((word, i) => ({
    word,
    start: startTime + i * wordDuration,
    end: startTime + (i + 1) * wordDuration,
  }))
}

export function generateCaptionsFromSegments(
  segments: TranscriptSegment[],
  settings: CaptionSettings,
  clipStart: number,
  clipEnd: number
): RenderedCaption[] {
  const relevantSegments = segments.filter(
    s => s.end > clipStart && s.start < clipEnd
  )

  return relevantSegments.map((seg, i) => {
    const words = seg.words || generateWordTimings(seg.text, seg.start, seg.end)
    const relativeStart = Math.max(0, seg.start - clipStart)
    const relativeEnd = Math.min(clipEnd - clipStart, seg.end - clipStart)

    // Split into lines based on maxLines and approximate chars per line
    const allWords = words.map(w => w.word)
    const lines: string[][] = []
    const wordsPerLine = settings.maxLines === 1 ? allWords.length : Math.ceil(allWords.length / settings.maxLines)

    for (let i = 0; i < allWords.length; i += wordsPerLine) {
      lines.push(allWords.slice(i, i + wordsPerLine))
    }

    return {
      id: `cap_${i}`,
      text: settings.uppercase ? seg.text.toUpperCase() : seg.text,
      words: words.map(w => ({
        ...w,
        start: w.start - clipStart,
        end: w.end - clipStart,
      })),
      start: relativeStart,
      end: relativeEnd,
      style: settings,
      lines,
    }
  })
}

export function getCaptionStyleCSS(style: string): Record<string, string> {
  const styles: Record<string, Record<string, string>> = {
    clean: {
      fontFamily: 'Inter, sans-serif',
      fontWeight: '500',
      letterSpacing: '0.02em',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
    'word-highlight': {
      fontFamily: 'Inter, sans-serif',
      fontWeight: '800',
      letterSpacing: '-0.02em',
      textTransform: 'uppercase',
    },
    'viral-large': {
      fontFamily: 'Inter, sans-serif',
      fontWeight: '900',
      letterSpacing: '-0.03em',
      textTransform: 'uppercase',
      lineHeight: '1.1',
    },
    karaoke: {
      fontFamily: 'Inter, sans-serif',
      fontWeight: '700',
      letterSpacing: '0.01em',
    },
    highlighted: {
      fontFamily: 'Inter, sans-serif',
      fontWeight: '700',
      letterSpacing: '-0.01em',
      textTransform: 'uppercase',
    },
  }
  return styles[style] || styles.clean
}

export function getCaptionStyleLabel(style: string): string {
  const labels: Record<string, string> = {
    clean: 'Clean Minimal',
    'word-highlight': 'Word Highlight',
    'viral-large': 'Viral Large',
    karaoke: 'Karaoke Style',
    highlighted: 'Highlighted Keywords',
  }
  return labels[style] || style
}

export function getAnimationCSS(animation: string): string {
  const animations: Record<string, string> = {
    none: '',
    pop: 'caption-pop 0.15s ease-out',
    slide: 'caption-slide 0.2s ease-out',
    bounce: 'caption-bounce 0.3s ease-out',
  }
  return animations[animation] || ''
}

export const captionKeyframes = `
@keyframes caption-pop {
  0% { transform: scale(0.9); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes caption-slide {
  0% { transform: translateY(10px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes caption-bounce {
  0% { transform: translateY(20px) scale(0.95); opacity: 0; }
  60% { transform: translateY(-4px) scale(1.02); }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes word-highlight {
  0% { color: var(--text-color); }
  100% { color: var(--highlight-color); }
}
`

export function splitTextIntoLines(text: string, maxCharsPerLine: number = 20): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
      currentLine = (currentLine + ' ' + word).trim()
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine)

  return lines
}
