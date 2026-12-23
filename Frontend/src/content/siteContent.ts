import type {
  DoctorProfile,
  JourneyStep,
  NavigationItem,
  NavLink,
  Treatment,
} from '@/types';

export const siteConfig = {
  name: 'Dr. Hassan',
  tagline: 'Excellence in Smile Design',
  phone: '+92 334 9295638',
  whatsapp: '+92 334 9295638',
  whatsappMessage:
    'Hello Dr. Hassan, I would like to inquire about booking a consultation at your clinic.',
  email: 'hassandent18@gmail.com',
  address: 'ASH Aesthetics, 2nd Floor, GS Tower, Peshawar',
  copyright: '© 2026 Dr. Hassan. Excellence in Aesthetic Care.',
  socials: {
    linkedin:
      'https://www.linkedin.com/in/muhammad-hassan-bds-13b85a1b7?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app',
    facebook: 'https://www.facebook.com/people/Dr-Hassan/100095052914472/',
    instagram: 'https://www.instagram.com/im.hassanbds/?hl=en',
  },
} as const;

export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Research', href: '/research' },
  { label: 'Journal', href: '/journal' },
  { label: 'Contact', href: '/contact' },
];

export const mainNavItems: NavigationItem[] = [
  {
    id: 'home',
    label: 'Home',
    href: '/',
    type: 'link',
  },
  {
    id: 'about',
    label: 'About',
    href: '/about',
    type: 'dropdown',
    dropdownItems: [
      {
        label: 'Meet Dr. Hassan',
        href: '/about#meet-dr-hassan',
        description: 'Lead Aesthetic Dental Surgeon & Founder',
      },
      {
        label: 'Credentials & Training',
        href: '/about#credentials',
        description: 'Degrees, training and memberships',
      },
      {
        label: 'Ash Aesthetics — The Clinic',
        href: '/about#clinic',
        description: 'State-of-the-art clinical sanctuary in Peshawar',
      },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    href: '/services',
    type: 'mega',
  },
  {
    id: 'research',
    label: 'Research',
    href: '/research',
    type: 'link',
  },
  {
    id: 'journal',
    label: 'Journal',
    href: '/journal',
    type: 'link',
  },
  {
    id: 'contact',
    label: 'Contact',
    href: '/contact',
    type: 'link',
  },
];

export const heroContent = {
  label: '3 Years of Excellence in Smile Design',
  heading: '3 Years of Precision,',
  headingAccent: 'Artistry & Transformation',
  description:
    'Every smile is crafted with precision and purpose, thoughtfully shaped around your anatomy, character, and natural expression, creating a result that feels uniquely and unmistakably yours.',
  primaryCta: 'Book Consultation',
  secondaryCta: 'Call',
} as const;

export const doctorProfile: DoctorProfile = {
  name: 'Dr. Hassan',
  title: 'Dentist',
  rating: 5,
  experienceLabel: '3+ YEARS EXPERIENCE',
  quote: '"Every smile I craft is a signature — a permanent mark of artistry and care."',
  imageAlt: 'Editorial portrait of Dr. Hassan in a luxury clinical setting.',
};

export const auraStandard = [
  {
    icon: 'brush',
    title: 'Precision Artistry',
    description: 'Meticulous attention to every micro-detail, ensuring a masterpiece of design.',
  },
  {
    icon: 'verified',
    title: 'Surgical Excellence',
    description: 'Mastery in technique yielding seamless, minimally invasive procedures.',
  },
  {
    icon: 'spa',
    title: 'Patient Sanctuary',
    description: 'An atmosphere of tranquility crafted to elevate your clinical experience.',
  },
  {
    icon: 'nature',
    title: 'Innate Naturalism',
    description: 'Restorations that harmoniously blend with your inherent facial aesthetics.',
  },
];

export const treatments: Treatment[] = [
  {
    id: 'cosmetic',
    title: 'Cosmetic Dentistry',
    description:
      'Veneers, whitening, and complete smile makeovers tailored to your unique facial structure.',
  },
  {
    id: 'implants',
    title: 'Dental Implants',
    description: 'Permanent, natural-looking tooth replacement.',
  },
  {
    id: 'orthodontics',
    title: 'Orthodontics',
    description: 'Discreet alignment for a balanced smile.',
  },
  {
    id: 'general',
    title: 'General Care',
    description: 'Preventative and restorative care for lasting oral health.',
  },
];

export const aboutContent = {
  label: 'The Clinician · Founder',
  heading: 'Dr. Hassan Salman',
  headingAccent: 'BDS, RDS · Aesthetic & Reconstructive Surgeon',
  paragraph1:
    'With dedicated clinical focus and precision craftsmanship, Dr. Hassan Salman has redefined aesthetic dentistry at ASH Aesthetics, Peshawar. His approach blends meticulous surgical precision with an artist’s eye for proportion and balance.',
  paragraph2:
    'Our sanctuary-like clinic is designed to provide an atmosphere of complete tranquility while delivering world-class dental solutions.',
  ctaLabel: 'Discover His Journey',
  stats: [
    { value: '3+', label: 'Years Expertise' },
  ],
  imageAlt: 'Photograph of Dr. Hassan Salman in clinical attire in his modern operatory suite.',
} as const;

export const journeyContent = {
  label: 'Patient Experience',
  heading: 'The Patient Journey',
  subheading:
    'A seamless progression from vision to reality, curated for your absolute peace of mind.',
  steps: [
    {
      step: 1,
      title: 'Consultation',
      description: 'In-depth analysis and understanding of your aesthetic aspirations.',
    },
    {
      step: 2,
      title: 'Design',
      description: 'Digital smile mapping and bespoke treatment plan formulation.',
    },
    {
      step: 3,
      title: 'Transformation',
      description: 'Precision execution of your personalized aesthetic protocol.',
    },
    {
      step: 4,
      title: 'Aftercare',
      description: 'Dedicated follow-up to ensure lasting brilliance and health.',
    },
  ] satisfies JourneyStep[],
} as const;

export const ctaContent = {
  heading: 'Let’s talk about your smile.',
  buttonLabel: 'Book Consultation',
} as const;

export const galleryCategories = [
  'All Cases',
  'Full Mouth Rehabilitation',
  'Biomimetic Restorations',
  'Anterior Aesthetics',
  'Implantology',
];

export interface CaseStudy {
  id: string;
  caseNumber: string;
  title: string;
  category: string;
  challenge: string;
  solution: string;
  result: string;
  beforeAlt: string;
  afterAlt: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'case-021',
    caseNumber: 'Case 021',
    title: 'Full Arch Functional & Aesthetic Rehabilitation',
    category: 'Full Mouth Rehabilitation',
    challenge:
      'Severe generalized attrition, reduced vertical dimension of occlusion, and chronic masticatory strain affecting overall facial proportions.',
    solution:
      'Complete digital mock-up, neuromuscular bite deprogramming, and full-arch layered ceramic restorations to restore natural biological contours.',
    result:
      'Harmonious facial aesthetics, restored vertical height, and a natural, radiantly confident smile with optimal biomechanics.',
    beforeAlt: 'Clinical photography showing severe tooth wear and collapsed bite',
    afterAlt:
      'Clinical photography showing completed full mouth aesthetic and functional reconstruction',
  },
  {
    id: 'case-042',
    caseNumber: 'Case 042',
    title: 'Complete Smile Design',
    category: 'Anterior Aesthetics',
    challenge:
      'Patient presented with noticeable asymmetry, uneven incisal edges, and discoloration that compromised their confidence in professional settings.',
    solution:
      'A conservative approach utilizing minimal-prep, ultra-thin porcelain veneers across the maxillary anterior segment to establish ideal proportions and shade harmony.',
    result:
      'A luminous, structurally sound restoration that perfectly balances with the patient’s facial architecture, delivering a natural and vibrant aesthetic.',
    beforeAlt: 'Close-up photography of patient smile before anterior aesthetic restoration',
    afterAlt: 'Close-up photography of patient smile after porcelain veneer restoration',
  },
  {
    id: 'case-089',
    caseNumber: 'Case 089',
    title: 'Conservative Rejuvenation',
    category: 'Biomimetic Restorations',
    challenge:
      'Deep intrinsic staining and micro-fractures in the enamel layer, resulting in a prematurely aged appearance of the dentition.',
    solution:
      'Targeted in-office laser whitening protocols followed by non-invasive resin infiltration to seal micro-defects without removing healthy tooth structure.',
    result:
      'Significant shade elevation and surface smoothing, restoring the youthful translucency and vibrance of the natural smile.',
    beforeAlt: 'Photography showing discolored and micro-fractured enamel',
    afterAlt: 'Photography showing whitened and rejuvenated smooth tooth surface',
  },
  {
    id: 'case-112',
    caseNumber: 'Case 112',
    title: 'Single Anterior Implant',
    category: 'Implantology',
    challenge:
      'Loss of a central incisor with accompanying soft tissue defects, requiring highly demanding aesthetic integration in the visible smile zone.',
    solution:
      'Precision placement of a titanium implant paired with meticulous soft tissue grafting, crowned with a custom-layered ceramic restoration to mimic natural optics.',
    result:
      'Flawless integration with adjacent dentition, restoring full function and achieving an undetectable margin at the gingival level.',
    beforeAlt: 'Dental photo showing missing central incisor',
    afterAlt: 'Dental photo showing completed implant restoration with natural gingival contour',
  },
  {
    id: 'case-135',
    caseNumber: 'Case 135',
    title: 'Biomimetic Ceramic Onlay & Structural Restoration',
    category: 'Biomimetic Restorations',
    challenge:
      'Extensive structural breakdown of posterior molar dentition from aged restorations, threatening tooth vitality and masticatory strength.',
    solution:
      'Biomimetic stress-reduced foundation combined with a custom-milled ceramic onlay meticulously replicating natural cuspal anatomy.',
    result:
      'Total anatomical preservation, reinforcement of natural tooth biomechanics, and invisible margin integration.',
    beforeAlt: 'Dental macro photograph of compromised molar with recurrent decay',
    afterAlt: 'Dental macro photograph of completed biomimetic ceramic onlay restoration',
  },
];

/** Where the clinic is, until the contact form in the dashboard is filled in. */
export const clinicLocation = {
  name: 'ASH Aesthetics, 2nd Floor, GS Tower',
  address: 'University Road, Peshawar, Pakistan',
  mapsUrl: 'https://maps.google.com/?q=ASH+Aesthetics+GS+Tower+Peshawar',
};

export const serviceOptions = [
  'General Consultation',
  'Cosmetic Dentistry',
  'Orthodontics',
  'Dental Implants',
  'Professional Whitening',
  'Oral Surgery',
];

export const clinicalExperiencesContent = {
  items: [
    {
      id: 'clinic',
      title: 'Inside the Treatment Room',
      description: 'Dr. Hassan talks from his treatment room, with a look around the clinic.',
    },
    {
      id: 'checkup',
      title: 'Preventive Care & Oral Hygiene',
      description: 'Dr. Hassan talks about cavities and looking after your teeth and gums.',
    },
    {
      id: 'treatment',
      title: 'Precision at the Chair',
      description: 'Careful, close-up work during treatment.',
    },
  ],
};
