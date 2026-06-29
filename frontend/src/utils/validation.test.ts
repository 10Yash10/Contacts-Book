import { describe, it, expect } from 'vitest';
import { validateContactForm, hasFormErrors } from '@/utils/validation';
import type { ContactFormValues } from '@/types/contact';

const baseValues: ContactFormValues = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  phone: '+1 (555) 123-4567',
  company: 'Acme',
  notes: '',
  tags: ['Client'],
};

describe('validateContactForm', () => {
  it('returns error when first name is missing', () => {
    const errors = validateContactForm(
      { ...baseValues, firstName: '  ' },
      [],
    );
    expect(errors.firstName).toBe('First name is required');
    expect(hasFormErrors(errors)).toBe(true);
  });

  it('returns error for invalid email format', () => {
    const errors = validateContactForm(
      { ...baseValues, email: 'not-an-email' },
      [],
    );
    expect(errors.email).toBe('Enter a valid email address');
  });

  it('returns error for duplicate email', () => {
    const errors = validateContactForm(
      baseValues,
      ['jane@example.com', 'other@example.com'],
    );
    expect(errors.email).toBe('A contact with this email already exists');
  });

  it('allows same email when editing existing contact', () => {
    const errors = validateContactForm(
      baseValues,
      ['jane@example.com'],
      'jane@example.com',
    );
    expect(errors.email).toBeUndefined();
    expect(hasFormErrors(errors)).toBe(false);
  });

  it('returns error for invalid phone format', () => {
    const errors = validateContactForm(
      { ...baseValues, phone: 'abc' },
      [],
    );
    expect(errors.phone).toBe('Enter a valid phone number');
  });
});
