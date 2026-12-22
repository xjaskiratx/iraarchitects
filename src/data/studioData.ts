import type { JournalArticle, MediaAsset, Project } from '@/types/architecture'

export interface RoomShowcaseItem {
  id: string
  number: string
  roomName: string
  projectName: string
  location: string
  description: string
  media: MediaAsset
}

export const roomShowcaseItems: RoomShowcaseItem[] = [
  {
    id: 'room-01',
    number: '01',
    roomName: 'Living Pavilion',
    projectName: 'Villa Horizon',
    location: 'Alibaug, India',
    description:
      'Double-height timber soffits and travertine floors frame the coastal horizon through floor-to-ceiling glazing.',
    media: {
      id: 'landscape-1',
      kind: 'image',
      src: '/media/images/landscape1.jpeg',
      alt: 'Living Pavilion with expansive glazing and warm timber ceiling',
      width: 1280,
      height: 913,
    },
  },
  {
    id: 'room-02',
    number: '02',
    roomName: 'Courtyard Dining',
    projectName: 'The Stone House',
    location: 'Bengaluru, India',
    description:
      'Natural daylight filters across lime-plastered walls and monolithic stone surfaces built for quiet gathering.',
    media: {
      id: 'landscape-2',
      kind: 'image',
      src: '/media/images/landscape2.jpeg',
      alt: 'Courtyard Dining room opening onto landscaped greenery',
      width: 1280,
      height: 913,
    },
  },
  {
    id: 'room-03',
    number: '03',
    roomName: 'Culinary Atelier',
    projectName: 'Residence 04',
    location: 'New Delhi, India',
    description:
      'Brushed brass, honed marble, and concealed millwork create a calm, functional sculptural centerpiece.',
    media: {
      id: 'landscape-3',
      kind: 'image',
      src: '/media/images/landscape3.jpeg',
      alt: 'Minimalist architectural kitchen with stone island and warm lighting',
      width: 1280,
      height: 852,
    },
  },
  {
    id: 'room-04',
    number: '04',
    roomName: 'Primary Suite',
    projectName: 'Casa Serena',
    location: 'Goa, India',
    description:
      'Low-slung teak joinery and linen drapery soften the geometry, opening directly onto a private veranda.',
    media: {
      id: 'landscape-4',
      kind: 'image',
      src: '/media/images/landscape4.jpeg',
      alt: 'Primary bedroom suite with warm timber details and natural light',
      width: 1280,
      height: 913,
    },
  },
  {
    id: 'room-05',
    number: '05',
    roomName: 'Reading Lounge',
    projectName: 'Monolith Loft',
    location: 'Mumbai, India',
    description:
      'Acoustic oak paneling and diffused evening lighting anchor an intimate space for reflection.',
    media: {
      id: 'landscape-5',
      kind: 'image',
      src: '/media/images/landscape5.jpeg',
      alt: 'Intimate architectural lounge with bespoke seating and soft evening light',
      width: 1280,
      height: 984,
    },
  },
]

export const localProjects: Project[] = [
  {
    id: 'proj-01',
    slug: 'courtyard-pavilion',
    title: 'Courtyard Pavilion',
    location: 'Alibaug, India',
    year: '2025',
    category: 'Residential',
    summary:
      'A coastal sanctuary organized around a shaded central water court, pairing board-formed concrete with locally quarried basalt.',
    heroMedia: {
      id: 'landscape-6',
      kind: 'image',
      src: '/media/images/landscape6.jpeg',
      alt: 'Courtyard Pavilion exterior and timber overhang',
      width: 1280,
      height: 984,
    },
    gallery: [],
    featured: true,
  },
  {
    id: 'proj-02',
    slug: 'monolith-atelier',
    title: 'Monolith Atelier',
    location: 'Bengaluru, India',
    year: '2024',
    category: 'Commercial',
    summary:
      'A quiet workspace carved from monolithic lime plaster and warm oak, designed to filter harsh afternoon sun into soft ambient light.',
    heroMedia: {
      id: 'landscape-7',
      kind: 'image',
      src: '/media/images/landscape7.jpeg',
      alt: 'Monolith Atelier sunlit interior gallery',
      width: 1280,
      height: 913,
    },
    gallery: [],
    featured: true,
  },
  {
    id: 'proj-03',
    slug: 'veranda-house',
    title: 'The Veranda House',
    location: 'Goa, India',
    year: '2024',
    category: 'Residential',
    summary:
      'Deep cantilevered verandas wrap a series of breathable living volumes, blurring the threshold between monsoon gardens and interior calm.',
    heroMedia: {
      id: 'landscape-8',
      kind: 'image',
      src: '/media/images/landscape8.jpeg',
      alt: 'The Veranda House open-plan living space',
      width: 1280,
      height: 800,
    },
    gallery: [],
    featured: true,
  },
  {
    id: 'proj-04',
    slug: 'stone-sanctuary',
    title: 'Stone Sanctuary',
    location: 'New Delhi, India',
    year: '2023',
    category: 'Interior',
    summary:
      'Honed travertine, brushed brass, and bespoke joinery compose an understated urban residence grounded in tactile stillness.',
    heroMedia: {
      id: 'landscape-9',
      kind: 'image',
      src: '/media/images/landscape9.jpeg',
      alt: 'Stone Sanctuary dining and living room',
      width: 1280,
      height: 853,
    },
    gallery: [],
    featured: true,
  },
  {
    id: 'proj-05',
    slug: 'villa-horizon',
    title: 'Villa Horizon',
    location: 'Mumbai, India',
    year: '2023',
    category: 'Residential',
    summary:
      'Double-height timber soffits and floor-to-ceiling glazing frame uninterrupted views of the Arabian Sea.',
    heroMedia: {
      id: 'landscape-1-proj',
      kind: 'image',
      src: '/media/images/landscape1.jpeg',
      alt: 'Villa Horizon living pavilion',
      width: 1280,
      height: 913,
    },
    gallery: [],
  },
  {
    id: 'proj-06',
    slug: 'casa-serena',
    title: 'Casa Serena',
    location: 'Udaipur, India',
    year: '2022',
    category: 'Hospitality',
    summary:
      'A boutique retreat of stepped sandstone terraces and tranquil reflecting pools overlooking the Aravalli hills.',
    heroMedia: {
      id: 'landscape-2-proj',
      kind: 'image',
      src: '/media/images/landscape2.jpeg',
      alt: 'Casa Serena courtyard dining',
      width: 1280,
      height: 913,
    },
    gallery: [],
  },
]

export const localJournalArticles: JournalArticle[] = []
