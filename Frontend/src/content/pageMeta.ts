/** What Google, LinkedIn and WhatsApp show for each page. Also used while building, see vite/pageMetaPlugin.ts. */
export interface PageMeta {
  path: string;
  title: string;
  description: string;
}

export const siteUrl = 'https://www.hassanbds.info';
export const previewImage = `${siteUrl}/link-preview.jpg`;

export const pageMeta: PageMeta[] = [
  {
    path: '/',
    title: 'Dr. Muhammad Hassan | General Dentist in Peshawar',
    description:
      'Dr. Hassan is a general dentist at ASH Aesthetics, GS Tower, Peshawar. See the treatments, meet the dentist and book a consultation on WhatsApp.',
  },
  {
    path: '/about',
    title: 'About Dr. Muhammad Hassan | Dentist in Peshawar',
    description:
      'Meet Dr. Hassan, his approach to dental care and his clinic in GS Tower, Peshawar.',
  },
  {
    path: '/services',
    title: 'Dental Treatments in Peshawar | Dr. Hassan',
    description:
      'Implants, crowns, root canals, veneers, whitening, clear aligners and check-ups. See what each treatment involves and who it helps.',
  },
  {
    path: '/gallery',
    title: 'Smile Gallery and Clinic Videos | Dr. Hassan',
    description:
      'Short videos of dental care and advice from the clinic of Dr. Hassan in Peshawar.',
  },
  {
    path: '/research',
    title: 'Dental Research and Publications | Dr. Hassan',
    description:
      'Published dental research by Dr. Hassan, with links to read each paper at its source.',
  },
  {
    path: '/journal',
    title: 'Dental Advice and Articles | Dr. Hassan',
    description: 'Practical advice on dental care and treatment, written by Dr. Hassan.',
  },
  {
    path: '/contact',
    title: 'Book a Dental Consultation in Peshawar | Dr. Hassan',
    description:
      'Book a consultation on WhatsApp or by phone. Address, opening hours and directions to the clinic in GS Tower, Peshawar.',
  },
];

export const findPageMeta = (path: string) =>
  pageMeta.find((page) => page.path === (path.replace(/\/+$/, '') || '/'));
