import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Handles direct-from-browser uploads to Vercel Blob.
// The browser never sends the video file through this function's body -
// it uploads straight to Blob storage, so there's no serverless body-size limit.
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        return {
          allowedContentTypes: ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska'],
          maximumSizeInBytes: 2 * 1024 * 1024 * 1024, // 2GB
          tokenPayload: JSON.stringify({ filename: pathname }),
        }
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const filename = tokenPayload ? JSON.parse(tokenPayload).filename : blob.pathname
        await prisma.video.create({
          data: {
            title: filename.replace(/\.[^/.]+$/, ''),
            blobUrl: blob.url,
            format: filename.split('.').pop() || '',
            status: 'uploaded',
          },
        })
      },
    })

    return NextResponse.json(jsonResponse)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 400 }
    )
  }
}
