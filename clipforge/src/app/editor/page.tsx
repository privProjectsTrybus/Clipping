'use client'

import { useState, useRef, useEffect, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import {
  Play, Pause, SkipBack, SkipForward, Scissors, Save, RotateCcw,
  Volume2, VolumeX, Maximize, Type, Palette, Image, Download,
  ChevronLeft, ChevronRight, Search, Wand2, Film, Monitor,
  Crop, Move, ZoomIn, Layers, Sparkles, Loader2, CheckCircle2,
  ArrowRight, Settings2, X, GripVertical
} from "lucide-react"
import { mockVideos, mockClipCandidates, mockBrandPresets } from "@/lib/mockData"
import { formatDuration } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { defaultLayout, defaultCaptions, simulateRenderProgress, getLayoutLabel, getLayoutDescription } from "@/lib/videoProcessor"
import { generateCaptionsFromSegments, getCaptionStyleCSS, getCaptionStyleLabel, getAnimationCSS } from "@/lib/captionEngine"
import type { VideoLayout, CaptionSettings, BrandPreset, ClipEdit } from "@/lib/types"

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorPageInner />
    </Suspense>
  )
}

function EditorPageInner() {
  const searchParams = useSearchParams()
  const clipId = searchParams.get('clip')

  const candidate = clipId ? mockClipCandidates.find(c => c.id === clipId) : null
  const video = mockVideos.find(v => v.id === candidate?.videoId) || mockVideos[0]

  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [startTime, setStartTime] = useState(candidate?.startTime || 0)
  const [endTime, setEndTime] = useState(candidate?.endTime || 30)
  const [volume, setVolume] = useState(80)
  const [isMuted, setIsMuted] = useState(false)
  const [transcriptSearch, setTranscriptSearch] = useState("")
  const [activeTab, setActiveTab] = useState<'transcript' | 'captions' | 'branding' | 'layout'>('layout')
  const [layout, setLayout] = useState<VideoLayout>(defaultLayout)
  const [captions, setCaptions] = useState<CaptionSettings>(defaultCaptions)
  const [selectedBrand, setSelectedBrand] = useState<BrandPreset | null>(mockBrandPresets[0])
  const [isRendering, setIsRendering] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)
  const [renderComplete, setRenderComplete] = useState(false)
  const [isDraggingMarker, setIsDraggingMarker] = useState<'start' | 'end' | null>(null)
  const [showExportModal, setShowExportModal] = useState(false)

  const timelineRef = useRef<HTMLDivElement>(null)
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const duration = video?.duration || 100
  const clipDuration = endTime - startTime

  // Generate live captions
  const renderedCaptions = video.transcript ? generateCaptionsFromSegments(
    video.transcript.segments,
    captions,
    startTime,
    endTime
  ) : []

  const currentCaption = renderedCaptions.find(c => currentTime >= c.start && currentTime <= c.end)

  // Playback simulation
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const next = prev + 0.1
          if (next >= endTime) {
            setIsPlaying(false)
            return startTime
          }
          return next
        })
      }, 100)
    } else {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current)
    }
    return () => { if (playIntervalRef.current) clearInterval(playIntervalRef.current) }
  }, [isPlaying, startTime, endTime])

  const handleSeek = (time: number) => {
    const clamped = Math.max(startTime, Math.min(endTime, time))
    setCurrentTime(clamped)
  }

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return
    const rect = timelineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const pct = x / rect.width
    handleSeek(startTime + pct * clipDuration)
  }

  const handleMarkerDrag = (e: React.MouseEvent, marker: 'start' | 'end') => {
    e.stopPropagation()
    setIsDraggingMarker(marker)

    const handleMove = (moveEvent: MouseEvent) => {
      if (!timelineRef.current) return
      const rect = timelineRef.current.getBoundingClientRect()
      const x = moveEvent.clientX - rect.left
      const pct = Math.max(0, Math.min(1, x / rect.width))
      const time = startTime + pct * clipDuration

      if (marker === 'start') {
        setStartTime(Math.min(time, endTime - 1))
        if (currentTime < time) setCurrentTime(time)
      } else {
        setEndTime(Math.max(time, startTime + 1))
        if (currentTime > time) setCurrentTime(time)
      }
    }

    const handleUp = () => {
      setIsDraggingMarker(null)
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
    }

    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleUp)
  }

  const handleRender = () => {
    setIsRendering(true)
    setRenderProgress(0)
    setRenderComplete(false)

    simulateRenderProgress(
      (p) => setRenderProgress(p),
      () => {
        setIsRendering(false)
        setRenderComplete(true)
      },
      4000
    )
  }

  const startPercent = 0
  const endPercent = 100
  const currentPercent = ((currentTime - startTime) / clipDuration) * 100

  const filteredSegments = video.transcript?.segments.filter(s => 
    s.text.toLowerCase().includes(transcriptSearch.toLowerCase()) ||
    s.keywords.some(k => k.toLowerCase().includes(transcriptSearch.toLowerCase()))
  ) || []

  return (
    <div className="space-y-4 h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white">Clip Editor</h1>
          <p className="text-muted mt-1">
            {candidate ? `Editing: ${candidate.title}` : 'Create and edit short-form clips'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border hover:border-primary/50 text-white rounded-lg font-medium transition-colors text-sm">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors text-sm">
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button 
            onClick={handleRender}
            disabled={isRendering}
            className="flex items-center gap-2 px-4 py-2.5 bg-success hover:bg-success/90 text-white rounded-lg font-medium transition-colors text-sm disabled:opacity-50"
          >
            {isRendering ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scissors className="w-4 h-4" />}
            {isRendering ? 'Rendering...' : 'Render Clip'}
          </button>
        </div>
      </div>

      {/* Render Progress */}
      {isRendering && (
        <div className="glass-panel rounded-lg border border-border p-3 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white font-medium">Rendering clip...</span>
            <span className="text-sm text-accent">{Math.round(renderProgress)}%</span>
          </div>
          <div className="w-full bg-background rounded-full h-2">
            <div className="h-2 rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-300" style={{ width: `${renderProgress}%` }} />
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-muted">
            <span>Converting to 9:16</span>
            <ArrowRight className="w-3 h-3" />
            <span>Applying layout</span>
            <ArrowRight className="w-3 h-3" />
            <span>Generating captions</span>
            <ArrowRight className="w-3 h-3" />
            <span>Applying branding</span>
          </div>
        </div>
      )}

      {renderComplete && (
        <div className="glass-panel rounded-lg border border-success/30 p-3 shrink-0 flex items-center justify-between bg-success/5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-success" />
            <span className="text-sm text-white">Clip rendered successfully!</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowExportModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-success/10 text-success rounded-lg hover:bg-success/20 transition-colors border border-success/20">
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors border border-primary/20">
              <Scissors className="w-3.5 h-3.5" />
              Send to Queue
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-4 flex flex-col min-h-0">
          {/* Video Preview */}
          <div className="glass-panel rounded-xl border border-border overflow-hidden shrink-0">
            <div className="relative bg-black aspect-[9/16] max-h-[420px] mx-auto overflow-hidden">
              {/* Background layer */}
              {layout.background?.type === 'blur' && (
                <div className="absolute inset-0 opacity-30">
                  <img src={video.thumbnail} alt="" className="w-full h-full object-cover blur-xl scale-110" />
                </div>
              )}
              {layout.background?.type === 'color' && (
                <div className="absolute inset-0" style={{ backgroundColor: layout.background.value }} />
              )}

              {/* Main video content */}
              <div 
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `scale(${layout.zoom}) translate(${layout.position.x}px, ${layout.position.y}px)`,
                }}
              >
                <img 
                  src={video.thumbnail} 
                  alt={video.title}
                  className={cn(
                    "h-full object-cover",
                    layout.mode === 'vertical' ? "aspect-[9/16]" : 
                    layout.mode === 'center' ? "w-full h-full object-contain" : ""
                  )}
                />
              </div>

              {/* Facecam overlay */}
              {layout.facecam?.enabled && (
                <div 
                  className="absolute w-24 h-16 bg-black/50 rounded-lg border-2 border-white/20 overflow-hidden"
                  style={{
                    [layout.facecam.position.includes('top') ? 'top' : 'bottom']: '16px',
                    [layout.facecam.position.includes('left') ? 'left' : 'right']: '16px',
                    borderRadius: `${layout.facecam.borderRadius}px`,
                    width: `${layout.facecam.size}%`,
                    height: `${layout.facecam.size * 0.6}%`,
                  }}
                >
                  <img src={video.thumbnail} alt="facecam" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Captions overlay */}
              {captions.enabled && currentCaption && (
                <div 
                  className="absolute left-4 right-4 flex justify-center pointer-events-none"
                  style={{
                    [captions.position === 'bottom' ? 'bottom' : captions.position === 'top' ? 'top' : 'top']: 
                      captions.position === 'bottom' ? '80px' : captions.position === 'top' ? '60px' : '50%',
                    transform: captions.position === 'center' ? 'translateY(-50%)' : 'none',
                  }}
                >
                  <div
                    className="text-center px-4 py-2 rounded-lg"
                    style={{
                      ...getCaptionStyleCSS(captions.style),
                      fontSize: `${captions.fontSize * 0.4}px`,
                      color: captions.textColor,
                      textShadow: captions.strokeWidth > 0 
                        ? `${captions.strokeColor} 0px 0px ${captions.strokeWidth}px, ${captions.strokeColor} 0px 0px ${captions.strokeWidth}px, ${captions.strokeColor} 0px 0px ${captions.strokeWidth}px, ${captions.strokeColor} 0px 0px ${captions.strokeWidth}px`
                        : '0 2px 8px rgba(0,0,0,0.9)',
                      backgroundColor: captions.backgroundOpacity > 0 
                        ? `${captions.backgroundColor}${Math.round(captions.backgroundOpacity * 255).toString(16).padStart(2, '0')}` 
                        : 'transparent',
                      animation: getAnimationCSS(captions.animation),
                    }}
                  >
                    {captions.style === 'word-highlight' && currentCaption.words ? (
                      <span>
                        {currentCaption.words.map((word, i) => {
                          const isActive = currentTime >= word.start && currentTime <= word.end
                          return (
                            <span 
                              key={i} 
                              style={{ 
                                color: isActive ? captions.highlightColor : captions.textColor,
                                transition: 'color 0.1s ease',
                              }}
                            >
                              {word.word}{' '}
                            </span>
                          )
                        })}
                      </span>
                    ) : captions.style === 'karaoke' && currentCaption.words ? (
                      <span>
                        {currentCaption.words.map((word, i) => {
                          const isActive = currentTime >= word.start
                          return (
                            <span 
                              key={i}
                              style={{
                                color: isActive ? captions.highlightColor : captions.textColor,
                                transition: 'color 0.15s ease',
                              }}
                            >
                              {word.word}{' '}
                            </span>
                          )
                        })}
                      </span>
                    ) : (
                      currentCaption.text
                    )}
                  </div>
                </div>
              )}

              {/* Brand overlay */}
              {selectedBrand && (
                <>
                  <div className="absolute top-3 left-3">
                    <div 
                      className="w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-bold text-white shadow-lg"
                      style={{ backgroundColor: selectedBrand.primaryColor }}
                    >
                      {selectedBrand.name.charAt(0)}
                    </div>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <span className="text-[10px] text-white/70 font-medium" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>
                      {selectedBrand.username}
                    </span>
                  </div>
                </>
              )}

              {/* Safe zones */}
              {captions.safeZone && (
                <>
                  <div className="absolute top-0 left-0 right-0 h-[60px] border-b border-dashed border-white/10 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 h-[80px] border-t border-dashed border-white/10 pointer-events-none" />
                </>
              )}

              {/* Overlay info */}
              <div className="absolute top-3 right-3 flex gap-2">
                <span className="text-[10px] text-white/60 bg-black/40 px-2 py-0.5 rounded">9:16</span>
                <span className="text-[10px] text-white/60 bg-black/40 px-2 py-0.5 rounded font-mono">{formatDuration(currentTime)}</span>
              </div>

              {/* Play button overlay */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <button onClick={() => setIsPlaying(true)} className="p-4 bg-white/20 rounded-full backdrop-blur-sm hover:bg-white/30 transition-colors">
                    <Play className="w-8 h-8 text-white" />
                  </button>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="p-4 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsPlaying(!isPlaying)} className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
                    {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white" />}
                  </button>
                  <button onClick={() => handleSeek(Math.max(startTime, currentTime - 5))} className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
                    <SkipBack className="w-4 h-4 text-gray-400" />
                  </button>
                  <button onClick={() => handleSeek(Math.min(endTime, currentTime + 5))} className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
                    <SkipForward className="w-4 h-4 text-gray-400" />
                  </button>
                  <span className="text-sm text-white font-mono ml-2">
                    {formatDuration(currentTime)} / {formatDuration(clipDuration)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
                    {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-gray-400" />}
                  </button>
                  <input type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))} className="w-20 accent-primary" />
                </div>
              </div>

              {/* Timeline */}
              <div className="relative select-none">
                <div
                  ref={timelineRef}
                  onClick={handleTimelineClick}
                  className="h-12 bg-surface-hover rounded-lg relative cursor-pointer border border-border overflow-hidden"
                >
                  {/* Waveform */}
                  <div className="absolute inset-0 flex items-center px-1 gap-[2px]">
                    {Array.from({ length: 120 }).map((_, i) => {
                      const segTime = startTime + (i / 120) * clipDuration
                      const isInClip = segTime >= startTime && segTime <= endTime
                      const isActive = Math.abs(segTime - currentTime) < clipDuration / 60
                      return (
                        <div
                          key={i}
                          className={cn(
                            "flex-1 rounded-full transition-colors",
                            isActive ? "bg-primary" : isInClip ? "bg-primary/40" : "bg-border"
                          )}
                          style={{ height: `${15 + Math.random() * 70}%` }}
                        />
                      )
                    })}
                  </div>

                  {/* Start Marker */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-success cursor-ew-resize z-20 group"
                    style={{ left: '0%' }}
                    onMouseDown={(e) => handleMarkerDrag(e, 'start')}
                  >
                    <div className="absolute -top-1 -translate-x-1/2 w-4 h-4 bg-success rounded-full border-2 border-white shadow-lg" />
                    <div className="absolute -bottom-6 -translate-x-1/2 text-[10px] text-success font-mono whitespace-nowrap">
                      {formatDuration(startTime)}
                    </div>
                  </div>

                  {/* End Marker */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-danger cursor-ew-resize z-20 group"
                    style={{ left: '100%' }}
                    onMouseDown={(e) => handleMarkerDrag(e, 'end')}
                  >
                    <div className="absolute -top-1 -translate-x-1/2 w-4 h-4 bg-danger rounded-full border-2 border-white shadow-lg" />
                    <div className="absolute -bottom-6 -translate-x-1/2 text-[10px] text-danger font-mono whitespace-nowrap">
                      {formatDuration(endTime)}
                    </div>
                  </div>

                  {/* Current time indicator */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white z-10 pointer-events-none"
                    style={{ left: `${currentPercent}%` }}
                  >
                    <div className="absolute -top-1 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-7">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setStartTime(Math.max(0, currentTime)); if (currentTime < startTime) setCurrentTime(currentTime) }} className="px-3 py-1.5 text-xs font-medium bg-success/10 text-success rounded-lg hover:bg-success/20 transition-colors border border-success/20">
                      Set Start ({formatDuration(startTime)})
                    </button>
                    <button onClick={() => { setEndTime(Math.min(duration, currentTime)); if (currentTime > endTime) setCurrentTime(currentTime) }} className="px-3 py-1.5 text-xs font-medium bg-danger/10 text-danger rounded-lg hover:bg-danger/20 transition-colors border border-danger/20">
                      Set End ({formatDuration(endTime)})
                    </button>
                  </div>
                  <span className="text-sm text-white font-medium">
                    Clip: {formatDuration(clipDuration)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 overflow-y-auto min-h-0">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-surface rounded-lg p-1 border border-border shrink-0">
            {([
              { id: 'layout' as const, label: 'Layout', icon: Layers },
              { id: 'captions' as const, label: 'Captions', icon: Type },
              { id: 'branding' as const, label: 'Branding', icon: Palette },
              { id: 'transcript' as const, label: 'Transcript', icon: Monitor },
            ]).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-all",
                  activeTab === tab.id ? "bg-primary text-white" : "text-muted hover:text-white"
                )}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Layout Panel */}
          {activeTab === 'layout' && (
            <div className="space-y-4">
              <div className="glass-panel rounded-xl border border-border p-4">
                <h3 className="text-sm font-medium text-white mb-3">Video Layout</h3>
                <div className="grid grid-cols-2 gap-2">
                  {['vertical', 'center', 'smart', 'split', 'podcast', 'gameplay'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setLayout({ ...layout, mode: mode as VideoLayout['mode'] })}
                      className={cn(
                        "p-3 rounded-lg border text-left transition-all",
                        layout.mode === mode ? "border-primary bg-primary/10" : "border-border bg-surface-hover hover:border-primary/30"
                      )}
                    >
                      <p className="text-sm font-medium text-white capitalize">{getLayoutLabel(mode)}</p>
                      <p className="text-xs text-muted mt-0.5">{getLayoutDescription(mode)}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-xl border border-border p-4">
                <h3 className="text-sm font-medium text-white mb-3">Adjustments</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-muted">Zoom</label>
                      <span className="text-xs text-white">{layout.zoom.toFixed(1)}x</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="3" 
                      step="0.1" 
                      value={layout.zoom} 
                      onChange={e => setLayout({ ...layout, zoom: Number(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-muted">Position X</label>
                      <span className="text-xs text-white">{layout.position.x}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-100" 
                      max="100" 
                      value={layout.position.x} 
                      onChange={e => setLayout({ ...layout, position: { ...layout.position, x: Number(e.target.value) } })}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-muted">Position Y</label>
                      <span className="text-xs text-white">{layout.position.y}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-100" 
                      max="100" 
                      value={layout.position.y} 
                      onChange={e => setLayout({ ...layout, position: { ...layout.position, y: Number(e.target.value) } })}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-xl border border-border p-4">
                <h3 className="text-sm font-medium text-white mb-3">Background</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'blur', label: 'Blur' },
                    { id: 'color', label: 'Solid' },
                    { id: 'image', label: 'Image' },
                  ].map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setLayout({ ...layout, background: { type: bg.id as any, value: bg.id === 'color' ? '#000000' : '20' } })}
                      className={cn(
                        "p-2.5 rounded-lg border text-xs font-medium transition-all",
                        layout.background?.type === bg.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300 hover:border-primary/30"
                      )}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-white">Facecam</h3>
                  <button 
                    onClick={() => setLayout({ ...layout, facecam: { ...layout.facecam!, enabled: !layout.facecam?.enabled } })}
                    className={cn(
                      "w-10 h-5 rounded-full transition-colors relative",
                      layout.facecam?.enabled ? "bg-primary" : "bg-border"
                    )}
                  >
                    <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform", layout.facecam?.enabled ? "left-5" : "left-0.5")} />
                  </button>
                </div>
                {layout.facecam?.enabled && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map(pos => (
                        <button
                          key={pos}
                          onClick={() => setLayout({ ...layout, facecam: { ...layout.facecam!, position: pos } })}
                          className={cn(
                            "p-2 rounded-lg border text-xs capitalize transition-all",
                            layout.facecam?.position === pos ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300"
                          )}
                        >
                          {pos.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="text-xs text-muted">Size</label>
                      <input 
                        type="range" min="10" max="40" value={layout.facecam.size} 
                        onChange={e => setLayout({ ...layout, facecam: { ...layout.facecam!, size: Number(e.target.value) } })}
                        className="w-full accent-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Captions Panel */}
          {activeTab === 'captions' && (
            <div className="space-y-4">
              <div className="glass-panel rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-white">Captions</h3>
                  <button 
                    onClick={() => setCaptions({ ...captions, enabled: !captions.enabled })}
                    className={cn("w-10 h-5 rounded-full transition-colors relative", captions.enabled ? "bg-primary" : "bg-border")}
                  >
                    <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform", captions.enabled ? "left-5" : "left-0.5")} />
                  </button>
                </div>

                {captions.enabled && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-muted mb-2 block">Style</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['clean', 'word-highlight', 'viral-large', 'karaoke'].map(style => (
                          <button
                            key={style}
                            onClick={() => setCaptions({ ...captions, style: style as any })}
                            className={cn(
                              "p-2.5 rounded-lg border text-xs transition-all",
                              captions.style === style ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300 hover:border-primary/30"
                            )}
                          >
                            {getCaptionStyleLabel(style)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-muted">Font Size</label>
                        <span className="text-xs text-white">{captions.fontSize}px</span>
                      </div>
                      <input type="range" min="12" max="72" value={captions.fontSize} onChange={e => setCaptions({ ...captions, fontSize: Number(e.target.value) })} className="w-full accent-primary" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-muted mb-1 block">Text Color</label>
                        <div className="flex items-center gap-2">
                          <input type="color" value={captions.textColor} onChange={e => setCaptions({ ...captions, textColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                          <span className="text-xs font-mono text-gray-300">{captions.textColor}</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted mb-1 block">Highlight</label>
                        <div className="flex items-center gap-2">
                          <input type="color" value={captions.highlightColor} onChange={e => setCaptions({ ...captions, highlightColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                          <span className="text-xs font-mono text-gray-300">{captions.highlightColor}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-muted mb-1 block">Position</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['top', 'center', 'bottom'].map(pos => (
                          <button
                            key={pos}
                            onClick={() => setCaptions({ ...captions, position: pos as any })}
                            className={cn(
                              "py-1.5 rounded-lg border text-xs capitalize transition-all",
                              captions.position === pos ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300"
                            )}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-muted">Stroke Width</label>
                        <span className="text-xs text-white">{captions.strokeWidth}px</span>
                      </div>
                      <input type="range" min="0" max="8" value={captions.strokeWidth} onChange={e => setCaptions({ ...captions, strokeWidth: Number(e.target.value) })} className="w-full accent-primary" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-muted">Background Opacity</label>
                        <span className="text-xs text-white">{Math.round(captions.backgroundOpacity * 100)}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={captions.backgroundOpacity * 100} onChange={e => setCaptions({ ...captions, backgroundOpacity: Number(e.target.value) / 100 })} className="w-full accent-primary" />
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setCaptions({ ...captions, uppercase: !captions.uppercase })}
                        className={cn("flex-1 py-2 rounded-lg border text-xs transition-all", captions.uppercase ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300")}
                      >
                        UPPERCASE
                      </button>
                      <button 
                        onClick={() => setCaptions({ ...captions, safeZone: !captions.safeZone })}
                        className={cn("flex-1 py-2 rounded-lg border text-xs transition-all", captions.safeZone ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface-hover text-gray-300")}
                      >
                        Safe Zones
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Branding Panel */}
          {activeTab === 'branding' && (
            <div className="space-y-4">
              <div className="glass-panel rounded-xl border border-border p-4">
                <h3 className="text-sm font-medium text-white mb-3">Brand Preset</h3>
                <div className="space-y-2">
                  {mockBrandPresets.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => setSelectedBrand(preset)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                        selectedBrand?.id === preset.id ? "border-primary bg-primary/10" : "border-border bg-surface-hover hover:border-primary/30"
                      )}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ backgroundColor: preset.primaryColor }}>
                        {preset.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{preset.name}</p>
                        <p className="text-xs text-muted">{preset.username}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedBrand && (
                <div className="glass-panel rounded-xl border border-border p-4 space-y-3">
                  <h3 className="text-sm font-medium text-white">Applied Elements</h3>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-300">Logo</span>
                    <div className="w-10 h-5 rounded-full bg-primary relative">
                      <div className="absolute top-0.5 left-5 w-4 h-4 rounded-full bg-white" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-300">Watermark</span>
                    <div className="w-10 h-5 rounded-full bg-primary relative">
                      <div className="absolute top-0.5 left-5 w-4 h-4 rounded-full bg-white" />
                    </div>
                  </div>
                  <div className="p-3 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedBrand.primaryColor }} />
                      <span className="text-xs text-muted">Primary: {selectedBrand.primaryColor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedBrand.secondaryColor }} />
                      <span className="text-xs text-muted">Secondary: {selectedBrand.secondaryColor}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Transcript Panel */}
          {activeTab === 'transcript' && (
            <div className="glass-panel rounded-xl border border-border overflow-hidden flex flex-col" style={{ maxHeight: '500px' }}>
              <div className="p-3 border-b border-border">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    type="text"
                    placeholder="Search transcript..."
                    value={transcriptSearch}
                    onChange={e => setTranscriptSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredSegments.map((segment) => (
                  <button
                    key={segment.id}
                    onClick={() => handleSeek(segment.start)}
                    className={cn(
                      "w-full text-left p-2.5 rounded-lg transition-colors",
                      currentTime >= segment.start && currentTime <= segment.end
                        ? "bg-primary/10 border border-primary/20"
                        : "hover:bg-surface-hover border border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-primary">{formatDuration(segment.start)}</span>
                      {segment.speaker && <span className="text-xs text-accent">{segment.speaker}</span>}
                    </div>
                    <p className="text-sm text-gray-300">{segment.text}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Export Clip</h2>
              <button onClick={() => setShowExportModal(false)} className="p-2 text-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-background rounded-lg border border-border">
                <p className="text-sm text-white font-medium">{candidate?.title || 'Untitled Clip'}</p>
                <p className="text-xs text-muted mt-1">{formatDuration(clipDuration)} • 9:16 Vertical</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs text-muted">Export Format</label>
                <div className="grid grid-cols-2 gap-2">
                  {['MP4 (H.264)', 'MOV (ProRes)', 'WebM'].map(fmt => (
                    <button key={fmt} className="p-2.5 rounded-lg border border-primary bg-primary/10 text-primary text-xs font-medium">
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs text-muted">Quality</label>
                <div className="grid grid-cols-3 gap-2">
                  {['1080p', '4K', 'Original'].map(q => (
                    <button key={q} className={cn("p-2 rounded-lg border text-xs", q === '1080p' ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-gray-300")}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button onClick={() => setShowExportModal(false)} className="px-4 py-2 text-sm text-muted hover:text-white">Cancel</button>
              <button className="px-4 py-2 bg-success hover:bg-success/90 text-white rounded-lg text-sm font-medium flex items-center gap-2">
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
