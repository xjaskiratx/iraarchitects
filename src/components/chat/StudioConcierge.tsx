import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, ArrowUpRight, RotateCcw, X } from 'lucide-react'
import { BotOrb3D, type BotVisualState } from '@/components/effects/BotOrb3D'
import {
  INITIAL_SUGGESTIONS,
  askConcierge,
  type ConciergeAction,
  type ConversationState,
} from '@/data/conciergeKnowledge'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  actions?: ConciergeAction[]
  followUps?: string[]
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to Ira Space Architects. Ask me about our projects, founders, services, or how to start a space together.',
  followUps: INITIAL_SUGGESTIONS,
}

interface StudioConciergeProps {
  hidden?: boolean
}

export function StudioConcierge({ hidden = false }: StudioConciergeProps) {
  const prefersReducedMotion = useReducedMotion()
  const panelId = useId()
  const inputId = useId()

  const [isOpen, setIsOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [convState, setConvState] = useState<ConversationState>({})

  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const threadEndRef = useRef<HTMLDivElement | null>(null)
  const replyTimerRef = useRef<number | null>(null)
  const speakTimerRef = useRef<number | null>(null)

  const botState: BotVisualState = isThinking
    ? 'thinking'
    : isSpeaking
      ? 'speaking'
      : isHovered
        ? 'hover'
        : 'idle'

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
      if (speakTimerRef.current !== null) window.clearTimeout(speakTimerRef.current)
    }
  }, [])

  // Auto-scroll smoothly when new messages or thinking indicator appear
  useEffect(() => {
    if (!isOpen) return
    threadEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'end',
    })
  }, [messages, isThinking, isOpen, prefersReducedMotion])

  // Focus input when opened; restore focus to trigger on Escape/close
  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 220)
      return () => window.clearTimeout(t)
    }
    return undefined
  }, [isOpen])

  const closePanel = useCallback(() => {
    setIsOpen(false)
    window.setTimeout(() => {
      triggerRef.current?.focus({ preventScroll: true })
    }, 80)
  }, [])

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closePanel()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closePanel])

  const handleActionJump = (targetId: string) => {
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
      // Gently collapse on compact viewports so the destination section is unobstructed
      if (window.innerWidth < 640) {
        setIsOpen(false)
      }
    }
  }

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim()
      if (!text || isThinking) return

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      }

      setDraft('')
      setMessages((prev) => [...prev, userMsg])
      setIsThinking(true)

      const history = [...messages, userMsg].slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }))

      // Brief thoughtful pause so the morph & typing rhythm feel calm and natural
      const delayMs = prefersReducedMotion ? 120 : 520 + Math.min(text.length * 8, 280)
      const [result] = await Promise.all([
        askConcierge(text, history, convState),
        new Promise<void>((resolve) => {
          replyTimerRef.current = window.setTimeout(resolve, delayMs)
        }),
      ])

      setConvState(result.nextState)
      setIsThinking(false)
      setIsSpeaking(true)

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.reply.text,
          actions: result.reply.actions,
          followUps: result.reply.followUps,
        },
      ])

      speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), 1100)
    },
    [isThinking, messages, convState, prefersReducedMotion]
  )

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void sendMessage(draft)
  }

  // IME-safe Enter-to-submit (handles Safari bug 165004 via keyCode 229 fallback)
  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (e.nativeEvent.isComposing || e.keyCode === 229) {
        return
      }
      e.currentTarget.form?.requestSubmit()
    }
  }

  const handleReset = () => {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
    setIsThinking(false)
    setIsSpeaking(false)
    setConvState({})
    setMessages([WELCOME_MESSAGE])
    inputRef.current?.focus({ preventScroll: true })
  }

  const lastMessage = messages[messages.length - 1]
  const activeFollowUps =
    !isThinking && lastMessage?.role === 'assistant' ? lastMessage.followUps ?? [] : []

  if (hidden) return null

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end sm:bottom-6 sm:right-6"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.section
            key="concierge-panel"
            layoutId="concierge-shell"
            id={panelId}
            role="dialog"
            aria-label="Ira Space Studio Concierge"
            transition={
              prefersReducedMotion
                ? { duration: 0.18 }
                : { type: 'spring', stiffness: 360, damping: 32, mass: 0.78 }
            }
            style={{
              transformOrigin: 'calc(100% - 33px) calc(100% - 33px)',
              borderRadius: 26,
              background:
                'linear-gradient(155deg, rgba(20,17,15,0.92) 0%, rgba(12,10,10,0.95) 62%, rgba(44,15,24,0.94) 100%)',
            }}
            className="pointer-events-auto flex h-[min(510px,calc(100svh-5rem))] w-[min(368px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-white/15 text-[var(--arch-ivory)] shadow-[0_28px_80px_-12px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            {/* Subtle top-edge warm specular line */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#e2b076]/45 to-transparent"
            />

            {/* Header */}
            <header className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <motion.div
                  layoutId="concierge-orb"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.15 }
                      : { type: 'spring', stiffness: 380, damping: 32, mass: 0.75 }
                  }
                >
                  <BotOrb3D size="sm" state={botState} interactive={false} />
                </motion.div>
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 className="text-sm font-medium tracking-wide text-[#f6f2eb]">
                    Ira Concierge
                  </h2>
                  <p className="text-[11px] text-[#e2b076]/80">
                    {isThinking ? 'Thinking…' : 'Studio knowledge'}
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.14 }}
                className="flex items-center gap-1"
              >
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    title="Start fresh"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label="Close concierge"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-colors hover:bg-white/15 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            </header>

            {/* Message Thread — fades in softly after shell morphs open */}
            <motion.div
              data-lenis-prevent
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(6px)', y: 8 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.26, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="no-scrollbar flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.role === 'user'
                        ? 'rounded-br-sm border border-[#c95672]/35 bg-[#6b1d2f]/70 text-[#fff6ea]'
                        : 'rounded-bl-sm border border-white/10 bg-white/[0.06] text-[#f2ede4]/92'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Inline section-jump actions */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) => (
                        <button
                          key={`${msg.id}-${action.targetId}`}
                          type="button"
                          onClick={() => handleActionJump(action.targetId)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e2b076]/40 bg-[#e2b076]/10 px-3 py-1 text-[11px] font-medium tracking-wide text-[#f0cfa0] transition-all hover:border-[#e2b076]/80 hover:bg-[#e2b076]/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
                        >
                          {action.label}
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Elegant breathing typing indicator */}
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  aria-label="Assistant is typing"
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-4 py-3"
                >
                  {[0, 1, 2].map((idx) => (
                    <motion.span
                      key={idx}
                      className="h-1.5 w-1.5 rounded-full bg-[#e2b076]"
                      animate={
                        prefersReducedMotion
                          ? { opacity: 0.65 }
                          : { opacity: [0.3, 1, 0.3], y: [0, -3, 0] }
                      }
                      transition={{
                        duration: 1.05,
                        delay: idx * 0.16,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </motion.div>
              )}

              <div ref={threadEndRef} />
            </motion.div>

            {/* Subtle contextual suggestion chips */}
            <AnimatePresence initial={false}>
              {activeFollowUps.length > 0 && (
                <motion.div
                  key={lastMessage.id}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2.5"
                >
                  {activeFollowUps.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void sendMessage(chip)}
                      className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] text-[#e8dfd1]/85 transition-all hover:border-[#e2b076]/55 hover:bg-white/[0.09] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
                    >
                      {chip}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-black/25 px-3 py-3"
            >
              <label htmlFor={inputId} className="sr-only">
                Ask Ira Space Architects
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask about projects, team, services…"
                autoComplete="off"
                className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[13px] text-[#f6f2eb] placeholder:text-white/38 transition-colors focus:border-[#e2b076]/65 focus:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isThinking}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#6b1d2f] text-[#fff6ea] shadow-md transition-all hover:bg-[#8a263d] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b076]"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        ) : (
          <motion.div
            key="concierge-trigger-wrap"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.78, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, filter: 'blur(8px)' }
            }
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative flex items-center gap-3"
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* 3D Interactive Bot Launcher — shares layoutId shell & orb with the open chat panel */}
            <motion.button
              ref={triggerRef}
              layoutId="concierge-shell"
              type="button"
              onClick={() => setIsOpen(true)}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocus={() => setIsHovered(true)}
              onBlur={() => setIsHovered(false)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.18 }
                  : { type: 'spring', stiffness: 360, damping: 32, mass: 0.78 }
              }
              style={{
                borderRadius: 999,
                transformOrigin: 'center center',
              }}
              aria-label="Open Ira Studio Concierge"
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="group relative flex h-[66px] w-[66px] cursor-pointer items-center justify-center border border-white/20 bg-[#0d0b0b]/80 shadow-[0_14px_40px_-8px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-colors hover:border-[#e2b076]/55 hover:bg-[#141010]/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2b076]"
            >
              <motion.div
                layoutId="concierge-orb"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : { type: 'spring', stiffness: 380, damping: 32, mass: 0.75 }
                }
              >
                <BotOrb3D size="md" state={botState} interactive />
              </motion.div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
