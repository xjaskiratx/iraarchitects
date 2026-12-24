import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export type BotVisualState = 'idle' | 'hover' | 'thinking' | 'speaking'

interface BotOrb3DProps {
  size?: 'md' | 'sm'
  state?: BotVisualState
  interactive?: boolean
}

/**
 * Sculptural CSS-3D architectural orb: obsidian core, rotating brushed-bronze
 * and cherry-wine gimbal rings, and smooth cursor tracking.
 */
export function BotOrb3D({
  size = 'md',
  state = 'idle',
  interactive = true,
}: BotOrb3DProps) {
  const prefersReducedMotion = useReducedMotion()
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!interactive || prefersReducedMotion) return undefined

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      setTilt({
        x: Math.max(-18, Math.min(18, -ny * 18)),
        y: Math.max(-18, Math.min(18, nx * 18)),
      })
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [interactive, prefersReducedMotion])

  const isSmall = size === 'sm'
  const dim = isSmall ? 34 : 58
  const spinDuration = state === 'thinking' ? 2.2 : state === 'hover' ? 5.5 : 11

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{
        width: dim,
        height: dim,
        perspective: isSmall ? 180 : 320,
      }}
    >
      {/* Soft ambient wine + bronze aura */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-18%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(226,176,118,0.28) 0%, rgba(107,29,47,0.22) 48%, transparent 74%)',
        }}
        animate={
          prefersReducedMotion
            ? { opacity: 0.7 }
            : state === 'thinking'
              ? { scale: [1, 1.24, 1], opacity: [0.65, 1, 0.65] }
              : state === 'speaking'
                ? { scale: [1, 1.15, 1], opacity: [0.7, 0.95, 0.7] }
                : state === 'hover'
                  ? { scale: 1.14, opacity: 0.95 }
                  : { scale: [1, 1.06, 1], opacity: [0.55, 0.78, 0.55] }
        }
        transition={
          state === 'hover'
            ? { duration: 0.25 }
            : { duration: state === 'thinking' ? 1.1 : 3.6, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* 3D Tilt Pivot */}
      <motion.div
        className="relative flex h-full w-full items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
        animate={
          prefersReducedMotion
            ? { rotateX: 0, rotateY: 0, scale: 1 }
            : {
                rotateX: tilt.x,
                rotateY: tilt.y,
                scale: state === 'hover' ? 1.06 : 1,
              }
        }
        transition={{ type: 'spring', stiffness: 180, damping: 20, mass: 0.6 }}
      >
        {/* Outer brushed-bronze orbital ring */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-full border border-[#e2b076]/75"
          style={{
            boxShadow: isSmall
              ? '0 0 8px rgba(226,176,118,0.28)'
              : '0 0 14px rgba(226,176,118,0.3), inset 0 0 8px rgba(226,176,118,0.14)',
            transformStyle: 'preserve-3d',
          }}
          animate={
            prefersReducedMotion
              ? { rotateX: 62, rotateY: 18 }
              : {
                  rotateX: [62, 68, 62],
                  rotateY: [18, 378],
                }
          }
          transition={{
            rotateY: { duration: spinDuration, repeat: Infinity, ease: 'linear' },
            rotateX: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          }}
        />

        {/* Secondary counter-tilted cherry-wine meridian ring */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] rounded-full border border-[#c95672]/60"
          style={{
            transformStyle: 'preserve-3d',
          }}
          animate={
            prefersReducedMotion
              ? { rotateX: -54, rotateZ: 30 }
              : {
                  rotateX: [-54, -46, -54],
                  rotateZ: [30, -330],
                }
          }
          transition={{
            rotateZ: { duration: spinDuration * 1.35, repeat: Infinity, ease: 'linear' },
            rotateX: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
          }}
        />

        {/* Deep obsidian sculptural sphere core */}
        <span
          aria-hidden="true"
          className="relative flex items-center justify-center rounded-full border border-white/15"
          style={{
            width: isSmall ? 18 : 30,
            height: isSmall ? 18 : 30,
            transform: 'translateZ(6px)',
            background:
              'radial-gradient(circle at 32% 28%, #5b3b24 0%, #1c1512 42%, #070606 86%)',
            boxShadow: isSmall
              ? 'inset 0 1px 2px rgba(255,236,204,0.38), 0 3px 10px rgba(0,0,0,0.65)'
              : 'inset 0 2px 4px rgba(255,236,204,0.42), inset 0 -4px 8px rgba(107,29,47,0.45), 0 8px 20px rgba(0,0,0,0.72)',
          }}
        >
          {/* Floating inner luminous eye / prism */}
          <motion.span
            aria-hidden="true"
            className="rounded-full"
            style={{
              width: isSmall ? 5 : 8,
              height: isSmall ? 5 : 8,
              background:
                'radial-gradient(circle at 35% 35%, #fff6e6 0%, #e2b076 58%, #8a263d 100%)',
              boxShadow: '0 0 10px rgba(226,176,118,0.85)',
              transform: 'translateZ(8px)',
            }}
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 1 }
                : state === 'thinking'
                  ? { scale: [0.85, 1.32, 0.85], opacity: [0.75, 1, 0.75] }
                  : state === 'speaking'
                    ? { scale: [0.95, 1.2, 0.95] }
                    : { scale: [0.96, 1.08, 0.96] }
            }
            transition={{
              duration: state === 'thinking' ? 0.85 : 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </span>

        {/* Crisp glass specular dot */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-white/60 blur-[0.5px]"
          style={{
            width: isSmall ? 3 : 5,
            height: isSmall ? 2 : 3.5,
            top: isSmall ? '29%' : '30%',
            left: isSmall ? '34%' : '35%',
            transform: 'translateZ(14px) rotate(-25deg)',
          }}
        />
      </motion.div>
    </div>
  )
}
