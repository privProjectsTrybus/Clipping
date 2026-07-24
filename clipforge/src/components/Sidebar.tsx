'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Database,
  Film,
  Scissors,
  Edit3,
  ClipboardCheck,
  Calendar,
  BarChart3,
  Palette,
  Settings,
  Zap,
  CheckCircle2,
  Bot,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sources", label: "Sources", icon: Database },
  { href: "/videos", label: "Videos", icon: Film },
  { href: "/clips", label: "AI Clips", icon: Scissors },
  { href: "/editor", label: "Editor", icon: Edit3 },
  { href: "/queue", label: "Approval Queue", icon: ClipboardCheck },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/published", label: "Published", icon: CheckCircle2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/brands", label: "Brand Presets", icon: Palette },
  { href: "/integrations", label: "Integrations", icon: Zap },
  { href: "/settings", label: "Automation", icon: Bot },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-surface border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">ClipForge</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "text-gray-400 hover:text-white hover:bg-surface-hover"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="glass-panel rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-xs font-medium text-gray-300">System Online</span>
          </div>
          <p className="text-xs text-muted">3 jobs processing</p>
        </div>
      </div>
    </aside>
  )
}
