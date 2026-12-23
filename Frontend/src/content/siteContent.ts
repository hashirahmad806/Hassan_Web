import type {
  DoctorProfile,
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

export const ctaContent = {
  heading: 'Let’s talk about your smile.',
  buttonLabel: 'Book Consultation',
} as const;

export const galleryCategories = [
  'All Cases',
  'Full smile makeover',
  'Veneers',
  'Implants',
  'Tooth repair',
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
    title: 'Rebuilding a full set of worn teeth',
    category: 'Full smile makeover',
    challenge:
      'Heavily worn teeth had made the bite lower, tired the jaw and changed the balance of the face.',
    solution:
      'The new bite was planned with a digital mock-up and the teeth were rebuilt with layered ceramic.',
    result: 'The bite is back at its natural height and the smile looks balanced again.',
    beforeAlt: 'Badly worn teeth and a collapsed bite',
    afterAlt: 'Smile after the worn teeth were rebuilt',
  },
  {
    id: 'case-042',
    caseNumber: 'Case 042',
    title: 'Complete Smile Design',
    category: 'Veneers',
    challenge: 'Uneven, discoloured front teeth made the patient less confident at work.',
    solution:
      'Very thin porcelain veneers were fixed to the upper front teeth, with little change to the teeth underneath.',
    result: 'An even, brighter smile that suits the face.',
    beforeAlt: 'Smile before the veneers',
    afterAlt: 'Smile after porcelain veneers',
  },
  {
    id: 'case-089',
    caseNumber: 'Case 089',
    title: 'Brighter teeth without drilling',
    category: 'Tooth repair',
    challenge:
      'Deep stains and tiny cracks in the enamel made the teeth look older than they were.',
    solution:
      'In-clinic whitening, then a thin resin to seal the small cracks. No healthy tooth was removed.',
    result: 'Lighter, smoother teeth with a natural shine.',
    beforeAlt: 'Stained teeth with small cracks',
    afterAlt: 'Teeth after whitening and sealing',
  },
  {
    id: 'case-112',
    caseNumber: 'Case 112',
    title: 'Replacing one front tooth',
    category: 'Implants',
    challenge:
      'A missing front tooth, with some gum lost around it, in the part of the smile people see most.',
    solution:
      'A titanium implant was placed, the gum was built up, and a custom ceramic tooth was fitted on top.',
    result: 'The new tooth works like the others and blends in with them.',
    beforeAlt: 'Smile with a missing front tooth',
    afterAlt: 'Smile after the implant was fitted',
  },
  {
    id: 'case-135',
    caseNumber: 'Case 135',
    title: 'Saving a broken back tooth',
    category: 'Tooth repair',
    challenge: 'A back tooth with old fillings had broken down and was at risk of being lost.',
    solution: 'The tooth was rebuilt and covered with a custom-made ceramic onlay.',
    result: 'The tooth is strong enough to chew on, and the repair is hard to see.',
    beforeAlt: 'Broken back tooth with decay',
    afterAlt: 'Back tooth after a ceramic onlay',
  },
];

/** Where the clinic is, until the contact form in the dashboard is filled in. */
export const clinicLocation = {
  name: 'ASH Aesthetics, 2nd Floor, GS Tower',
  address: 'University Road, Peshawar, Pakistan',
  mapsUrl: 'https://maps.google.com/?q=ASH+Aesthetics+GS+Tower+Peshawar',
};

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
