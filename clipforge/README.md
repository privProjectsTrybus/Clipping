# ClipForge — AI Short-Form Clipping Platform

An automated, AI-powered platform that transforms long-form video content into viral short-form clips for TikTok, YouTube Shorts, and Instagram Reels.

## Features

### Phase 1 — Core Platform
- **Dashboard** with real-time stats, activity feed, and processing queue
- **Source Management** — Add, approve, and monitor content sources (YouTube, podcasts, RSS)
- **Video Library** — Upload, organize, and track video processing status
- **AI Clip Candidates** — Review AI-generated clips with virality scores (0-100)
- **Clip Editor** — Timeline-based editor with transcript navigation
- **Approval Queue** — Review, approve, reject, and manage clip workflow

### Phase 2 — Video Processing & Branding
- **6 Layout Modes**: Vertical (9:16), Center Crop, Smart AI Crop, Split Screen, Podcast, Gameplay
- **Caption Engine** — 5 styles: Clean, Word Highlight, Viral Large, Karaoke, Highlighted Keywords
- **Word-level timing** with real-time sync during playback
- **Brand Presets** — Create, edit, and preview branding templates with live caption preview
- **Facecam overlay**, zoom, position controls, background blur/color
- **Simulated render pipeline** with progress tracking

### Phase 3 — Publishing & Scheduling
- **Social Integrations** — Connect TikTok, YouTube Shorts, Instagram Reels accounts
- **Content Calendar** — Monthly view with color-coded posts, day detail panel
- **Schedule Posts** — Platform-specific metadata (captions, titles, hashtags)
- **Publish Now** with simulated upload progress
- **Published Clips Analytics** — Views, likes, comments, shares, engagement rate per clip

### Phase 4 — Full Automation
- **Automation Pipeline** — 8-stage processing pipeline with start/pause control
- **Automation Rules** — Visual rule builder with conditions and action chains
- **Auto-Clip** — Automatically detect and clip new source content
- **Auto-Approve** — Approve clips above configurable score threshold
- **Auto-Publish** — Full hands-free publishing for trusted content types
- **Retry Logic** — Configurable retries with exponential backoff
- **Notification System** — Alerts for viral potential, publish status, failures
- **Source Monitoring** — Real-time checks with "Check Now" manual trigger

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI**: Custom components with Lucide icons
- **State**: React useState/useEffect (client-side)

## Quick Start

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd clipforge

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev

# 4. Open http://localhost:3000
```

## Deploy to Vercel

### Option 1: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel login
vercel
```

### Option 2: GitHub Integration (Recommended)
1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and click "Add New Project"
3. Import your GitHub repository
4. Vercel auto-detects Next.js — just click **Deploy**
5. Your app will be live in ~2 minutes

### Option 3: Manual Upload
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project" → "Import Git Repository"
3. Select your repo and deploy

## Project Structure

```
clipforge/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── page.tsx         # Dashboard
│   │   ├── sources/         # Content source management
│   │   ├── videos/          # Video library
│   │   ├── clips/           # AI clip candidates
│   │   ├── editor/          # Clip editor
│   │   ├── queue/           # Approval queue
│   │   ├── calendar/        # Content calendar
│   │   ├── published/       # Published clips analytics
│   │   ├── brands/          # Brand preset management
│   │   ├── integrations/    # Social account connections
│   │   └── settings/        # Automation & system settings
│   ├── components/          # Reusable UI components
│   ├── lib/
│   │   ├── types.ts         # TypeScript interfaces
│   │   ├── mockData.ts      # Demo data
│   │   ├── utils.ts         # Helper functions
│   │   ├── videoProcessor.ts # FFmpeg command generation
│   │   ├── captionEngine.ts  # Caption rendering engine
│   │   ├── publishing.ts     # Social publishing service
│   │   └── automation.ts     # Automation rules engine
│   └── styles/
│       └── globals.css      # Tailwind + custom styles
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## Next Steps (Production)

This is a **frontend MVP** with simulated backend services. To go to production:

1. **Backend API**: Replace mock data with a real API (Node.js/Express or Next.js API routes)
2. **Database**: Add PostgreSQL with Prisma ORM for persistent storage
3. **Authentication**: Implement NextAuth.js with OAuth providers
4. **AI Pipeline**: Integrate OpenAI/Anthropic for real transcription and clip analysis
5. **Video Processing**: Connect FFmpeg for actual video rendering
6. **Queue System**: Add Redis + Bull for background job processing
7. **Social APIs**: Implement real TikTok, YouTube, Instagram API integrations
8. **Storage**: Add AWS S3 or Cloudflare R2 for video file storage
9. **Analytics**: Connect real social media analytics APIs

## License

MIT
