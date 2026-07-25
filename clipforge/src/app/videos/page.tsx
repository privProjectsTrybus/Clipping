'use client'

import { useState, useRef, useEffect, useCallback } from "react"
import { upload } from "@vercel/blob/client"
import {
  Upload, Search, Filter, Play, MoreHorizontal, FileVideo,
  CheckCircle2, Loader2, AlertCircle, Mic, Brain, Bot,
  RotateCcw, XCircle, Clock,
} from "lucide-react"
import { formatDuration, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { Video } from "@/lib/types"

const statusConfig = {
  uploaded: { icon: FileVideo, color: "text-primary", label: "Uploaded", bg: "bg-primary/10" },
  processing: { icon: Loader2, color: "text-warning", label: "Processing", bg: "bg-warning/10" },
  transcribed: { icon: Mic, color: "text-accent", label: "Transcribed", bg: "bg-accent/10" },
  analyzed: { icon: Brain, color: "text-success", label: "Analyzed", bg: "bg-success/10" },
  error: { icon: AlertCircle, color: "text-danger", label: "Error", bg: "bg-danger/10" },
} as const

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [retryingJob, setRetryingJob] = useState<string | null>(null)
  const [uploading, setUploading] = useState<{ name: string; progress: number } | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadVideos = useCallback(async () => {
    try {
      const res = await fetch('/api/videos')
      if (!res.ok) throw new Error('Failed to load videos')
      const data = await res.json()
      setVideos(data)
    } catch {
      setUploadError('Could not load videos. Is the database connected?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadVideos() }, [loadVideos])

  const filtered = videos.filter(v => {
    const matchesFilter = filter === "all" || v.status === filter
    const matchesSearch = v.title.toLowerCase().includes(search.toLowerCase()) || v.sourceName.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const uploadFile = async (file: File) => {
    setUploadError(null)
    setUploading({ name: file.name, progress: 0 })
    try {
      await upload(file.name, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        onUploadProgress: ({ percentage }) => {
          setUploading({ name: file.name, progress: percentage })
        },
      })
      // The upload completion webhook writes the DB row; give it a moment then refresh.
      await new Promise(r => setTimeout(r, 1500))
      await loadVideos()
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(null)
    }
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true) }
  const handleDragLeave = () => setIsDragging(false)
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadFile(file)
  }
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    e.target.value = ''
  }

  const handleRetry = async (videoId: string) => {
    setRetryingJob(videoId)
    setVideos(videos.map(v => v.id === videoId ? { ...v, status: 'processing' as const } : v))
    // Reprocessing (transcription/analysis) hooks into the pipeline built in the next phase.
    setTimeout(() => {
      loadVideos()
      setRetryingJob(null)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Video Library</h1>
          <p className="text-muted mt-1">Manage and process your source videos</p>
        </div>
        <button onClick={() => fileInputRef.current?.click()} disabled={!!uploading}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors disabled:opacity-50">
          <Upload className="w-4 h-4" />Upload Video
        </button>
        <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleFileSelect} />
      </div>

      {uploadError && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {uploadError}
        </div>
      )}

      <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
        className={cn("border-2 border-dashed rounded-xl p-8 text-center transition-all", isDragging ? "border-primary bg-primary/5" : "border-border bg-surface/50 hover:border-primary/30")}>
        {uploading ? (
          <>
            <Loader2 className="w-8 h-8 mx-auto mb-2 text-primary animate-spin" />
            <p className="text-sm text-gray-300 font-medium">Uploading {uploading.name}… {uploading.progress}%</p>
          </>
        ) : (
          <>
            <Upload className={cn("w-8 h-8 mx-auto mb-2", isDragging ? "text-primary" : "text-muted")} />
            <p className="text-sm text-gray-300 font-medium">{isDragging ? "Drop videos here" : "Drag and drop videos here"}</p>
            <p className="text-xs text-muted mt-1">or click the upload button above</p>
            <p className="text-xs text-muted mt-2">Supports MP4, MOV, WebM, MKV up to 2GB</p>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input type="text" placeholder="Search videos..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-sm text-gray-300 placeholder:text-muted focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          {["all", "uploaded", "processing", "transcribed", "analyzed", "error"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all", filter === f ? "bg-primary text-white" : "bg-surface text-muted hover:text-white border border-border")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted">
          <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin" />
          <p className="text-sm">Loading videos…</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(video => {
          const status = statusConfig[video.status]
          const StatusIcon = status.icon
          return (
            <div key={video.id} className="glass-panel rounded-xl border border-border overflow-hidden hover:border-primary/30 transition-all group">
              <div className="relative aspect-video bg-surface-hover">
                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-3 bg-black/60 rounded-full backdrop-blur-sm hover:bg-black/80 transition-colors"><Play className="w-6 h-6 text-white" /></button>
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/70 rounded text-xs font-medium text-white">{formatDuration(video.duration)}</div>
                <div className="absolute top-2 left-2">
                  <span className={cn("inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-black/70", status.color)}>
                    <StatusIcon className={cn("w-3 h-3", video.status === 'processing' && "animate-spin")} />{status.label}
                  </span>
                </div>
                {video.status === 'analyzed' && (
                  <div className="absolute top-2 right-2">
                    <span className="text-[10px] bg-success/80 text-white px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Bot className="w-3 h-3" />AI Ready
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-sm font-medium text-white truncate">{video.title}</h3>
                <p className="text-xs text-muted mt-1">{video.sourceName}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span>{video.format}</span><span>{video.fileSize}</span>
                  </div>
                  <button className="text-muted hover:text-white transition-colors"><MoreHorizontal className="w-4 h-4" /></button>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <span className="text-xs text-muted">{formatDate(video.dateAdded)}</span>
                  {video.status === 'analyzed' && (
                    <span className="text-xs bg-success/10 text-success px-2 py-0.5 rounded"><CheckCircle2 className="w-3 h-3 inline mr-1" />Ready</span>
                  )}
                  {video.status === 'error' && (
                    <button onClick={() => handleRetry(video.id)} disabled={retryingJob === video.id}
                      className="text-xs bg-danger/10 text-danger px-2 py-0.5 rounded hover:bg-danger/20 transition-colors flex items-center gap-1 disabled:opacity-50">
                      <RotateCcw className={cn("w-3 h-3", retryingJob === video.id && "animate-spin")} />Retry
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12 text-muted">
          <FileVideo className="w-12 h-12 mx-auto mb-3" />
          <p className="text-lg font-medium">No videos found</p>
          <p className="text-sm mt-1">Upload a video to get started</p>
        </div>
      )}
    </div>
  )
}
