import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

const FALLBACK_THUMB = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=225&fit=crop'

export async function GET() {
  const videos = await prisma.video.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const shaped = videos.map(v => ({
    id: v.id,
    sourceId: v.sourceId ?? 'manual',
    sourceName: v.sourceName,
    title: v.title,
    duration: v.duration,
    thumbnail: v.thumbnail ?? FALLBACK_THUMB,
    status: v.status,
    dateAdded: v.createdAt.toISOString(),
    fileSize: v.fileSize,
    format: v.format,
    blobUrl: v.blobUrl,
    width: v.width ?? undefined,
    height: v.height ?? undefined,
    fps: v.fps ?? undefined,
  }))

  return NextResponse.json(shaped)
}
