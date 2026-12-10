import { SPECIES_LABELS, type Pet, type StoreId } from './types';
import { formatWeightKg } from './calculations';

const ALLOWED_STORE_SEARCH_URLS: Record<StoreId, string> = {
  petlove: 'https://www.petlove.com.br/busca?q=',
  cobasi: 'https://www.cobasi.com.br/pesquisa?terms=',
  petz: 'https://www.petz.com.br/busca?q=',
  mercadolivre: 'https://lista.mercadolivre.com.br/',
};

export function sanitizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return '';
  }
  // Ensure Brazil country code (55) if user entered local DDD + number (10 or 11 digits)
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppBookingMessage(pet: Pet, careTitle: string): string {
  const species = SPECIES_LABELS[pet.species];
  const weight = formatWeightKg(pet.weightKg);
  return `Olá! Gostaria de agendar ${careTitle} para ${pet.name} (${species} · ${weight}).`;
}

export function buildWhatsAppBookingUrl(params: {
  clinicWhatsApp: string;
  pet: Pet;
  careTitle: string;
}): string | null {
  const digits = sanitizePhoneDigits(params.clinicWhatsApp);
  if (!digits) {
    return null;
  }
  const message = buildWhatsAppBookingMessage(params.pet, params.careTitle);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildStoreSearchUrl(store: StoreId, productQuery: string): string {
  const base = ALLOWED_STORE_SEARCH_URLS[store];
  const cleaned = productQuery.trim().slice(0, 120);
  if (store === 'mercadolivre') {
    const slug = cleaned
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
    return `${base}${encodeURIComponent(slug || 'racao-pet')}`;
  }
  return `${base}${encodeURIComponent(cleaned || 'ração pet')}`;
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
