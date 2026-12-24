import { Skeleton } from 'boneyard-js/react';
import { Check, Mail, MessageCircle, Phone, Star } from 'lucide-react';
import { Header, Footer, MobileStickyActions, PageWrapper } from '@/components/layout';
import { AddedSections } from '@/components/sections';
import { ContactHero } from '@/components/sections/ContactHero';
import { ContactForm } from '@/components/sections/ContactForm';
import { LocationSection } from '@/components/sections/LocationSection';
import { doctorProfile } from '@/content';
import { EditHint } from '@/components/ui';
import { editContact, editPage, itemPath } from '@/content/editFields';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import doctorPhoto from '@/assets/images/real/dr_hassan_founder_real.jpg';

const edit = editPage('contactPage');
const headingClass = 'font-headline-md text-2xl text-charcoal-text';

/** The booking form, the ways to reach the clinic and what happens at the first visit. */
export default function ContactPage() {
  const contact = useContact();
  const content = usePage('contactPage');

  const waysToReachUs = [
    {
      name: 'WhatsApp',
      value: contact.whatsapp,
      href: formatWhatsAppLink(contact.whatsapp, contact.whatsappMessage),
      Icon: MessageCircle,
      edit: editContact('whatsapp'),
      isNewTab: true,
    },
    {
      name: 'Phone',
      value: contact.phone,
      href: formatPhoneLink(contact.phone),
      Icon: Phone,
      edit: editContact('phone'),
    },
    {
      name: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`,
      Icon: Mail,
      edit: editContact('email'),
    },
  ];

  return (
    <Skeleton name="contact" loading={false}>
      <PageWrapper>
        <Header />
        <main>
          <ContactHero />
          <AddedSections page="contactPage" place="top" />

          <section id="booking-suite" className="bg-surface py-16 md:py-24">
            <div className="container-main grid items-start gap-14 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ContactForm />
              </div>

              <div className="space-y-12 lg:col-span-5">
                <div>
                  <h2 className={headingClass}>Contact the clinic</h2>
                  <ul className="mt-4 divide-y divide-outline-variant border-y border-outline-variant">
                    {waysToReachUs.map(({ name, value, href, Icon, isNewTab, ...way }) => (
                      <li key={name}>
                        <a
                          href={href}
                          {...way.edit}
                          {...(isNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
                          className="group flex min-h-[72px] items-center gap-4 py-3 font-body-md text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-deep"
                        >
                          <Icon size={22} className="shrink-0 text-gold-deep" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block font-semibold text-charcoal-text">{name}</span>
                            <span className="block break-words text-on-surface-variant underline decoration-outline-variant underline-offset-4 group-hover:decoration-gold-deep">
                              {value}
                            </span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className={headingClass} {...edit('visitHeading')}>
                    {content.visitHeading}
                  </h2>
                  <ol className="mt-5 space-y-6">
                    {content.visitSteps.map((step, index) => (
                      <li key={step._key ?? index} className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand font-headline-md text-lg text-gold-deeper"
                        >
                          {index + 1}
                        </span>
                        <div className="font-body-md text-base">
                          <h3
                            className="font-semibold text-charcoal-text"
                            {...edit(itemPath('visitSteps', step, 'title'))}
                          >
                            {step.title}
                          </h3>
                          <p
                            className="mt-1 leading-relaxed text-on-surface-variant"
                            {...edit(itemPath('visitSteps', step, 'description'))}
                          >
                            {step.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <figure className="flex items-start gap-5 rounded-lg bg-sand p-6">
                  <img
                    src={doctorPhoto}
                    alt="Dr. Hassan"
                    loading="lazy"
                    className="h-24 w-20 shrink-0 rounded object-cover object-top"
                  />
                  <div className="font-body-md text-base">
                    <blockquote className="leading-relaxed text-on-surface">
                      {doctorProfile.quote}
                    </blockquote>
                    <figcaption className="mt-3 text-on-surface-variant">
                      <span className="font-semibold text-charcoal-text">{doctorProfile.name}</span>
                      , {doctorProfile.title}
                    </figcaption>
                  </div>
                </figure>

                {/* A patient review, once there is a real one */}
                {content.reviewText ? (
                  <figure className="border-t-2 border-gold-accent pt-5 font-body-md">
                    <div
                      role="img"
                      aria-label="5 out of 5 stars"
                      className="flex gap-1 text-gold-deep"
                    >
                      {Array.from({ length: 5 }, (_, star) => (
                        <Star key={star} size={18} fill="currentColor" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote
                      className="mt-4 text-[17px] leading-relaxed text-on-surface"
                      {...edit('reviewText')}
                    >
                      &ldquo;{content.reviewText}&rdquo;
                    </blockquote>
                    {content.reviewAuthor && (
                      <figcaption
                        className="mt-3 text-base font-semibold text-charcoal-text"
                        {...edit('reviewAuthor')}
                      >
                        {content.reviewAuthor}
                      </figcaption>
                    )}
                  </figure>
                ) : (
                  <EditHint edit={edit('reviewText')}>
                    Click here to add the words of a real patient. Visitors do not see this box.
                  </EditHint>
                )}
              </div>
            </div>
          </section>

          <AddedSections page="contactPage" place="middle" />
          <LocationSection id="location" />

          {content.assurances.length > 0 ? (
            <section
              aria-label="Good to know"
              className="border-t border-gold-accent/20 bg-night py-8"
            >
              <ul className="container-main flex flex-wrap justify-center gap-x-10 gap-y-3 font-body-md text-base text-cream">
                {content.assurances.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check size={18} className="text-gold-accent" aria-hidden="true" />
                    <span {...edit('assurances')}>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <EditHint edit={edit('assurances')}>
              Click here to add short promises about the clinic, such as free parking. Visitors do
              not see this box.
            </EditHint>
          )}
          <AddedSections page="contactPage" place="bottom" />
        </main>
        <Footer />
        <MobileStickyActions />
      </PageWrapper>
    </Skeleton>
  );
}
