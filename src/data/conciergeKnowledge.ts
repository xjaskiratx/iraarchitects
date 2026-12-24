import { localProjects, roomShowcaseItems } from '@/data/studioData'

export interface ConciergeAction {
  label: string
  targetId: string
}

export interface ConciergeReply {
  text: string
  actions?: ConciergeAction[]
  followUps?: string[]
  topic?: string
}

export interface ConversationState {
  lastProjectSlug?: string
  lastTopic?: string
  lastPerson?: 'keshav' | 'sakshi'
  lastService?: string
}

interface StudioServiceInfo {
  key: string
  name: string
  summary: string
  detail: string
}

interface StudioAwardInfo {
  publication: string
  year: string
  title: string
}

const STUDIO_FOUNDERS = {
  keshav: {
    name: 'Keshav Gupta',
    role: 'Principal Architect & Co-Founder',
    summary:
      'Leads architectural direction for 10+ years, shaping daylight, raw stone, and timber across residences and cultural spaces.',
  },
  sakshi: {
    name: 'Sakshi Gupta',
    role: 'Design Director & Co-Founder',
    summary:
      'Directs interior architecture and material curation—focusing on bespoke joinery, natural patinas, and calm spatial proportion.',
  },
}

const STUDIO_STATS = {
  spaces: '48+ completed spaces',
  years: '12 years of practice',
  area: '140K sq. ft. crafted',
}

const STUDIO_AWARDS: StudioAwardInfo[] = [
  { publication: 'Architectural Digest', year: '2025', title: 'AD100 — Emerging Architecture & Interiors' },
  { publication: 'Elle Decor India', year: '2024', title: 'Best Residential Spatial Design' },
  { publication: 'Wallpaper*', year: '2024', title: 'Architects’ Directory Feature' },
  { publication: 'IIA National Awards', year: '2023', title: 'Commendation — Material Craftsmanship' },
]

const STUDIO_SERVICES: StudioServiceInfo[] = [
  {
    key: 'interiors',
    name: 'Interiors',
    summary: 'Spatial planning, concealed storage, warm timber ceilings, and calm indoor-outdoor living.',
    detail: 'From living pavilions and courtyards to serene private suites.',
  },
  {
    key: 'lighting',
    name: 'Lighting',
    summary: 'Architectural lighting with warm-dimming coves, concealed linear channels, and layered mood glow.',
    detail: 'Designed to sculpt ceiling geometry without glare from dusk to night.',
  },
  {
    key: 'furniture',
    name: 'Furniture',
    summary: 'Bespoke solid oak millwork, sculptural seating, and flush-integrated kitchen cabinetry.',
    detail: 'Crafted specifically to match each room’s exact scale and material palette.',
  },
  {
    key: 'marble',
    name: 'Marble',
    summary: 'Book-matched travertine, quarry-sourced marble, and precision-mitered stone fabrication.',
    detail: 'Finished with matte sealants that preserve natural veining and patina.',
  },
]

const BUDGET_TIERS = ['₹15L – ₹30L', '₹30L – ₹60L', '₹60L – ₹1Cr', '₹1Cr – ₹2.5Cr', '₹2.5Cr+']

export const INITIAL_SUGGESTIONS: string[] = [
  'Our projects',
  'Meet the founders',
  'Services we offer',
  'Start a project',
]

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s₹+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasAny(q: string, words: string[]): boolean {
  return words.some((w) => q.includes(w))
}

const GENERIC_PROJECT_WORDS = new Set(['house', 'villa', 'stone', 'space', 'the', 'and'])

function hasWord(q: string, word: string): boolean {
  return new RegExp(`\\b${word}\\b`, 'i').test(q)
}

function findProject(q: string) {
  return localProjects.find((p) => {
    const city = p.location.split(',')[0].toLowerCase()
    const titleWords = p.title
      .toLowerCase()
      .split(' ')
      .filter((w) => w.length > 3 && !GENERIC_PROJECT_WORDS.has(w))
    return (
      q.includes(p.title.toLowerCase()) ||
      q.includes(p.slug.replace('-', ' ')) ||
      hasWord(q, city) ||
      titleWords.some((w) => hasWord(q, w))
    )
  })
}

function findRoom(q: string) {
  return roomShowcaseItems.find(
    (r) =>
      q.includes(r.roomName.toLowerCase()) ||
      (r.roomName === 'Culinary Atelier' && hasAny(q, ['kitchen', 'culinary', 'island'])) ||
      (r.roomName === 'Primary Suite' && hasAny(q, ['bedroom', 'suite'])) ||
      (r.roomName === 'Courtyard Dining' && hasAny(q, ['dining'])) ||
      (r.roomName === 'Reading Lounge' && hasAny(q, ['reading', 'lounge', 'library']))
  )
}

function findService(q: string) {
  return STUDIO_SERVICES.find((s) => {
    if (q.includes(s.key)) return true
    if (s.key === 'furniture' && hasAny(q, ['joinery', 'millwork', 'cabinet', 'sofa', 'table', 'wood'])) {
      return true
    }
    if (s.key === 'marble' && hasAny(q, ['stone', 'travertine', 'granite', 'slab'])) return true
    if (s.key === 'lighting' && hasAny(q, ['light', 'lamp', 'cove', 'illumination'])) return true
    if (s.key === 'interiors' && hasAny(q, ['interior', 'room', 'decor'])) return true
    return false
  })
}

function formatProjectReply(project: (typeof localProjects)[number]): ConciergeReply {
  return {
    text: `${project.title} (${project.location}, ${project.year}) is a ${project.category.toLowerCase()} work. ${project.summary}`,
    actions: [{ label: 'View Built Spaces', targetId: 'projects' }],
    followUps: ['Similar projects', 'Who leads design?', 'Start a project'],
    topic: 'project',
  }
}

export function generateConciergeReply(
  rawInput: string,
  state: ConversationState
): { reply: ConciergeReply; nextState: ConversationState } {
  const q = normalize(rawInput)
  const nextState: ConversationState = { ...state }

  // Greetings
  if (/^(hi|hello|hey|namaste|good morning|good evening|yo|sup)\b/.test(q) && q.length < 28) {
    return {
      reply: {
        text: 'Welcome to Ira Space Architects. I can walk you through our projects, founders, services, or help begin a brief.',
        followUps: INITIAL_SUGGESTIONS,
        topic: 'greeting',
      },
      nextState,
    }
  }

  // Gratitude / Closing
  if (hasAny(q, ['thank', 'thanks', 'appreciate', 'awesome', 'great', 'nice', 'bye', 'goodbye'])) {
    return {
      reply: {
        text: 'Glad to help. Feel free to ask anytime—or leave your brief in our inquiry form whenever you’re ready.',
        actions: [{ label: 'Open Inquiry Form', targetId: 'contact' }],
        followUps: ['Our projects', 'Services we offer'],
        topic: 'closing',
      },
      nextState,
    }
  }

  // Specific project match (by name or city)
  const matchedProject = findProject(q)
  if (matchedProject) {
    nextState.lastProjectSlug = matchedProject.slug
    nextState.lastTopic = 'project'
    return {
      reply: formatProjectReply(matchedProject),
      nextState,
    }
  }

  // Specific person match
  if (hasAny(q, ['keshav', 'principal']) && !q.includes('sakshi')) {
    nextState.lastPerson = 'keshav'
    nextState.lastTopic = 'person'
    return {
      reply: {
        text: `${STUDIO_FOUNDERS.keshav.name} — ${STUDIO_FOUNDERS.keshav.role}. ${STUDIO_FOUNDERS.keshav.summary}`,
        actions: [{ label: 'Meet the Founders', targetId: 'rooms' }],
        followUps: ['About Sakshi Gupta', 'Awards & press', 'Our projects'],
        topic: 'person',
      },
      nextState,
    }
  }

  if (hasAny(q, ['sakshi', 'design director']) && !q.includes('keshav')) {
    nextState.lastPerson = 'sakshi'
    nextState.lastTopic = 'person'
    return {
      reply: {
        text: `${STUDIO_FOUNDERS.sakshi.name} — ${STUDIO_FOUNDERS.sakshi.role}. ${STUDIO_FOUNDERS.sakshi.summary}`,
        actions: [{ label: 'Meet the Founders', targetId: 'rooms' }],
        followUps: ['About Keshav Gupta', 'Services we offer', 'Our projects'],
        topic: 'person',
      },
      nextState,
    }
  }

  // Team / founders general
  if (hasAny(q, ['founder', 'team', 'people', 'architect', 'who runs', 'owner', 'behind', 'studio']) || hasWord(q, 'ira')) {
    if (hasAny(q, ['award', 'recognition', 'press', 'magazine', 'ad100', 'elle', 'wallpaper'])) {
      nextState.lastTopic = 'awards'
      return {
        reply: {
          text: `Recent honors include AD100 (2025), Elle Decor India (2024), Wallpaper* (2024), and an IIA National Award (2023) for material craftsmanship.`,
          actions: [{ label: 'View Recognition', targetId: 'stats' }],
          followUps: ['Studio numbers', 'Our projects'],
          topic: 'awards',
        },
        nextState,
      }
    }

    nextState.lastTopic = 'team'
    return {
      reply: {
        text: `Ira Space Architects is co-founded by ${STUDIO_FOUNDERS.keshav.name} (Principal Architect) and ${STUDIO_FOUNDERS.sakshi.name} (Design Director), uniting architecture, interiors, and craft.`,
        actions: [{ label: 'Meet the Founders', targetId: 'rooms' }],
        followUps: ['About Keshav Gupta', 'About Sakshi Gupta', 'Awards & press'],
        topic: 'team',
      },
      nextState,
    }
  }

  // Awards & recognition
  if (hasAny(q, ['award', 'prize', 'press', 'magazine', 'ad100', 'elle', 'wallpaper', 'iia', 'recognition', 'honor', 'honour'])) {
    nextState.lastTopic = 'awards'
    return {
      reply: {
        text: `Featured in ${STUDIO_AWARDS.map((a) => `${a.publication} (${a.year})`).join(', ')}.`,
        actions: [{ label: 'See Awards', targetId: 'stats' }],
        followUps: ['Studio numbers', 'Our projects'],
        topic: 'awards',
      },
      nextState,
    }
  }

  // Stats / experience / numbers
  if (hasAny(q, ['stat', 'number', 'how many', 'experience', 'year', 'sq ft', 'sqft', 'area', 'size', 'completed'])) {
    nextState.lastTopic = 'stats'
    return {
      reply: {
        text: `Over ${STUDIO_STATS.years}, the studio has delivered ${STUDIO_STATS.spaces} spanning ${STUDIO_STATS.area} across India.`,
        actions: [{ label: 'View Studio Figures', targetId: 'stats' }],
        followUps: ['Awards & press', 'Our projects'],
        topic: 'stats',
      },
      nextState,
    }
  }

  // Budget / pricing / cost
  if (hasAny(q, ['budget', 'price', 'cost', 'fee', 'quote', 'charge', 'rate', 'expensive', 'lakh', 'crore'])) {
    nextState.lastTopic = 'contact'
    return {
      reply: {
        text: `We tailor scopes across ${BUDGET_TIERS.join(', ')}. Share your site, area, and timeline in our form for a tailored consultation.`,
        actions: [{ label: 'Open Inquiry Form', targetId: 'contact' }],
        followUps: ['Services we offer', 'Residential work'],
        topic: 'contact',
      },
      nextState,
    }
  }

  // Contact / consultation / booking / start project
  if (hasAny(q, ['contact', 'book', 'consult', 'hire', 'start', 'call', 'email', 'phone', 'whatsapp', 'inquiry', 'enquiry', 'reach', 'brief'])) {
    nextState.lastTopic = 'contact'
    return {
      reply: {
        text: `Share your name, contact details, project type, and approximate budget below—our studio will connect with you directly.`,
        actions: [{ label: 'Open Inquiry Form', targetId: 'contact' }],
        followUps: ['Budget ranges', 'Services we offer'],
        topic: 'contact',
      },
      nextState,
    }
  }

  // Specific service match
  const matchedService = findService(q)
  if (matchedService) {
    nextState.lastService = matchedService.key
    nextState.lastTopic = 'service'
    return {
      reply: {
        text: `${matchedService.name}: ${matchedService.summary} ${matchedService.detail}`,
        actions: [{ label: 'Explore Services', targetId: 'services' }],
        followUps: ['All services', 'Start a project'],
        topic: 'service',
      },
      nextState,
    }
  }

  // All services overview
  if (hasAny(q, ['service', 'offer', 'do you do', 'capability', 'scope', 'help with', 'specialize', 'specialise'])) {
    nextState.lastTopic = 'services'
    return {
      reply: {
        text: `Alongside full architectural design, we craft bespoke Interiors, Lighting, Furniture, and quarry-sourced Marble—handled end to end.`,
        actions: [{ label: 'Explore Services', targetId: 'services' }],
        followUps: ['Lighting details', 'Marble & stone', 'Bespoke furniture'],
        topic: 'services',
      },
      nextState,
    }
  }

  // Specific room highlight
  const matchedRoom = findRoom(q)
  if (matchedRoom) {
    nextState.lastTopic = 'room'
    return {
      reply: {
        text: `${matchedRoom.roomName} (${matchedRoom.projectName}, ${matchedRoom.location}): ${matchedRoom.description}`,
        actions: [{ label: 'View Built Spaces', targetId: 'projects' }],
        followUps: ['Our projects', 'Services we offer'],
        topic: 'room',
      },
      nextState,
    }
  }

  // Category-filtered projects
  if (hasAny(q, ['residential', 'home', 'house', 'villa', 'apartment'])) {
    nextState.lastTopic = 'projects'
    const res = localProjects.filter((p) => p.category === 'Residential')
    return {
      reply: {
        text: `Our residential portfolio includes ${res.map((p) => `${p.title} (${p.location.split(',')[0]})`).join(', ')}.`,
        actions: [{ label: 'View Built Spaces', targetId: 'projects' }],
        followUps: ['Courtyard Pavilion', 'The Veranda House', 'Villa Horizon'],
        topic: 'projects',
      },
      nextState,
    }
  }

  if (hasAny(q, ['commercial', 'office', 'workspace', 'studio space'])) {
    nextState.lastProjectSlug = 'monolith-atelier'
    nextState.lastTopic = 'project'
    const proj = localProjects.find((p) => p.slug === 'monolith-atelier')!
    return {
      reply: formatProjectReply(proj),
      nextState,
    }
  }

  if (hasAny(q, ['hospitality', 'hotel', 'retreat', 'resort'])) {
    nextState.lastProjectSlug = 'casa-serena'
    nextState.lastTopic = 'project'
    const proj = localProjects.find((p) => p.slug === 'casa-serena')!
    return {
      reply: formatProjectReply(proj),
      nextState,
    }
  }

  // All projects overview / similar
  if (hasAny(q, ['project', 'portfolio', 'built', 'similar', 'showcase']) || hasWord(q, 'work') || hasWord(q, 'spaces')) {
    nextState.lastTopic = 'projects'
    const list = localProjects.map((p) => p.title).join(', ')
    return {
      reply: {
        text: `Our featured works span six signature projects: ${list}. Ask about any one or filter by home, commercial, or hospitality.`,
        actions: [{ label: 'View Built Spaces', targetId: 'projects' }],
        followUps: ['Courtyard Pavilion', 'Stone Sanctuary', 'Casa Serena'],
        topic: 'projects',
      },
      nextState,
    }
  }

  // Locations / cities
  if (hasAny(q, ['where', 'location', 'city', 'cities', 'based', 'india', 'office'])) {
    nextState.lastTopic = 'location'
    return {
      reply: {
        text: `Our built work spans Alibaug, Bengaluru, Goa, New Delhi, Mumbai, and Udaipur—taking commissions across India.`,
        actions: [{ label: 'Open Inquiry Form', targetId: 'contact' }],
        followUps: ['Our projects', 'Start a project'],
        topic: 'location',
      },
      nextState,
    }
  }

  // Contextual follow-up ("tell me more", "details", "who")
  if (hasAny(q, ['more', 'detail', 'explain', 'elaborate', 'else'])) {
    if (state.lastProjectSlug) {
      const p = localProjects.find((item) => item.slug === state.lastProjectSlug)
      if (p) {
        return {
          reply: {
            text: `${p.title} balances regional craft with modern geometry. Open it in Built Spaces to explore all four gallery views.`,
            actions: [{ label: 'Open Built Spaces', targetId: 'projects' }],
            followUps: ['Start a project', 'Other projects'],
            topic: 'project',
          },
          nextState,
        }
      }
    }
    if (state.lastService) {
      const s = STUDIO_SERVICES.find((item) => item.key === state.lastService)
      if (s) {
        return {
          reply: {
            text: `Every ${s.name.toLowerCase()} commission covers sourcing, shop drawings, installation, and final finishing in-house.`,
            actions: [{ label: 'Explore Services', targetId: 'services' }],
            followUps: ['Start a project', 'Budget ranges'],
            topic: 'service',
          },
          nextState,
        }
      }
    }
  }

  // Website / credits / tech
  if (hasAny(q, ['who made', 'developer', 'jsx', 'website', 'built this'])) {
    return {
      reply: {
        text: `This experience was designed and engineered by JSX Studios for Ira Space Architects.`,
        followUps: ['Our projects', 'Meet the founders'],
        topic: 'credits',
      },
      nextState,
    }
  }

  // Material / philosophy
  if (hasAny(q, ['material', 'philosophy', 'style', 'aesthetic', 'design', 'timber', 'concrete', 'brass', 'lime'])) {
    return {
      reply: {
        text: `We work with tactile honesty—travertine, basalt, lime plaster, warm teak, brushed brass, and diffused daylight shaped for quiet longevity.`,
        actions: [{ label: 'Explore Services', targetId: 'services' }],
        followUps: ['Marble & stone', 'Our projects', 'Meet the founders'],
        topic: 'philosophy',
      },
      nextState,
    }
  }

  // Graceful, concise fallback
  return {
    reply: {
      text: `I can share details on our projects, founders (Keshav & Sakshi Gupta), awards, bespoke services, or help start a brief. What would you like to explore?`,
      followUps: INITIAL_SUGGESTIONS,
      topic: 'fallback',
    },
    nextState,
  }
}

export async function askConcierge(
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[],
  state: ConversationState
): Promise<{ reply: ConciergeReply; nextState: ConversationState }> {
  const apiUrl = import.meta.env.VITE_CONCIERGE_API_URL as string | undefined

  if (apiUrl) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, state }),
      })
      if (response.ok) {
        const data = (await response.json()) as {
          text?: string
          actions?: ConciergeAction[]
          followUps?: string[]
        }
        if (data.text) {
          return {
            reply: {
              text: data.text,
              actions: data.actions,
              followUps: data.followUps,
            },
            nextState: state,
          }
        }
      }
    } catch {
      // Gracefully fall back to the built-in studio knowledge engine
    }
  }

  return generateConciergeReply(message, state)
}
