import { Avatar, Box, Chip, Stack } from '@mui/material';
import ContactsOutlinedIcon from '@mui/icons-material/ContactsOutlined';
import type { ContactTag } from '@/types/contact';
import { tagColors } from '@/theme/theme';
import { getInitials } from '@/utils/validation';

interface ContactAvatarProps {
  firstName: string;
  lastName: string;
  size?: number;
}

export function ContactAvatar({ firstName, lastName, size = 48 }: ContactAvatarProps) {
  const initials = getInitials(firstName, lastName);

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: 'primary.main',
        fontWeight: 600,
        fontSize: size * 0.38,
      }}
    >
      {initials}
    </Avatar>
  );
}

interface TagChipProps {
  tag: ContactTag;
  size?: 'small' | 'medium';
}

export function TagChip({ tag, size = 'small' }: TagChipProps) {
  const color = tagColors[tag] ?? '#64748b';

  return (
    <Chip
      label={tag}
      size={size}
      sx={{
        bgcolor: `${color}18`,
        color,
        borderColor: `${color}40`,
        fontWeight: 500,
      }}
      variant="outlined"
    />
  );
}

interface TagListProps {
  tags: ContactTag[];
}

export function TagList({ tags }: TagListProps) {
  if (tags.length === 0) return null;

  return (
    <Stack direction="row" flexWrap="wrap" gap={0.5}>
      {tags.map((tag) => (
        <TagChip key={tag} tag={tag} />
      ))}
    </Stack>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 2,
      }}
    >
      <Avatar
        sx={{
          width: 72,
          height: 72,
          bgcolor: 'action.hover',
          color: 'text.secondary',
          mx: 'auto',
        }}
      >
        <ContactsOutlinedIcon sx={{ fontSize: 36 }} />
      </Avatar>
      <Box sx={{ mt: 2, mb: 1, typography: 'h6', color: 'text.primary' }}>{title}</Box>
      <Box sx={{ typography: 'body2', color: 'text.secondary', mb: 3, maxWidth: 360, mx: 'auto' }}>
        {description}
      </Box>
      {action}
    </Box>
  );
}
