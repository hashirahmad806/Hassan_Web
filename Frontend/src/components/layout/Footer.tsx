import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { clinicHours } from '@/content/clinicHours';
import { editContact, editHome, itemPath } from '@/content/editFields';
import { useContact, useHomeContent, usePage } from '@/content/SiteContentProvider';
import { groupHref, groupId } from '@/content/treatmentGroups';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import styles from './Footer.module.css';

const clinicLinks = [
  { label: 'About Dr. Hassan', href: '/about' },
  { label: 'Smile gallery', href: '/gallery' },
  { label: 'Research', href: '/research' },
  { label: 'Journal', href: '/journal' },
  { label: 'Contact', href: '/contact' },
];

export interface FooterProps {
  /** For pages that already end with their own invitation to book. */
  hidePreFooter?: boolean;
}

/** Bottom of every page: an invitation to book, how to reach the clinic, and where to go next. */
export function Footer({ hidePreFooter = false }: FooterProps = {}) {
  const contact = useContact();
  const home = useHomeContent();
  const { treatmentGroups } = usePage('servicesPage');
  const socialLinks = [
    { href: contact.socials.instagram, label: 'Instagram' },
    { href: contact.socials.facebook, label: 'Facebook' },
    { href: contact.socials.linkedin, label: 'LinkedIn' },
  ];

  return (
    <footer className={styles.footer}>
      <div className="container-main">
        {!hidePreFooter && (
          <div className={styles.invitation}>
            <h2 className={styles.invitationHeading}>
              <span {...editHome('bannerHeading')}>{home.bannerHeading}</span>
              {home.bannerHeadingAccent && (
                <>
                  {' '}
                  <em {...editHome('bannerHeadingAccent')}>{home.bannerHeadingAccent}</em>
                </>
              )}
            </h2>
            <div className={styles.buttons}>
              <Link to="/contact" className={styles.buttonGold} {...editHome('bannerButton')}>
                {home.bannerButton}
              </Link>
              <a
                href={formatWhatsAppLink(contact.whatsapp, contact.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.buttonOutline}
              >
                WhatsApp
              </a>
            </div>
          </div>
        )}

        <div className={styles.columns}>
          <div className={styles.clinic}>
            <h3 className={styles.title}>{contact.name}</h3>
            <address className={styles.address}>
              <p {...editContact('address')}>{contact.address}</p>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.directions}
              >
                Get directions
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              <a
                href={formatPhoneLink(contact.phone)}
                className={styles.link}
                {...editContact('phone')}
              >
                {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className={styles.link} {...editContact('email')}>
                {contact.email}
              </a>
            </address>
          </div>

          <nav aria-label="Treatments">
            <h3 className={styles.title}>Treatments</h3>
            <ul>
              {treatmentGroups
                .filter((group) => group.title)
                .map((group) => (
                  <li key={groupId(group) ?? group.title}>
                    <Link to={groupHref(treatmentGroups, groupId(group))} className={styles.link}>
                      {group.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <nav aria-label="Clinic">
            <h3 className={styles.title}>Clinic</h3>
            <ul>
              {clinicLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link to={href} className={styles.link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.hours}>
            <h3 className={styles.title}>Opening hours</h3>
            <dl>
              {clinicHours(contact).map((slot) => (
                <div
                  key={slot._key ?? slot.day}
                  className={styles.hoursRow}
                  {...editContact(itemPath('hours', slot, 'time'))}
                >
                  <dt>{slot.day}</dt>
                  <dd>{slot.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Kept to the left: the WhatsApp button floats over the right corner */}
        <div className={styles.bottom}>
          <p>{contact.copyright}</p>
          <ul className={styles.socials}>
            {socialLinks.map(({ href, label }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
