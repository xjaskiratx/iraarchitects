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

export const localProjects: Project[] = []

export const localJournalArticles: JournalArticle[] = []
