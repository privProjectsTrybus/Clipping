-- Run this once in Neon's SQL Editor (console.neon.tech -> your project -> SQL Editor)
-- Sets up the tables Clipping needs for real data.

CREATE TABLE IF NOT EXISTS "videos" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "title" TEXT NOT NULL,
  "sourceId" TEXT,
  "sourceName" TEXT NOT NULL DEFAULT 'Direct Upload',
  "duration" INTEGER NOT NULL DEFAULT 0,
  "thumbnail" TEXT,
  "status" TEXT NOT NULL DEFAULT 'uploaded',
  "blobUrl" TEXT NOT NULL,
  "fileSize" TEXT NOT NULL DEFAULT '',
  "format" TEXT NOT NULL DEFAULT '',
  "width" INTEGER,
  "height" INTEGER,
  "fps" INTEGER,
  "transcript" JSONB,
  "error" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "clip_candidates" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "videoId" TEXT NOT NULL REFERENCES "videos"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "startTime" INTEGER NOT NULL,
  "endTime" INTEGER NOT NULL,
  "score" INTEGER NOT NULL DEFAULT 0,
  "reason" TEXT,
  "status" TEXT NOT NULL DEFAULT 'candidate',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "sources" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "creator" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'pending',
  "category" TEXT NOT NULL DEFAULT '',
  "tags" TEXT[] NOT NULL DEFAULT '{}',
  "autoClip" BOOLEAN NOT NULL DEFAULT false,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "lastChecked" TIMESTAMP(3),
  "newContentFound" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "clip_candidates_videoId_idx" ON "clip_candidates"("videoId");
