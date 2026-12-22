/** Dental topics an article can belong to. Keys match the options in the Sanity Studio. */
const journalTopics: Record<string, string> = {
  hygiene: 'Daily Oral Care',
  cosmetic: 'Cosmetic Dentistry',
  implants: 'Dental Implants',
  pediatric: "Children's Dentistry",
  emergency: 'Dental Emergencies',
  orthodontics: 'Braces & Aligners',
};

export const journalTopicLabel = (topic: string) => journalTopics[topic] ?? 'Dental Care';

export const formatArticleDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
