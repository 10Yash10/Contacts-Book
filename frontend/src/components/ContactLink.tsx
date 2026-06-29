import { Link, Typography } from '@mui/material';
import type { TypographyProps } from '@mui/material';
import {
  buildMailtoHref,
  buildTelHref,
  isLinkableEmail,
  isLinkablePhone,
} from '@/utils/contactLinks';

type ContactLinkType = 'email' | 'phone';

interface ContactLinkProps {
  type: ContactLinkType;
  value: string;
  variant?: TypographyProps['variant'];
  noWrap?: boolean;
  /** Stop row/card click handlers from firing (list views). */
  stopPropagation?: boolean;
}

const linkSx = {
  color: 'primary.main',
  textDecoration: 'none',
  fontWeight: 500,
  '&:hover': {
    textDecoration: 'underline',
  },
} as const;

export function ContactLink({
  type,
  value,
  variant = 'body2',
  noWrap,
  stopPropagation = false,
}: ContactLinkProps) {
  const trimmed = value.trim();

  const isLinkable =
    type === 'email' ? isLinkableEmail(trimmed) : isLinkablePhone(trimmed);

  if (!isLinkable) {
    return (
      <Typography variant={variant} color="text.secondary" noWrap={noWrap}>
        —
      </Typography>
    );
  }

  const href = type === 'email' ? buildMailtoHref(trimmed) : buildTelHref(trimmed);

  return (
    <Link
      href={href}
      variant={variant}
      noWrap={noWrap}
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      sx={linkSx}
    >
      {trimmed}
    </Link>
  );
}
