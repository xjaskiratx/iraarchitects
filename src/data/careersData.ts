export interface JobListing {
  id: string
  slug: string
  title: string
  department: 'Architecture' | 'Interiors' | 'Visualization' | 'Execution'
  location: string
  type: 'Full-Time' | 'Contract'
  experience: string
  compensation: string
  postedLabel: string
  summary: string
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
}

export const JOB_LISTINGS: JobListing[] = [
  {
    id: 'job-senior-architect',
    slug: 'senior-project-architect',
    title: 'Senior Project Architect',
    department: 'Architecture',
    location: 'Mumbai / Hybrid',
    type: 'Full-Time',
    experience: '6–9 Years',
    compensation: '₹18L – ₹28L / year',
    postedLabel: 'Posted 2 days ago',
    summary:
      'Lead ground-up luxury residential and boutique commercial commissions from concept articulation through tender drawings, vendor coordination, and site delivery.',
    responsibilities: [
      'Own architectural concept development, massing studies, and detailed working drawings for flagship projects.',
      'Coordinate closely with structural, MEP, facade, and landscape consultants to protect design intent.',
      'Conduct periodic site reviews to resolve detailing junctions and maintain finish quality.',
      'Mentor junior architects and lead internal design critiques alongside the founding partners.',
    ],
    requirements: [
      'B.Arch / M.Arch registered with the Council of Architecture (COA).',
      '6+ years of executed residential, villa, or high-end commercial architecture experience.',
      'Strong command of AutoCAD, Revit/Rhino, SketchUp, and Adobe Creative Suite.',
      'Refined eye for natural stone, timber, bronze, and lime-plaster detailing.',
    ],
    benefits: [
      'Performance-linked annual bonus & milestone recognition',
      'Annual study retreat & design exhibition stipend',
      'Flexible studio-first hybrid schedule',
    ],
  },
  {
    id: 'job-interior-lead',
    slug: 'interior-design-lead',
    title: 'Interior Design Lead',
    department: 'Interiors',
    location: 'Mumbai / On-Site',
    type: 'Full-Time',
    experience: '4–7 Years',
    compensation: '₹12L – ₹20L / year',
    postedLabel: 'Posted 5 days ago',
    summary:
      'Shape cohesive luxury residential interiors—orchestrating material palettes, custom millwork, lighting layers, art curation, and furniture sourcing from brief to styling.',
    responsibilities: [
      'Develop spatial narratives, mood boards, FF&E schedules, and bespoke joinery packages.',
      'Present concepts and physical material trays directly to private clients and stakeholders.',
      'Collaborate with artisans, stone suppliers, and lighting designers during fabrication.',
      'Lead final site styling and handover walkthroughs for completed residences.',
    ],
    requirements: [
      'Degree or diploma in Interior Design or Interior Architecture.',
      'Portfolio demonstrating completed luxury residences, penthouses, or hospitality spaces.',
      'Fluency in AutoCAD, SketchUp, V-Ray/Enscape, and presentation tooling.',
      'Excellent client communication and vendor negotiation skills.',
    ],
    benefits: [
      'Direct mentorship from Co-Founder & Design Director',
      'Paid travel across active project cities (Goa, Alibaug, Bengaluru, Delhi)',
      'Comprehensive health insurance & studio wellness days',
    ],
  },
  {
    id: 'job-3d-visualizer',
    slug: '3d-visualization-artist',
    title: '3D Visualization Artist',
    department: 'Visualization',
    location: 'Remote / India',
    type: 'Full-Time',
    experience: '2–5 Years',
    compensation: '₹8L – ₹14L / year',
    postedLabel: 'Posted 1 week ago',
    summary:
      'Craft atmospheric, photorealistic still imagery and walkthrough studies that communicate light, materiality, and architectural proportion before a single brick is laid.',
    responsibilities: [
      'Translate CAD drawings, SketchUp/Rhino models, and material boards into photorealistic renders.',
      'Build accurate daylight and warm evening lighting setups matching the studio aesthetic.',
      'Iterate quickly on camera angles, textures, and furniture styling during design reviews.',
      'Maintain and expand the studio’s curated PBR material and furniture asset library.',
    ],
    requirements: [
      'Proven architectural visualization portfolio featuring residential exteriors and interiors.',
      'Deep proficiency in 3ds Max with Corona or V-Ray, or Blender + Unreal/Twinmotion.',
      'Strong post-production eye in Photoshop (color grading, mood, restraint).',
      'Ability to read architectural plans, sections, and elevations accurately.',
    ],
    benefits: [
      'High-spec workstation / GPU allowance for remote work',
      'Predictable sprint scheduling with zero crunch culture',
      'Creative credit on published press and portfolio features',
    ],
  },
  {
    id: 'job-site-engineer',
    slug: 'site-supervision-engineer',
    title: 'Site Supervision Engineer',
    department: 'Execution',
    location: 'Mumbai & Alibaug',
    type: 'Full-Time',
    experience: '3–6 Years',
    compensation: '₹7L – ₹12L / year',
    postedLabel: 'Posted 1 week ago',
    summary:
      'Ensure architectural and interior drawings translate seamlessly on site—managing contractor quality, material checks, timelines, and weekly execution reports.',
    responsibilities: [
      'Verify on-site civil, MEP, carpentry, marble, and lighting execution against GFC drawings.',
      'Coordinate contractor schedules, snag lists, and sample approvals with project architects.',
      'Prepare crisp weekly site progress logs with annotated photographs and action items.',
      'Enforce workmanship standards and material protection through handover.',
    ],
    requirements: [
      'B.E./B.Tech in Civil Engineering or Diploma with strong luxury interior site experience.',
      'Minimum 3 years supervising high-finish residential or commercial turnkey sites.',
      'Working knowledge of AutoCAD drawing reading and BOQ verification.',
      'Proactive, detail-oriented communication with contractors and clients.',
    ],
    benefits: [
      'Site travel & inter-city project allowances',
      'Hands-on exposure to flagship turnkey builds',
      'Annual health cover and paid leave',
    ],
  },
  {
    id: 'job-junior-architect',
    slug: 'junior-architectural-designer',
    title: 'Junior Architectural Designer',
    department: 'Architecture',
    location: 'Mumbai / Studio',
    type: 'Full-Time',
    experience: '0–2 Years',
    compensation: '₹4.5L – ₹7L / year',
    postedLabel: 'Posted 2 weeks ago',
    summary:
      'Join a tight-knit studio team supporting research, spatial diagrams, physical/digital study models, technical drawings, and curated client presentations.',
    responsibilities: [
      'Assist senior architects with schematic layouts, elevation studies, and detail drafting.',
      'Curate material samples, vendor catalogues, and presentation decks for client meetings.',
      'Support site measurements, as-built surveys, and documentation photography.',
      'Contribute fresh conceptual thinking across residential and commercial competitions.',
    ],
    requirements: [
      'Recent B.Arch graduate (or 1–2 years studio experience) with a thoughtful portfolio.',
      'Proficiency in AutoCAD, SketchUp/Rhino, and Adobe InDesign/Photoshop.',
      'Curiosity about craft, proportion, materiality, and lighting.',
      'Strong collaborative attitude and willingness to learn on active sites.',
    ],
    benefits: [
      'Accelerated learning across design and live site execution',
      'Structured quarterly portfolio & growth reviews',
      'Warm, collaborative studio culture with regular site visits',
    ],
  },
]
