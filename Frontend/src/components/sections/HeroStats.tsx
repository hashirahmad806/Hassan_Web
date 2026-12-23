import type { StatItem } from '@/content/SiteContentProvider';
import { itemPath } from '@/content/editFields';
import type { EditAttribute } from '@/lib/sanity/dashboard';

interface HeroStatsProps {
  stats: StatItem[];
  edit: (field: string) => EditAttribute;
}

/** Numbers below the buttons in the top part of a page. */
export function HeroStats({ stats, edit }: HeroStatsProps) {
  if (stats.length === 0) return null;
  return (
    <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-cream/15 pt-6">
      {stats.map((stat) => (
        <li key={stat._key ?? stat.label}>
          <span
            className="block font-headline-md text-2xl text-gold-accent"
            {...edit(itemPath('heroStats', stat, 'value'))}
          >
            {stat.value}
          </span>
          <span
            className="mt-1 block font-body-md text-base text-outline-variant"
            {...edit(itemPath('heroStats', stat, 'label'))}
          >
            {stat.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
