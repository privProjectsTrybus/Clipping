import type { Metadata } from "next"
import "@/styles/globals.css"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"

export const metadata: Metadata = {
  title: "ClipForge - AI Short-Form Clipping Platform",
  description: "Automated AI-powered short-form video clipping platform",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex h-screen bg-background">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
