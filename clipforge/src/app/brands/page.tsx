'use client'

import { useState } from "react"
import {
  Plus,
  Palette,
  Type,
  Trash2,
  Edit3,
  Copy,
  X,
  Monitor,
} from "lucide-react"
import { mockBrandPresets } from "@/lib/mockData"
import { cn } from "@/lib/utils"
import type { BrandPreset } from "@/lib/types"
import { defaultLayout, defaultCaptions } from "@/lib/videoProcessor"

const fonts = ['Inter', 'Roboto', 'Poppins', 'Oswald', 'Bebas Neue', 'Montserrat']
const captionStyles = [
  { id: 'clean', label: 'Clean Minimal', desc: 'Simple readable subtitles' },
  { id: 'word-highlight', label: 'Word Highlight', desc: 'Highlight current word' },
  { id: 'viral-large', label: 'Viral Large', desc: 'Big bold captions' },
  { id: 'karaoke', label: 'Karaoke Style', desc: 'Word-by-word fill' },
]

export default function BrandsPage() {
  const [presets, setPresets] = useState<BrandPreset[]>(mockBrandPresets)
  const [editingPreset, setEditingPreset] = useState<BrandPreset | null>(null)
  const [showModal, setShowModal] = useState(false)

  const handleSave = (preset: BrandPreset) => {
    if (presets.find(p => p.id === preset.id)) {
      setPresets(presets.map(p => p.id === preset.id ? preset : p))
    } else {
      setPresets([...presets, preset])
    }
    setShowModal(false)
    setEditingPreset(null)
  }

  const handleDelete = (id: string) => {
    setPresets(presets.filter(p => p.id !== id))
  }

  const handleDuplicate = (preset: BrandPreset) => {
    const newPreset = { ...preset, id: `brand_${Date.now()}`, name: `${preset.name} (Copy)` }
    setPresets([...presets, newPreset])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Brand Presets</h1>
          <p className="text-muted mt-1">Create and manage branding templates for your clips</p>
        </div>
        <button
          onClick={() => { setEditingPreset(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Preset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {presets.map((preset) => (
          <div
            key={preset.id}
            className="glass-panel rounded-xl border border-border hover:border-primary/30 transition-all overflow-hidden group"
          >
            <div
              className="aspect-[9/16] max-h-[280px] relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${preset.primaryColor}22, ${preset.secondaryColor}22)` }}
            >
              <div className="absolute inset-4 bg-black/40 rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Monitor className="w-8 h-8 text-white/20" />
                </div>
                <div className="absolute bottom-8 left-4 right-4">
                  <div
                    className="text-center px-3 py-2 rounded-lg"
                    style={{
                      fontFamily: preset.font,
                      color: '#ffffff',
                      textShadow: '0 2px 4px rgba(0,0,0,0.8)',
                      fontWeight: preset.captionStyle === 'viral-large' ? 900 : 700,
                      fontSize: preset.captionStyle === 'viral-large' ? '14px' : '11px',
                      textTransform: preset.captionStyle === 'viral-large' ? 'uppercase' : 'none',
                    }}
                  >
                    <span style={{ color: preset.primaryColor }}>This is a</span> preview caption
                  </div>
                </div>
                <div className="absolute bottom-2 right-2">
                  <span className="text-[8px] text-white/60">{preset.username}</span>
                </div>
                <div className="absolute top-2 left-2">
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center text-[8px] font-bold text-white"
                    style={{ backgroundColor: preset.primaryColor }}
                  >
                    {preset.name.charAt(0)}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">{preset.name}</h3>
                  <p className="text-xs text-muted mt-0.5">{preset.username}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleDuplicate(preset)} className="p-1.5 text-muted hover:text-white hover:bg-surface-hover rounded transition-colors">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => { setEditingPreset(preset); setShowModal(true) }} className="p-1.5 text-muted hover:text-white hover:bg-surface-hover rounded transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(preset.id)} className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: preset.primaryColor }} />
                  <span className="text-[10px] text-muted">Primary</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: preset.secondaryColor }} />
                  <span className="text-[10px] text-muted">Secondary</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Type className="w-3 h-3 text-muted" />
                  <span className="text-[10px] text-muted">{preset.font}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <PresetModal
          preset={editingPreset}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingPreset(null) }}
        />
      )}
    </div>
  )
}

function PresetModal({ preset, onSave, onClose }: {
  preset: BrandPreset | null
  onSave: (p: BrandPreset) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<BrandPreset>(preset || {
    id: `brand_${Date.now()}`,
    name: '',
    username: '',
    font: 'Inter',
    captionStyle: 'word-highlight',
    primaryColor: '#6366f1',
    secondaryColor: '#22d3ee',
    defaultLayout,
    defaultCaptions,
  })

  const update = (field: keyof BrandPreset, value: string) => {
    setForm({ ...form, [field]: value })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">{preset ? 'Edit Preset' : 'New Brand Preset'}</h2>
          <button onClick={onClose} className="p-2 text-muted hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Preset Name</label>
              <input value={form.name} onChange={e => update('name', e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" placeholder="e.g., Podcast Clips" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Username / Handle</label>
              <input value={form.username} onChange={e => update('username', e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-gray-300 focus:outline-none focus:border-primary/50" placeholder="@handle" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Brand Colors</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-background rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Primary Color</span>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.primaryColor} onChange={e => update('primaryColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                    <span className="text-xs font-mono text-gray-300">{form.primaryColor}</span>
                  </div>
                </div>
                <div className="h-8 rounded-lg" style={{ backgroundColor: form.primaryColor }} />
              </div>
              <div className="p-3 bg-background rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Secondary Color</span>
                  <div className="flex items-center gap-2">
                    <input type="color" value={form.secondaryColor} onChange={e => update('secondaryColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                    <span className="text-xs font-mono text-gray-300">{form.secondaryColor}</span>
                  </div>
                </div>
                <div className="h-8 rounded-lg" style={{ backgroundColor: form.secondaryColor }} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Font Family</label>
            <div className="grid grid-cols-3 gap-2">
              {fonts.map(font => (
                <button key={font} onClick={() => update('font', font)} className={cn("p-2.5 rounded-lg border text-sm transition-all", form.font === font ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-gray-300 hover:border-primary/30")} style={{ fontFamily: font }}>
                  {font}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Default Caption Style</label>
            <div className="grid grid-cols-2 gap-2">
              {captionStyles.map(style => (
                <button key={style.id} onClick={() => update('captionStyle', style.id)} className={cn("p-3 rounded-lg border text-left transition-all", form.captionStyle === style.id ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/30")}>
                  <p className="text-sm font-medium text-white">{style.label}</p>
                  <p className="text-xs text-muted mt-0.5">{style.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Live Preview</label>
            <div className="aspect-[9/16] max-h-[300px] rounded-xl border border-border overflow-hidden relative mx-auto" style={{ background: `linear-gradient(135deg, ${form.primaryColor}22, ${form.secondaryColor}22)`, width: '200px' }}>
              <div className="absolute inset-3 bg-black/50 rounded-lg">
                <div className="absolute top-2 left-2">
                  <div className="w-5 h-5 rounded flex items-center justify-center text-[7px] font-bold text-white" style={{ backgroundColor: form.primaryColor }}>
                    {form.name.charAt(0) || 'L'}
                  </div>
                </div>
                <div className="absolute bottom-6 left-3 right-3">
                  <div className="text-center" style={{ fontFamily: form.font, color: '#ffffff', textShadow: '0 2px 8px rgba(0,0,0,0.9)', fontWeight: form.captionStyle === 'viral-large' ? 900 : 700, fontSize: form.captionStyle === 'viral-large' ? '12px' : '10px', textTransform: form.captionStyle === 'viral-large' || form.captionStyle === 'word-highlight' ? 'uppercase' : 'none', lineHeight: 1.2 }}>
                    <span style={{ color: form.primaryColor }}>This is how</span><br /><span>your captions</span><br /><span style={{ color: form.secondaryColor }}>will look</span>
                  </div>
                </div>
                <div className="absolute bottom-1 right-2">
                  <span className="text-[7px] text-white/50">{form.username || '@username'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-muted hover:text-white transition-colors">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors">{preset ? 'Save Changes' : 'Create Preset'}</button>
        </div>
      </div>
    </div>
  )
}
