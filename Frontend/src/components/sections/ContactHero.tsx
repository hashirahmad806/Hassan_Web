import { MessageCircle } from 'lucide-react';
import { buttonVariants } from '@/components/ui';
import { editContact, editPage, itemPath } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { formatWhatsAppLink } from '@/utils';
import video from '@/assets/videos/contact_top.mp4';
import photo from '@/assets/videos/contact_top.webp';
import { PageHero } from './PageHero';

const edit = editPage('contactPage');

export function ContactHero() {
  const contact = useContact();
  const content = usePage('contactPage');

  return (
    <PageHero
      label={{ text: content.heroNote, edit: edit('heroNote') }}
      heading={{ text: content.heroHeading, edit: edit('heroHeading') }}
      accent={{ text: content.heroHeadingAccent, edit: edit('heroHeadingAccent') }}
      text={{ text: content.heroText, edit: edit('heroText') }}
      media={{ video, photo }}
    >
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
        <a
          href="#booking-suite"
          className={buttonVariants({ variant: 'gold' })}
          {...edit('heroButton')}
        >
          {content.heroButton}
        </a>
        <a
          href={formatWhatsAppLink(contact.whatsapp, contact.whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: 'outlineDark' })}
          {...editContact('whatsapp')}
        >
          <MessageCircle size={18} aria-hidden="true" />
          Message on WhatsApp
        </a>
      </div>
      {content.heroStats.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-cream/15 pt-6">
          {content.heroStats.map((item) => (
            <li key={item._key ?? item.label} className="flex items-center gap-4">
              <span
                className="font-headline-md text-2xl text-gold-accent"
                {...edit(itemPath('heroStats', item, 'value'))}
              >
                {item.value}
              </span>
              <span className="font-body-md text-base">
                <span className="block" {...edit(itemPath('heroStats', item, 'label'))}>
                  {item.label}
                </span>
                {item.sub && (
                  <span
                    className="block text-outline-variant"
                    {...edit(itemPath('heroStats', item, 'sub'))}
                  >
                    {item.sub}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </PageHero>
  );
}

export default ContactHero;
