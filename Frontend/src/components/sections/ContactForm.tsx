import { useState, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MessageCircle, Phone, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui';
import { useContact } from '@/content/SiteContentProvider';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import type { AppointmentFormData } from '@/types';

const appointmentSchema = z.object({
  firstName: z.string().min(2, 'Please enter your first name'),
  lastName: z.string().min(2, 'Please enter your last name'),
  email: z
    .string()
    .email('Check this email address, or leave it empty')
    .or(z.literal('')),
  phone: z.string().min(10, 'Valid phone number is required'),
  service: z.string().min(1, 'Please choose a treatment'),
  preferredDate: z.string().min(1, 'Please choose a date'),
  message: z.string().optional(),
});

/** The value is what the clinic reads in the WhatsApp message. */
const treatmentChoices = [
  { value: 'Cosmetic Dentistry', label: 'Smile design and veneers' },
  { value: 'Dental Implants', label: 'Dental implants' },
  { value: 'Orthodontics', label: 'Straighter teeth' },
  { value: 'Professional Whitening', label: 'Teeth whitening' },
  { value: 'Oral Surgery', label: 'Oral surgery' },
  { value: 'General Consultation', label: 'Check-up or something else' },
];

const inputClass =
  'min-h-[52px] w-full rounded border border-outline bg-white px-4 py-3 font-body-md text-base text-on-surface focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-gold-deep aria-[invalid=true]:border-error';

interface FieldProps {
  id: string;
  label: string;
  isOptional?: boolean;
  error?: string;
  children: ReactNode;
}

/** A label, its input and what is wrong with it. The input points at the error by its id. */
function Field({ id, label, isOptional, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-body-md text-base font-medium text-on-surface">
        {label}
        {isOptional && <span className="font-normal text-on-surface-variant"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 font-body-md text-base text-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** The booking request as the patient sends it to the clinic. */
function toMessage(data: AppointmentFormData): string {
  const date = new Date(`${data.preferredDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return [
    'Hello Dr. Hassan, I would like to book a consultation.',
    '',
    `Name: ${data.firstName} ${data.lastName}`,
    `Phone: ${data.phone}`,
    data.email ? `Email: ${data.email}` : false,
    `Treatment: ${data.service}`,
    `Preferred date: ${date}`,
    data.message ? `Message: ${data.message}` : false,
  ]
    .filter((line) => line !== false)
    .join('\n');
}

/** The booking form. It writes a WhatsApp message, which the patient sends. */
export function ContactForm() {
  const siteConfig = useContact();
  /** WhatsApp link holding the finished request. Only the patient can send it. */
  const [requestLink, setRequestLink] = useState('');
  const lastStepRef = useRef<HTMLDivElement>(null);

  // The form is much taller than the last step, which would otherwise end up off the screen
  useEffect(() => {
    if (!requestLink) return;
    lastStepRef.current?.focus({ preventScroll: true });
    lastStepRef.current?.scrollIntoView?.({ block: 'center' });
  }, [requestLink]);
  const [searchParams, setSearchParams] = useSearchParams();

  const caseTitle = searchParams.get('title') || '';
  const caseCategory = searchParams.get('category') || '';

  const matchedService = useMemo(() => {
    if (!caseCategory) return '';
    const cat = caseCategory.toLowerCase();
    if (cat.includes('implant')) return 'Dental Implants';
    if (/orthodontic|aligner|brace/.test(cat)) return 'Orthodontics';
    if (cat.includes('whitening')) return 'Professional Whitening';
    if (/extraction|surg/.test(cat)) return 'Oral Surgery';
    if (/cosmetic|smile|veneer|bonding|aesthetic/.test(cat)) return 'Cosmetic Dentistry';
    return 'General Consultation';
  }, [caseCategory]);

  const defaultMsg = useMemo(() => {
    if (caseTitle) {
      return `Hello Dr. Hassan, I would like to ask about a treatment similar to ${caseTitle}${
        caseCategory ? ` (${caseCategory})` : ''
      }.`;
    }
    return '';
  }, [caseTitle, caseCategory]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      email: '',
      service: matchedService || treatmentChoices[0].value,
      message: defaultMsg,
    },
  });

  useEffect(() => {
    if (matchedService) setValue('service', matchedService);
    if (defaultMsg) setValue('message', defaultMsg);
  }, [matchedService, defaultMsg, setValue]);

  // Today's date in YYYY-MM-DD format for min-date constraint
  const todayDateString = useMemo(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  const onSubmit = (data: AppointmentFormData) => {
    const link = formatWhatsAppLink(siteConfig.whatsapp, toMessage(data));
    const whatsAppWindow = window.open(link, '_blank');
    if (whatsAppWindow) whatsAppWindow.opener = null;
    setRequestLink(link);
  };

  /** Ties an input to its error message for screen readers. */
  const field = (name: keyof AppointmentFormData) => ({
    id: name,
    className: inputClass,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    ...register(name),
  });

  if (requestLink) {
    return (
      <div
        ref={lastStepRef}
        tabIndex={-1}
        role="status"
        className="flex min-h-[480px] flex-col items-start justify-center rounded-lg border border-outline-variant bg-white p-6 outline-none md:p-10"
      >
        <h2 className="font-headline-lg text-headline-lg-mobile text-charcoal-text">
          Last step: press send in WhatsApp
        </h2>
        <p className="mb-8 mt-4 max-w-md font-body-md text-[17px] leading-relaxed text-on-surface-variant">
          Your request is written and ready. The clinic gets it only after you press send. If
          WhatsApp did not open, use the button below.
        </p>
        <div className="flex w-full flex-col gap-3 md:flex-row">
          <a
            href={requestLink}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'whatsapp' })}
          >
            <MessageCircle size={18} aria-hidden="true" />
            Open WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setRequestLink('')}
            className={buttonVariants({ variant: 'secondary' })}
          >
            Change my details
          </button>
        </div>
        <a
          href={formatPhoneLink(siteConfig.phone)}
          className={buttonVariants({ variant: 'link', size: 'text', className: 'mt-4' })}
        >
          <Phone size={18} aria-hidden="true" />
          No WhatsApp? Call {siteConfig.phone}
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-lg border border-outline-variant bg-white p-6 md:p-10"
      noValidate
      aria-labelledby="booking-heading"
    >
      <h2
        id="booking-heading"
        className="font-headline-lg text-headline-lg-mobile text-charcoal-text"
      >
        Book a consultation
      </h2>
      <p className="mt-3 font-body-md text-[17px] leading-relaxed text-on-surface-variant">
        Fill in your details and WhatsApp opens with your request already written. You just press
        send.
      </p>

      {caseTitle && (
        <div className="mt-8 flex items-start justify-between gap-4 rounded bg-sand p-4 font-body-md text-base">
          <p>
            <span className="block text-on-surface-variant">You are asking about</span>
            <span className="font-semibold text-charcoal-text">{caseTitle}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchParams({});
              setValue('message', '');
              setValue('service', treatmentChoices[0].value);
            }}
            aria-label={`Remove ${caseTitle} from the request`}
            className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded text-on-surface-variant hover:text-charcoal-text"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Field id="firstName" label="First name" error={errors.firstName?.message}>
          <input type="text" autoComplete="given-name" {...field('firstName')} />
        </Field>
        <Field id="lastName" label="Last name" error={errors.lastName?.message}>
          <input type="text" autoComplete="family-name" {...field('lastName')} />
        </Field>
        <Field id="phone" label="Phone or WhatsApp number" error={errors.phone?.message}>
          <input
            type="tel"
            autoComplete="tel"
            placeholder="0300 1234567"
            {...field('phone')}
          />
        </Field>
        <Field id="email" label="Email" isOptional error={errors.email?.message}>
          <input type="email" autoComplete="email" {...field('email')} />
        </Field>
      </div>

      <fieldset className="mt-8">
        <legend className="mb-3 font-body-md text-base font-medium text-on-surface">
          What would you like help with?
        </legend>
        <div className="grid gap-2 md:grid-cols-2">
          {treatmentChoices.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded border border-outline-variant px-4 font-body-md text-base text-on-surface transition-colors hover:border-gold-deep has-[:checked]:border-gold-deep has-[:checked]:bg-sand has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-gold-deep"
            >
              <input
                type="radio"
                value={value}
                className="h-5 w-5 shrink-0 accent-gold-deep outline-none"
                {...register('service')}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 space-y-6">
        <Field id="preferredDate" label="Preferred date" error={errors.preferredDate?.message}>
          <input type="date" min={todayDateString} {...field('preferredDate')} />
        </Field>
        <Field id="message" label="Anything Dr. Hassan should know?" isOptional>
          <textarea rows={4} {...field('message')} />
        </Field>
      </div>

      <button
        type="submit"
        className={buttonVariants({ variant: 'whatsapp', className: 'mt-8 w-full' })}
      >
        <MessageCircle size={18} aria-hidden="true" />
        Continue on WhatsApp
      </button>
      <p className="mt-4 text-center font-body-md text-base text-on-surface-variant">
        Nothing is sent until you press send in WhatsApp.
      </p>
    </form>
  );
}

export default ContactForm;
