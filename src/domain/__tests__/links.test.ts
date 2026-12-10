import {
  buildStoreSearchUrl,
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  isSafeExternalUrl,
  sanitizePhoneDigits,
} from '../links';
import { type Pet } from '../types';

const RENOI: Pet = {
  id: 'renoi',
  name: 'Renoi',
  species: 'cat',
  weightKg: 4.8,
};

describe('domain/links (OWASP safe external links)', () => {
  test('sanitizes Brazilian phone numbers and rejects invalid input', () => {
    expect(sanitizePhoneDigits('(11) 99812-4410')).toBe('5511998124410');
    expect(sanitizePhoneDigits('+55 11 99812-4410')).toBe('5511998124410');
    expect(sanitizePhoneDigits('123')).toBe('');
    expect(sanitizePhoneDigits('')).toBe('');
  });

  test('builds prefilled WhatsApp booking message and valid HTTPS URL', () => {
    const msg = buildWhatsAppBookingMessage(RENOI, 'Vacina Quíntupla (V5)');
    expect(msg).toBe('Olá! Gostaria de agendar Vacina Quíntupla (V5) para Renoi (Gato · 4,8 kg).');

    const url = buildWhatsAppBookingUrl({
      clinicWhatsApp: '(11) 99812-4410',
      pet: RENOI,
      careTitle: 'Vacina Quíntupla (V5)',
    });
    expect(url).not.toBeNull();
    expect(url?.startsWith('https://wa.me/5511998124410?text=')).toBe(true);
    expect(isSafeExternalUrl(url!)).toBe(true);
  });

  test('returns null WhatsApp URL when clinic phone is not configured', () => {
    expect(
      buildWhatsAppBookingUrl({
        clinicWhatsApp: '',
        pet: RENOI,
        careTitle: 'Vacina V5',
      })
    ).toBeNull();
  });

  test('builds allowlisted HTTPS store search URLs', () => {
    const petlove = buildStoreSearchUrl('petlove', 'Ração N&D Gatos Castrados');
    expect(petlove.startsWith('https://www.petlove.com.br/busca?q=')).toBe(true);
    expect(isSafeExternalUrl(petlove)).toBe(true);

    const ml = buildStoreSearchUrl('mercadolivre', 'Ração N&D Gatos Castrados');
    expect(ml).toBe('https://lista.mercadolivre.com.br/racao-nd-gatos-castrados');
    expect(isSafeExternalUrl(ml)).toBe(true);
  });

  test('rejects non-HTTPS external URLs', () => {
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('http://example.com')).toBe(false);
    expect(isSafeExternalUrl('https://www.petlove.com.br')).toBe(true);
  });
});
