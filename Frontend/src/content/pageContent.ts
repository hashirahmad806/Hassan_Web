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
  heroLabel: 'Treatment Portfolio · Dr. Hassan Salman',
  heroHeading: 'The Craft',
  heroHeadingAccent: 'of Dentistry',
  heroText:
    'Curated specialized dental and aesthetic treatments designed to elevate your health and confidence in a serene, luxurious environment. Every procedure merges micro-surgical precision with biomimetic artistry.',
  heroStats: [
    { value: '3+', label: 'Years Expertise' },
    { value: '500+', label: 'Successful Procedures' },
  ] as StatItem[],
  heroPhotos: [
    { title: 'Porcelain Veneers' },
    { title: 'Dental Implants' },
    { title: 'Orthodontics' },
    { title: 'Preventative Care' },
  ] as PhotoItem[],
  standardsLabel: 'Scientific Standards',
  standardsHeading: 'Clinical Excellence',
  standardsText:
    'Setting the standard in modern dental care through uncompromising precision and technology.',
  standards: [
    {
      title: 'Digital Smile Design',
      description:
        'Advanced 3D imaging and facial analysis to predictably design and simulate your optimal smile before any treatment begins.',
    },
    {
      title: 'Micro-Dentistry',
      description:
        'Utilizing high-powered surgical microscopes for ultra-conservative treatments, preserving more of your natural tooth structure.',
    },
  ] as TextItem[],
  pillarsLabel: 'Aesthetic Standard of Care',
  pillarsHeading: 'Four Pillars of Clinical Precision',
  pillarsText:
    "Every treatment at Dr. Hassan's clinic adheres to uncompromising biological, structural, and aesthetic benchmarks.",
  pillars: [
    {
      title: 'Biomimetic Philosophy',
      description:
        'Conservative micro-dentistry preserving natural tooth vitality and structural integrity.',
    },
    {
      title: 'Digital Smile Blueprint',
      description:
        'High-resolution 3D photogrammetry and facial simulation prior to any tooth preparation.',
    },
    {
      title: 'Master Ceramist Artistry',
      description:
        'Custom hand-layered ceramic restorations matched to natural optical enamel translucency.',
    },
    {
      title: 'Hospital-Grade Asepsis',
      description: 'Strict Class-B vacuum autoclave protocols and sterile operatory environments.',
    },
  ] as TextItem[],
  treatmentGroups: [
    {
      id: 'restorative',
      title: 'Restorative Dentistry',
      subtitle: 'Rebuilding strength, function, and aesthetics.',
      indications: ['Severe tooth decay', 'Missing teeth', 'Structural damage or wear'],
      treatments: [
        {
          title: 'Dental Implants',
          description:
            'The gold standard for tooth replacement. Biocompatible titanium fixtures that mimic natural tooth roots, providing a permanent foundation for custom restorations.',
          benefit: 'Prevents bone loss and restores full masticatory function.',
        },
        {
          title: 'Porcelain Crowns',
          description:
            'Custom-milled ceramic caps that encase severely damaged teeth. Designed to perfectly match the translucency and shade of your natural dentition.',
          benefit: 'Long-lasting structural reinforcement with elite aesthetics.',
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
      subtitle: 'Refining symmetry, shade, and proportion.',
      indications: ['Discoloration or staining', 'Minor misalignments', 'Gaps or irregular shapes'],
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
            'Ultra-thin, custom-made ceramic shells bonded to the front surface of teeth to comprehensively transform your smile’s appearance.',
          benefit: 'Dramatic, stain-resistant smile transformation.',
        },
        {
          title: 'Professional Whitening',
          description:
            'Clinical-grade bleaching treatments that safely and effectively lift deep stains, offering results far superior to over-the-counter options.',
          benefit: 'Immediate, predictable brightening of your natural teeth.',
        },
      ],
    },
    {
      id: 'preventative',
      title: 'Preventative Care',
      subtitle: 'The foundation of long-term oral health.',
      indications: [
        'Routine maintenance',
        'Early detection of pathology',
        'Periodontal management',
      ],
      treatments: [
        {
          title: 'Comprehensive Exams',
          description:
            'Detailed assessments utilizing advanced imaging, oral cancer screening, and periodontal probing to monitor your oral health baseline.',
          benefit: 'Early intervention minimizes need for invasive treatments.',
        },
        {
          title: 'Periodontal Therapy',
          description:
            'Advanced cleaning protocols (scaling and root planing) to manage gum disease, remove subgingival calculus, and promote tissue reattachment.',
          benefit: 'Preserves the supporting structures of your teeth.',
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
  heroLabel: 'Clinical Portfolio · Dr. Hassan Aesthetics',
  heroHeading: 'Where Art',
  heroHeadingAccent: 'Meets Dentistry',
  heroText:
    'An archive of clinical excellence — complex oral rehabilitations, bespoke porcelain veneers, and full-arch restorations, each meticulously documented from first consultation to final reveal.',
  heroStats: [
    { value: '50+', label: 'Cases Documented' },
    { value: '100%', label: 'Patient Satisfaction' },
    { value: '4', label: 'Specialisms' },
  ] as StatItem[],
  heroPhotos: [
    { title: 'Veneers' },
    { title: 'Orthodontics' },
    { title: 'Full Rehab' },
    { title: 'Smile Makeover' },
  ] as PhotoItem[],
  casesLabel: 'Documented Clinical Archive',
  casesHeading: 'Clinical Case Studies',
  casesText:
    'An archive of clinical excellence. Explore detailed accounts of complex oral rehabilitations, where meticulous scientific planning meets refined aesthetic execution.',
  approachHeading: 'The Clinical Approach',
  approachText:
    'Every case presented here is a testament to our core philosophy: balancing form and function. By utilizing state-of-the-art diagnostic imaging and conservative, biomimetic principles, we achieve outcomes that are structurally sound and visually imperceptible from natural dentition.',
  reelsLabel: 'Clinical Experience in Motion',
  reelsHeading: 'Surgical Artistry &',
  reelsHeadingAccent: 'In-Practice Care',
  reelsText:
    'Experience Dr. Hassan’s real-world practice, clinical artistry, and smile transformations documented live in ultra-high definition.',
  reviewsLabel: 'Patient Perspectives · Verified Results',
  reviewsHeading: 'Voices of Transformation &',
  reviewsHeadingAccent: 'Lasting Confidence',
  reviewsText:
    'Direct accounts of restorative precision, aesthetic smile makeovers, and life-changing patient care under the clinical stewardship of Dr. Hassan Salman.',
  bannerLabel: 'Tailored Consultation · GS Tower Peshawar',
  bannerHeading: 'Begin Your Bespoke',
  bannerHeadingAccent: 'Smile Journey',
  bannerText:
    'Inspired by our documented clinical cases? Schedule a private clinical evaluation with Dr. Hassan Salman at ASH Aesthetics, 2nd Floor, GS Tower, Peshawar to formulate your customized aesthetic blueprint.',
  bannerPoints: [
    {
      title: 'Private Operatory Suite',
      description:
        'Dedicated, unhurried one-on-one clinical time with Dr. Hassan in our modern GS Tower surgical operatory.',
    },
    {
      title: 'Digital Aesthetic Blueprint',
      description:
        'Detailed 3D facial analysis and smile simulation so you visualize your outcome before treatment begins.',
    },
    {
      title: 'Biomimetic Preservation',
      description:
        'Ultra-conservative micro-dentistry designed to preserve your natural tooth structure with lifelong longevity.',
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
  heroNote: 'Direct Admission • Private Surgical Consultations',
  heroHeading: 'Curating Bespoke',
  heroHeadingAccent: 'Smiles & Confidence',
  heroText:
    'Step into an atmosphere of quiet discretion and bespoke surgical mastery. Schedule your private clinical evaluation directly with Dr. Hassan Salman at our GS Tower surgical operatory in Peshawar.',
  heroButton: 'Reserve Consultation Suite',
  heroStats: [
    { value: '24h', label: 'Response Protocol', sub: 'Direct surgeon evaluation' },
    { value: '5.0★', label: 'Patient Rating', sub: 'Uncompromising distinction' },
    { value: '10k+', label: 'Smiles Sculpted', sub: 'Precision biomimetic artistry' },
    { value: '100%', label: 'Discretion & Privacy', sub: 'Confidential surgical intake' },
  ] as StatItem[],
  visitHeading: 'What to Expect at Your Visit',
  visitSteps: [
    {
      title: 'Facial & Smile Digital Mapping',
      description:
        'Ultra-high-definition photographic protocol & facial symmetry scan to analyze your unique anatomical proportions.',
    },
    {
      title: '3D Biomimetic Smile Simulation',
      description:
        'Preview and fine-tune your potential veneer or restorative smile design before any clinical procedure commences.',
    },
    {
      title: 'Bespoke Surgical Blueprint',
      description:
        'Comprehensive treatment plan, transparent investment breakdown, and unhurried consultation directly with Dr. Hassan.',
    },
  ] as TextItem[],
  reviewText:
    "The consultation was unhurried, meticulous, and Dr. Hassan's attention to proportion is unmatched. My smile transformation exceeded every expectation.",
  reviewAuthor: 'Verified Patient Review',
  locationLabel: 'Exclusive Clinical Sanctuary • Peshawar',
  locationHeading: 'The Architectural Sanctuary Where Precision Meets Discretion',
  locationText:
    'Situated in the premier medical quarter of Peshawar, our surgical suite offers discerning patients complete privacy, bespoke Swiss-level restorative craftsmanship, and VIP concierge hospitality.',
  assurances: [
    'Discreet VIP Admissions',
    'Class-100 Sterile Surgical Suite',
    'Swiss Leica Micro-Optics',
    'Dedicated Valet & Private Lift',
  ],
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
