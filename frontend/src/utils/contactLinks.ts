/** Strip formatting so tel: URIs work across devices. */
export function formatPhoneForTel(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return '';

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

export function buildMailtoHref(email: string): string {
  return `mailto:${email.trim()}`;
}

export function buildTelHref(phone: string): string {
  const tel = formatPhoneForTel(phone);
  return tel ? `tel:${tel}` : '';
}

export function isLinkableEmail(email: string): boolean {
  return email.trim().length > 0;
}

export function isLinkablePhone(phone: string): boolean {
  return formatPhoneForTel(phone).length >= 7;
}
