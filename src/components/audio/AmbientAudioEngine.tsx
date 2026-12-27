import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

type SectionSoundId =
  | 'hero'
  | 'blueprint-room'
  | 'second-room'
  | 'rooms'
  | 'projects'
  | 'stats'
  | 'services'
  | 'contact'

interface SoundRecipe {
  /** Fundamental & harmonic frequencies (Hz) for the warm ambient pad */
  freqs: number[]
  /** Oscillator waveform character per section */
  type: OscillatorType
  /** Low-pass filter cutoff (Hz) defining brightness/warmth */
  filterHz: number
  /** Subtle LFO rate (Hz) for organic breathing movement */
  lfoHz: number
  /** LFO modulation depth (Hz) on the filter cutoff */
  lfoDepth: number
  /** Relative gain balance for the section */
  level: number
}

const SECTION_SOUNDS: Record<SectionSoundId, SoundRecipe> = {
  hero: {
    // Deep warm obsidian fifth
    freqs: [73.42, 110.0, 146.83],
    type: 'sine',
    filterHz: 320,
    lfoHz: 0.08,
    lfoDepth: 85,
    level: 0.72,
  },
  'blueprint-room': {
    // Crisp draft-room glass pad (F#m open shimmer)
    freqs: [92.5, 138.59, 220.0],
    type: 'triangle',
    filterHz: 460,
    lfoHz: 0.11,
    lfoDepth: 110,
    level: 0.62,
  },
  'second-room': {
    // Intimate private suite warm pad (E major stillness)
    freqs: [82.41, 123.47, 207.65],
    type: 'sine',
    filterHz: 390,
    lfoHz: 0.09,
    lfoDepth: 90,
    level: 0.68,
  },
  rooms: {
    // Expansive gallery resonance (Aadd9 airy openness)
    freqs: [110.0, 164.81, 246.94, 277.18],
    type: 'sine',
    filterHz: 520,
    lfoHz: 0.07,
    lfoDepth: 130,
    level: 0.56,
  },
  projects: {
    // Sunlit stone courtyard harmonic (Gmaj7 warm glow)
    freqs: [98.0, 146.83, 185.0, 220.0],
    type: 'triangle',
    filterHz: 480,
    lfoHz: 0.1,
    lfoDepth: 120,
    level: 0.58,
  },
  stats: {
    // Bronze hall deep resonant chord (Cadd9 depth)
    freqs: [65.41, 98.0, 146.83, 164.81],
    type: 'sine',
    filterHz: 360,
    lfoHz: 0.06,
    lfoDepth: 95,
    level: 0.66,
  },
  services: {
    // Craft atelier calm texture (Fadd9 mellow focus)
    freqs: [87.31, 130.81, 196.0, 220.0],
    type: 'triangle',
    filterHz: 440,
    lfoHz: 0.12,
    lfoDepth: 105,
    level: 0.56,
  },
  contact: {
    // Evening residence dusk close (Dmaj7 soft landing)
    freqs: [73.42, 110.0, 185.0, 246.94],
    type: 'sine',
    filterHz: 370,
    lfoHz: 0.07,
    lfoDepth: 80,
    level: 0.7,
  },
}

const SECTION_IDS: SectionSoundId[] = [
  'blueprint-room',
  'second-room',
  'rooms',
  'projects',
  'stats',
  'services',
  'contact',
]

interface AmbientAudioEngineProps {
  isHero: boolean
  hideToggle?: boolean
}

const TARGET_MASTER_GAIN = 0.085

export function AmbientAudioEngine({ isHero, hideToggle = false }: AmbientAudioEngineProps) {
  const [isMuted, setIsMuted] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const sectionGainsRef = useRef<Partial<Record<SectionSoundId, GainNode>>>({})
  const activeSectionRef = useRef<SectionSoundId>(isHero ? 'hero' : 'blueprint-room')
  const isHeroRef = useRef(isHero)
  const isMutedRef = useRef(false)

  useEffect(() => {
    isHeroRef.current = isHero
  }, [isHero])

  useEffect(() => {
    isMutedRef.current = isMuted
    const ctx = ctxRef.current
    const masterGain = masterGainRef.current
    if (!ctx || !masterGain) return

    const now = ctx.currentTime
    masterGain.gain.cancelScheduledValues(now)
    masterGain.gain.setValueAtTime(masterGain.gain.value, now)
    masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : TARGET_MASTER_GAIN, now + 0.25)
  }, [isMuted])

  const fadeToSection = (target: SectionSoundId) => {
    activeSectionRef.current = target
    const ctx = ctxRef.current
    if (!ctx) return

    const now = ctx.currentTime
    const fadeSec = 1.4

    ;(Object.keys(SECTION_SOUNDS) as SectionSoundId[]).forEach((id) => {
      const gainNode = sectionGainsRef.current[id]
      if (!gainNode) return
      const targetLevel = id === target ? SECTION_SOUNDS[id].level : 0
      gainNode.gain.cancelScheduledValues(now)
      gainNode.gain.setValueAtTime(gainNode.gain.value, now)
      gainNode.gain.linearRampToValueAtTime(targetLevel, now + fadeSec)
    })
  }

  const initAudio = () => {
    const isTabActive = !document.hidden && document.hasFocus()
    if (ctxRef.current) {
      if (isTabActive && ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume().catch(() => {})
      }
      return
    }

    const AudioCtx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    ctxRef.current = ctx

    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(isMutedRef.current ? 0 : TARGET_MASTER_GAIN, ctx.currentTime)
    masterGain.connect(ctx.destination)
    masterGainRef.current = masterGain

    ;(Object.keys(SECTION_SOUNDS) as SectionSoundId[]).forEach((id) => {
      const recipe = SECTION_SOUNDS[id]
      const sectionGain = ctx.createGain()
      sectionGain.gain.setValueAtTime(
        id === activeSectionRef.current ? recipe.level : 0,
        ctx.currentTime
      )

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(recipe.filterHz, ctx.currentTime)
      filter.Q.setValueAtTime(1.2, ctx.currentTime)

      // Gentle breathing LFO modulating filter warmth
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.setValueAtTime(recipe.lfoHz, ctx.currentTime)
      lfoGain.gain.setValueAtTime(recipe.lfoDepth, ctx.currentTime)
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()

      const voiceGain = ctx.createGain()
      voiceGain.gain.setValueAtTime(1 / recipe.freqs.length, ctx.currentTime)

      recipe.freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        osc.type = recipe.type
        // Slight organic detune for a lush architectural pad feel
        const detuneCents = (idx - 1) * 4.5
        osc.frequency.setValueAtTime(freq, ctx.currentTime)
        osc.detune.setValueAtTime(detuneCents, ctx.currentTime)
        osc.connect(voiceGain)
        osc.start()
      })

      voiceGain.connect(filter)
      filter.connect(sectionGain)
      sectionGain.connect(masterGain)

      sectionGainsRef.current[id] = sectionGain
    })

    if (isTabActive && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    } else if (!isTabActive && ctx.state === 'running') {
      void ctx.suspend().catch(() => {})
    }
  }

  // Start silently upon the first user gesture and pause whenever the tab/window is inactive
  useEffect(() => {
    const unlock = () => {
      initAudio()
    }

    const syncVisibility = () => {
      const ctx = ctxRef.current
      if (!ctx) return
      if (document.hidden || !document.hasFocus()) {
        if (ctx.state === 'running') {
          void ctx.suspend().catch(() => {})
        }
      } else if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {})
      }
    }

    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })
    window.addEventListener('wheel', unlock, { passive: true })
    window.addEventListener('touchstart', unlock, { passive: true })
    document.addEventListener('visibilitychange', syncVisibility)
    window.addEventListener('blur', syncVisibility)
    window.addEventListener('focus', syncVisibility)

    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      window.removeEventListener('wheel', unlock)
      window.removeEventListener('touchstart', unlock)
      document.removeEventListener('visibilitychange', syncVisibility)
      window.removeEventListener('blur', syncVisibility)
      window.removeEventListener('focus', syncVisibility)
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {})
        ctxRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Crossfade to the appropriate ambient soundscape when transitioning out of Hero or scrolling sections
  useEffect(() => {
    if (isHero) {
      fadeToSection('hero')
      return
    }

    fadeToSection('blueprint-room')

    const determineActiveSection = () => {
      if (isHeroRef.current) return
      const viewportMid = window.innerHeight * 0.48
      let bestId: SectionSoundId = activeSectionRef.current

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= viewportMid && rect.bottom >= viewportMid) {
          bestId = id
          break
        }
      }

      if (bestId !== activeSectionRef.current) {
        fadeToSection(bestId)
      }
    }

    window.addEventListener('scroll', determineActiveSection, { passive: true })
    window.addEventListener('resize', determineActiveSection, { passive: true })
    determineActiveSection()

    return () => {
      window.removeEventListener('scroll', determineActiveSection)
      window.removeEventListener('resize', determineActiveSection)
    }
  }, [isHero])

  const handleToggle = () => {
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (!nextMuted) {
      initAudio()
    }
  }

  if (hideToggle) return null

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        handleToggle()
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={isMuted ? 'Unmute ambient sound' : 'Mute ambient sound'}
      aria-pressed={isMuted}
      title={isMuted ? 'Turn sound on' : 'Mute sound'}
      className="fixed bottom-[98px] right-[31px] z-[35] inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0d0b0b]/75 text-[var(--arch-ivory)] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-colors hover:border-[#e2b076]/55 hover:bg-[#141010]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076] sm:bottom-[104px] sm:right-[35px]"
    >
      {isMuted ? (
        <VolumeX className="h-4 w-4 text-white/60" aria-hidden="true" />
      ) : (
        <Volume2 className="h-4 w-4 text-[#e2b076]" aria-hidden="true" />
      )}
    </button>
  )
}
