import type { SanityImage } from '@/lib/sanity/types';
import type { StatItem, TextItem } from './SiteContentProvider';

/** Built-in text of every page except the homepage. The client replaces it box by box in the dashboard. */

export interface JourneyItem extends TextItem {
  year?: string;
}
export interface PhotoItem {
  _key?: string;
  title: string;
  photo?: SanityImage;
}
export interface TreatmentItem extends TextItem {
  benefit?: string;
}
export interface TreatmentGroup {
  _key?: string;
  /** Address of the group on the page, such as /services#cosmetic. Saved groups use their key. */
  id?: string;
  title: string;
  subtitle?: string;
  indications?: string[];
  treatments?: TreatmentItem[];
}

const noPhoto = null as SanityImage | null;

const aboutPage = {
  photo: noPhoto,
  label: 'Meet the Founder',
  heading: 'A Legacy of Clinical Excellence.',
  paragraph1:
    'With dedicated clinical focus, Dr. Hassan has redefined aesthetic care, merging surgical precision with an artist’s touch to create transformative, natural results in a sanctuary of calm.',
  paragraph2:
    'His unwavering commitment to continuous education keeps him at the forefront of medical advancements, while his passion for mentoring junior surgeons ensures a legacy of excellence for generations to come.',
  // These lists stay empty, and hidden from visitors, until the doctor adds what he can prove
  distinctionsHeading: 'Professional distinctions',
  distinctions: [] as TextItem[],
  journeyHeading: 'My journey',
  journeyText: 'The steps that led to the clinic.',
  journey: [] as JourneyItem[],
  educationHeading: 'Education & training',
  education: [] as TextItem[],
  membershipsHeading: 'Memberships',
  memberships: [] as TextItem[],
  researchHeading: 'Published Research',
  researchText: 'Read the dental research papers Dr. Hassan has contributed to.',
  philosophyPhoto: noPhoto,
  philosophyLabel: 'Philosophy',
  philosophyHeading: 'Artistry Meets Medicine.',
  philosophyParagraph1:
    "True aesthetic excellence is not found in dramatic alteration, but in the subtle refinement of one's natural architecture. Our philosophy is rooted in the belief that every treatment must be approached with the precision of a surgeon and the vision of an artist.",
  philosophyParagraph2:
    'We eschew the sterile, clinical environments of the past, offering instead a restorative sanctuary. Here, advanced medical protocols are delivered within a space designed to calm the mind and elevate the spirit, ensuring that your journey is as refined as your results.',
};

const servicesPage = {
  heroLabel: 'Dental treatments · Dr. Hassan Salman',
  heroHeading: 'The Craft',
  heroHeadingAccent: 'of Dentistry',
  heroText:
    'From a check-up to implants and a new smile. See what each treatment involves and who it helps, then book when you are ready.',
  heroStats: [
    { value: '3+', label: 'Years of experience' },
  ] as StatItem[],
  heroPhotos: [
    { title: 'Porcelain Veneers' },
    { title: 'Dental Implants' },
    { title: 'Orthodontics' },
    { title: 'Preventative Care' },
  ] as PhotoItem[],
  standardsLabel: 'How we work',
  standardsHeading: 'Careful, planned treatment',
  standardsText:
    'Every treatment starts with a close look at your teeth and a plan you understand.',
  standards: [
    {
      title: 'Digital Smile Design',
      description:
        '3D images of your teeth and face help plan your new smile before any treatment begins.',
    },
    {
      title: 'Micro-Dentistry',
      description:
        'Working under a surgical microscope helps us keep more of your natural tooth.',
    },
  ] as TextItem[],
  pillarsLabel: 'Our standard of care',
  pillarsHeading: 'Four things we care about',
  pillarsText:
    'What you can expect from every treatment at the clinic.',
  pillars: [
    {
      title: 'Keeping your natural teeth',
      description:
        'We remove as little healthy tooth as possible.',
    },
    {
      title: 'Digital smile preview',
      description:
        'You see a 3D preview of your smile before any tooth is prepared.',
    },
    {
      title: 'Hand-layered ceramics',
      description:
        'Crowns and veneers are layered by hand to match the colour and shine of your own teeth.',
    },
    {
      title: 'Hospital-grade hygiene',
      description: 'Instruments are sterilised in a Class B autoclave and the treatment room is kept sterile.',
    },
  ] as TextItem[],
  treatmentGroups: [
    {
      id: 'restorative',
      title: 'Restorative Dentistry',
      subtitle: 'Repairing damaged teeth and replacing missing ones.',
      indications: ['Deep tooth decay', 'Missing teeth', 'Worn or broken teeth'],
      treatments: [
        {
          title: 'Dental Implants',
          description:
            'A small titanium post is placed in the jaw to act as a new tooth root. A custom-made tooth is then fixed on top.',
          benefit: 'Fills the gap and helps you chew comfortably again.',
        },
        {
          title: 'Porcelain Crowns',
          description:
            'A custom-made ceramic cap that covers and protects a badly damaged tooth. Its shade is matched to your other teeth.',
          benefit: 'Makes a weak tooth strong again and looks natural.',
        },
        {
          title: 'Root Canal Treatment',
          description:
            'Removes infection from inside a tooth and seals it, so the natural tooth can often be kept instead of taken out.',
          benefit: 'Treats the infection and keeps your own tooth.',
        },
      ],
    },
    {
      id: 'cosmetic',
      title: 'Cosmetic Enhancement',
      subtitle: 'Improving the shape, shade and balance of your smile.',
      indications: ['Stained or yellow teeth', 'Slightly uneven teeth', 'Gaps, chips or odd shapes'],
      treatments: [
        {
          title: 'Smile Design',
          description:
            'A plan for the shape, shade and proportion of your teeth, made to suit your face and discussed with you before treatment starts.',
          benefit: 'You see and agree the plan before any treatment begins.',
        },
        {
          title: 'Porcelain Veneers',
          description:
            'Thin, custom-made ceramic covers bonded to the front of your teeth to change their shape and colour.',
          benefit: 'Changes shape and colour together, and resists stains.',
        },
        {
          title: 'Professional Whitening',
          description:
            'A whitening treatment done by the dentist to lift stains from your natural teeth.',
          benefit: 'Brightens your own teeth without changing their shape.',
        },
      ],
    },
    {
      id: 'preventative',
      title: 'Preventative Care',
      subtitle: 'Keeping your teeth and gums healthy for longer.',
      indications: [
        'Regular check-ups',
        'Finding problems early',
        'Sore or bleeding gums',
      ],
      treatments: [
        {
          title: 'Comprehensive Exams',
          description:
            'A full check of your teeth and gums, with dental images and a check for signs of mouth cancer.',
          benefit: 'Problems found early are easier to treat.',
        },
        {
          title: 'Periodontal Therapy',
          description:
            'Deep cleaning above and below the gum line to treat gum disease and remove hard deposits.',
          benefit: 'Protects the gums and bone that hold your teeth.',
        },
      ],
    },
    {
      id: 'orthodontics',
      title: 'Orthodontics',
      subtitle: 'Straighter teeth and a balanced bite.',
      indications: ['Crowded or crooked teeth', 'Gaps between teeth', 'Bite problems'],
      treatments: [
        {
          title: 'Clear Aligners',
          description:
            'Removable, nearly invisible trays that move your teeth step by step. You change to a new set as your teeth move.',
          benefit: 'Easy to take out for eating, brushing and flossing.',
        },
      ],
    },
    {
      id: 'surgical',
      title: 'Oral Surgery',
      subtitle: 'Careful treatment when a tooth cannot be saved.',
      indications: ['Badly damaged teeth', 'Painful wisdom teeth', 'Preparation for implants'],
      treatments: [
        {
          title: 'Extractions',
          description:
            'Removal of a tooth that is too damaged to repair, with the area numbed first and clear advice for healing at home.',
          benefit: 'Ends pain and infection from a tooth that cannot be saved.',
        },
        {
          title: 'Surgical Procedures',
          description:
            'Minor surgery in the mouth, such as removing a tooth that has not come through properly or preparing the gum and bone.',
          benefit: 'Prepares the mouth for healing or for later treatment.',
        },
      ],
    },
  ] as TreatmentGroup[],
};

const researchPage = {
  label: 'Dr. Hassan · Research',
  heading: 'Research & Publications',
  text: 'Dental research Dr. Hassan has contributed to, with links to read each paper at its source.',
  authorName: 'Muhammad Hassan',
  publicationsHeading: 'Publications',
  postsHeading: 'Posts, talks & news',
  awardsHeading: 'Degrees & awards',
  contactHeading: 'Working on something similar?',
  contactText: 'Dr. Hassan welcomes questions about these papers and ideas for new research.',
  contactButton: 'Get in touch',
};

const galleryPage = {
  heroLabel: 'Smile gallery · Dr. Hassan',
  heroHeading: 'Where Art',
  heroHeadingAccent: 'Meets Dentistry',
  heroText:
    'See treatment cases and short videos from the clinic, with the problem, the treatment and the result explained in plain words.',
  heroStats: [
    { value: '4', label: 'Treatment areas' },
  ] as StatItem[],
  heroPhotos: [
    { title: 'Veneers' },
    { title: 'Orthodontics' },
    { title: 'Full Rehab' },
    { title: 'Smile Makeover' },
  ] as PhotoItem[],
  casesLabel: 'Treatment cases',
  casesHeading: 'Problems, treatments and results',
  casesText:
    'Choose a kind of treatment to see what was wrong, what was done and how it turned out.',
  approachHeading: 'How we approach each case',
  approachText:
    'We aim for a result that works well and looks natural, and we keep as much of the healthy tooth as we can.',
  reelsLabel: 'From the clinic',
  reelsHeading: 'Inside the clinic,',
  reelsHeadingAccent: 'on video',
  reelsText:
    'Step inside the clinic: short videos of care, advice and everyday work at the dental chair.',
  reviewsLabel: 'Patient reviews',
  reviewsHeading: 'What patients say',
  reviewsHeadingAccent: 'about their care',
  reviewsText:
    'In the words of people treated by Dr. Hassan.',
  bannerLabel: 'GS Tower, Peshawar',
  bannerHeading: 'Thinking about',
  bannerHeadingAccent: 'your own smile?',
  bannerText:
    'Book a consultation with Dr. Hassan Salman. He will look at your teeth, explain your options and answer your questions.',
  bannerPoints: [
    {
      title: 'Time with Dr. Hassan',
      description:
        'You talk with Dr. Hassan one to one, without being rushed.',
    },
    {
      title: 'Digital smile preview',
      description:
        'A 3D preview of your smile shows the planned result before treatment begins.',
    },
    {
      title: 'Keeping your natural teeth',
      description:
        'We remove as little healthy tooth as possible.',
    },
  ] as TextItem[],
};

const journalPage = {
  label: 'Dr. Hassan · Clinical Journal',
  heading: 'Knowledge, Artistry &',
  headingAccent: 'Perspectives',
  text: 'Practical advice on dental care and treatment, written by Dr. Hassan.',
};

const contactPage = {
  heroNote: 'Consultations in Peshawar',
  heroHeading: 'Book your visit',
  heroHeadingAccent: 'with Dr. Hassan',
  heroText:
    'Fill in a short form and send it on WhatsApp, or call the clinic. You will see Dr. Hassan Salman at GS Tower in Peshawar.',
  heroButton: 'Book Consultation',
  heroStats: [
    { value: '100%', label: 'Private', sub: 'Your visit and your details stay confidential' },
  ] as StatItem[],
  visitHeading: 'What to expect at your visit',
  visitSteps: [
    {
      title: 'A check-up',
      description: 'Dr. Hassan looks at your teeth and gums and asks what is bothering you.',
    },
    {
      title: 'A talk about your options',
      description:
        'He explains what he found and which treatments could help. You can ask anything.',
    },
    {
      title: 'A clear plan',
      description: 'You hear the steps and the cost before you decide on any treatment.',
    },
  ] as TextItem[],
  // Empty until the doctor adds the words of a real patient
  reviewText: '',
  reviewAuthor: '',
  locationLabel: 'Find us',
  locationHeading: 'Visit the clinic',
  locationText:
    'We are on the second floor of GS Tower in Peshawar. Please call or message to book a time before you visit.',
  assurances: [] as string[],
};

/** Each name is also the type and the id of the page's document in Sanity. */
export const builtInPages = {
  aboutPage,
  servicesPage,
  researchPage,
  galleryPage,
  journalPage,
  contactPage,
};
export type Pages = typeof builtInPages;
export type PageName = keyof Pages;
export const pageNames = Object.keys(builtInPages) as PageName[];
