import type { DoctorProfile, NavigationItem, NavLink, Treatment } from '@/types';

export const siteConfig = {
  name: 'Dr. Hassan',
  tagline: 'Excellence in Smile Design',
  phone: '+92 334 9295638',
  whatsapp: '+92 334 9295638',
  whatsappMessage:
    'Hello Dr. Hassan, I would like to inquire about booking a consultation at your clinic.',
  email: 'hassandent18@gmail.com',
  address: 'ASH Aesthetics, 2nd Floor, GS Tower, Peshawar',
  copyright: '© 2026 Dr. Muhammad Hassan. General Dentist, Peshawar.',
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
        description: 'General Dentist, ASH Aesthetics',
      },
      {
        label: 'Credentials & Training',
        href: '/about#credentials',
        description: 'Degrees, training and memberships',
      },
      {
        label: 'Ash Aesthetics — The Clinic',
        href: '/about#clinic',
        description: 'Address and opening hours',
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
  heading: 'A healthy smile,',
  headingAccent: 'that still looks like you',
  description:
    'From a check-up to a new smile, Dr. Hassan looks after your teeth in Peshawar and explains every step before you decide.',
  primaryCta: 'Book Consultation',
  secondaryCta: 'Call',
} as const;

export const doctorProfile: DoctorProfile = {
  name: 'Dr. Hassan',
  title: 'General Dentist',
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
  label: 'Your dentist',
  heading: 'Dr. Muhammad Hassan',
  headingAccent: 'BDS, RDS · General Dentist, ASH Aesthetics',
  paragraph1:
    'Dr. Hassan treats everyday problems such as tooth decay and pain, and also improves how a smile looks.',
  paragraph2:
    'He keeps as much of your healthy tooth as he can, and tells you the steps and the cost before you decide.',
  ctaLabel: 'Meet Dr. Hassan',
  stats: [{ value: '3+', label: 'Years of experience' }],
  imageAlt: 'Dr. Hassan in his clinic',
} as const;

export const ctaContent = {
  heading: 'Let’s talk about your smile.',
  buttonLabel: 'Book Consultation',
} as const;

/** Where the clinic is, until the contact form in the dashboard is filled in. */
export const clinicLocation = {
  name: 'ASH Aesthetics, 2nd Floor, GS Tower',
  address:
    'Toll Plaza, adjacent to Ring Road, near Hayatabad, Achini Meira, Peshawar 25000, Pakistan',
  // The clinic's own listing on Google Maps, "ASH Aesthetics Peshawar"
  mapsUrl: 'https://www.google.com/maps?cid=326169054769329935',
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
