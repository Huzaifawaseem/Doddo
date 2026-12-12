import { SiteContent } from '../data/defaultContent.ts';

export function getWhatsAppPhoneDigits(contact?: Partial<SiteContent['contact']>): string {
  const fromUrl = (contact?.whatsappUrl || '').match(/wa\.me\/(\d+)/)?.[1];
  const fromPhone = (contact?.phone || '').replace(/[^0-9]/g, '');
  const digits = fromUrl || fromPhone || '923222368393';
  return digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
}

export function buildWhatsAppUrl(
  contact: Partial<SiteContent['contact']> | undefined,
  message: string
): string {
  const digits = getWhatsAppPhoneDigits(contact);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralBookingWhatsAppUrl(contact?: Partial<SiteContent['contact']>): string {
  const brand = contact?.name || 'Royal Massage Spa';
  const address = contact?.address || 'DHA Badar Commercial, Phase 5, Karachi';
  return buildWhatsAppUrl(
    contact,
    `Hello ${brand}! I would like to book a massage appointment at ${address}. Please share your available therapists and time slots.`
  );
}

export function buildServiceBookingWhatsAppUrl(
  contact: Partial<SiteContent['contact']> | undefined,
  service: { title: string; duration?: string; priceFormatted?: string; price?: number }
): string {
  const brand = contact?.name || 'Royal Massage Spa';
  const priceLabel =
    service.priceFormatted || (service.price ? `PKR ${service.price.toLocaleString()}` : '');
  const meta = [service.duration, priceLabel].filter(Boolean).join(' · ');
  return buildWhatsAppUrl(
    contact,
    `Hello ${brand}! I would like to book *${service.title}*${meta ? ` (${meta})` : ''} in DHA Karachi. Please share available slots today.`
  );
}

export function buildTherapistBookingWhatsAppUrl(
  contact: Partial<SiteContent['contact']> | undefined,
  therapist: { name: string; specialty?: string; serviceMode?: string }
): string {
  const brand = contact?.name || 'Royal Massage Spa';
  const meta = [therapist.specialty, therapist.serviceMode].filter(Boolean).join(' · ');
  return buildWhatsAppUrl(
    contact,
    `Hello ${brand}! I would like to book a massage session with *${therapist.name}*${meta ? ` (${meta})` : ''}. Please let me know her availability and today's special deal.`
  );
}

export function divertToWhatsApp(url: string): void {
  window.location.assign(url);
}
