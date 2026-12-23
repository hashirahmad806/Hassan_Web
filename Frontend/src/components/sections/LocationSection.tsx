import { ArrowUpRight, MessageCircle } from 'lucide-react';
import clinicPhoto from '@/assets/images/real/dr_hassan_clinic_portrait.jpg';
import { clinicHours } from '@/content/clinicHours';
import { editContact, editPage, itemPath } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';

const edit = editPage('contactPage');

const rowClass = 'grid gap-2 border-t border-gold-accent/20 py-6 md:grid-cols-[9rem_1fr] md:gap-6';
const labelClass = 'font-body-md text-sm text-gold-accent';
const buttonClass =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 font-body-md text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-accent';

interface LocationSectionProps {
  id?: string;
  className?: string;
}

/** Where the clinic is, when it is open and how to reach it. Shown on Contact and About. */
export function LocationSection({ id = 'location', className = '' }: LocationSectionProps) {
  const contact = useContact();
  const { locationLabel, locationHeading, locationText } = usePage('contactPage');

  return (
    <section
      id={id}
      aria-label="Visit the clinic"
      className={`bg-[#0f0d0b] py-16 text-inverse-on-surface md:py-24 ${className}`}
    >
      <div className="container-main grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="font-body-md text-sm text-gold-accent" {...edit('locationLabel')}>
            {locationLabel}
          </p>
          <h2
            className="mt-3 font-display-lg text-headline-lg-mobile md:text-headline-lg"
            {...edit('locationHeading')}
          >
            {locationHeading}
          </h2>
          <p
            className="mt-4 max-w-xl font-body-lg text-base leading-relaxed text-inverse-on-surface/80 md:text-lg"
            {...edit('locationText')}
          >
            {locationText}
          </p>

          <dl className="mt-10 border-b border-gold-accent/20">
            <div className={rowClass}>
              <dt className={labelClass}>Address</dt>
              <dd className="font-body-md text-base">
                <span className="block font-semibold" {...editContact('clinicName')}>
                  {contact.clinicName}
                </span>
                <span
                  className="mt-1 block text-inverse-on-surface/80"
                  {...editContact('fullAddress')}
                >
                  {contact.fullAddress}
                </span>
              </dd>
            </div>

            <div className={rowClass}>
              <dt className={labelClass}>Opening hours</dt>
              <dd>
                <ul className="space-y-2 font-body-md text-base">
                  {clinicHours(contact).map((slot) => (
                    <li
                      key={slot._key ?? slot.day}
                      className="flex max-w-md flex-wrap justify-between gap-x-6"
                      {...editContact(itemPath('hours', slot, 'time'))}
                    >
                      <span className="text-inverse-on-surface/80">{slot.day}</span>
                      <span className="tabular-nums">{slot.time}</span>
                      {slot.note && (
                        <span className="w-full text-sm text-inverse-on-surface/70">
                          {slot.note}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>

            <div className={rowClass}>
              <dt className={labelClass}>Phone</dt>
              <dd>
                <a
                  href={formatPhoneLink(contact.phone)}
                  className="-my-3 inline-block py-3 font-body-md text-base underline decoration-gold-accent/50 underline-offset-4 hover:text-gold-accent"
                  {...editContact('phone')}
                >
                  {contact.phone}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-3 md:flex-row">
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass} bg-gold-accent text-[#0f0d0b] hover:bg-[#dfc8a5]`}
              {...editContact('mapsUrl')}
            >
              Open in Google Maps
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a
              href={formatWhatsAppLink(contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass} border border-gold-accent/40 hover:border-gold-accent hover:text-gold-accent`}
              {...editContact('whatsapp')}
            >
              <MessageCircle size={18} aria-hidden="true" />
              Message on WhatsApp
            </a>
          </div>
        </div>

        <img
          src={clinicPhoto}
          alt="Dr. Hassan beside the dental chair in his clinic"
          width={1200}
          height={1600}
          loading="lazy"
          className="aspect-[4/5] h-auto w-full rounded-2xl object-cover lg:col-span-5"
        />
      </div>
    </section>
  );
}

export default LocationSection;
