import { NextResponse } from 'next/server'
import { del } from '@vercel/blob'
import { prisma } from '@/lib/db'

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const video = await prisma.video.findUnique({ where: { id: params.id } })
  if (!video) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await prisma.video.delete({ where: { id: params.id } })

  try {
    await del(video.blobUrl)
  } catch {
    // Blob may already be gone; not fatal.
  }

  return NextResponse.json({ ok: true })
}
