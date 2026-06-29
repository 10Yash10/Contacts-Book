import type { ContactFormValues, FormErrors } from '@/types/contact';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s\-().]{7,20}$/;

export const emptyFormValues = (): ContactFormValues => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
  tags: [],
});

export function validateContactForm(
  values: ContactFormValues,
  existingEmails: string[],
  currentEmail?: string,
): FormErrors {
  const errors: FormErrors = {};

  if (!values.firstName.trim()) {
    errors.firstName = 'First name is required';
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address';
  } else {
    const normalized = values.email.trim().toLowerCase();
    const isDuplicate = existingEmails.some(
      (email) => email.toLowerCase() === normalized && email.toLowerCase() !== currentEmail?.toLowerCase(),
    );
    if (isDuplicate) {
      errors.email = 'A contact with this email already exists';
    }
  }

  if (values.phone.trim() && !PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number';
  }

  return errors;
}

export function hasFormErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function getInitials(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  const initials = `${first}${last}`;
  return initials || '?';
}

export function getFullName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
}
