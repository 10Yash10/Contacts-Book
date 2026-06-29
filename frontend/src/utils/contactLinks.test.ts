import { describe, it, expect } from 'vitest';
import {
  buildMailtoHref,
  buildTelHref,
  formatPhoneForTel,
  isLinkablePhone,
} from '@/utils/contactLinks';

describe('contactLinks', () => {
  it('formats phone numbers for tel: URIs', () => {
    expect(formatPhoneForTel('+1 (555) 123-4567')).toBe('+15551234567');
    expect(formatPhoneForTel('555-123-4567')).toBe('5551234567');
  });

  it('builds mailto and tel hrefs', () => {
    expect(buildMailtoHref('jane@example.com')).toBe('mailto:jane@example.com');
    expect(buildTelHref('+1 (555) 123-4567')).toBe('tel:+15551234567');
  });

  it('requires at least 7 digits for linkable phone', () => {
    expect(isLinkablePhone('123')).toBe(false);
    expect(isLinkablePhone('+1 (555) 123-4567')).toBe(true);
  });
});
