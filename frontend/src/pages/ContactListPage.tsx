import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import { motion, AnimatePresence } from 'framer-motion';
import { useContactStore, CONTACT_TAGS } from '@/store/contactStore';
import { useAuthStore } from '@/store/authStore';
import { useContactFilters, filterAndSortContacts } from '@/hooks/useContactFilters';
import { ContactAvatar, EmptyState, TagChip } from '@/components/ContactAvatar';
import { ContactLink } from '@/components/ContactLink';
import { PageLoader } from '@/components/PageLoader';
import { getFullName } from '@/utils/validation';
import type { Contact, ContactTag, SortField } from '@/types/contact';
import { tagColors } from '@/theme/theme';

function ContactCard({ contact, onClick }: { contact: Contact; onClick: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        onClick={onClick}
        sx={{
          cursor: 'pointer',
          transition: 'transform 0.15s, box-shadow 0.15s',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 4,
          },
        }}
      >
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <ContactAvatar firstName={contact.firstName} lastName={contact.lastName} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={600} noWrap>
                {getFullName(contact.firstName, contact.lastName)}
              </Typography>
              <ContactLink
                type="email"
                value={contact.email}
                noWrap
                stopPropagation
              />
              {contact.phone && (
                <ContactLink
                  type="phone"
                  value={contact.phone}
                  variant="caption"
                  noWrap
                  stopPropagation
                />
              )}
              {contact.company && (
                <Typography variant="caption" color="text.secondary">
                  {contact.company}
                </Typography>
              )}
            </Box>
          </Stack>
          <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mt: 1.5 }}>
            {contact.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </Stack>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function ContactListPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const contacts = useContactStore((s) => s.contacts);
  const loading = useContactStore((s) => s.loading);
  const error = useContactStore((s) => s.error);
  const fetchContacts = useContactStore((s) => s.fetchContacts);
  const clearError = useContactStore((s) => s.clearError);
  const {
    filters,
    setSearch,
    toggleTag,
    setSortField,
    toggleSortDirection,
    resetFilters,
  } = useContactFilters();

  const filteredContacts = useMemo(
    () => filterAndSortContacts(contacts, filters),
    [contacts, filters],
  );

  const hasActiveFilters =
    filters.search.trim() !== '' || filters.tags.length > 0;

  const handleSort = (field: SortField) => {
    if (filters.sortField === field) {
      toggleSortDirection();
    } else {
      setSortField(field);
    }
  };

  const sortDirectionLabel = filters.sortDirection === 'asc' ? 'A → Z / Oldest' : 'Z → A / Newest';

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleAddContact = () => {
    if (isAuthenticated) {
      navigate('/contacts/new');
    } else {
      navigate('/login', { state: { from: '/contacts/new' } });
    }
  };

  if (loading && contacts.length === 0) {
    return <PageLoader />;
  }

  if (error && contacts.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>
          {error}
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Make sure the backend is running and VITE_API_URL is correct.
        </Typography>
        <Button variant="contained" onClick={() => { clearError(); fetchContacts(); }}>
          Retry
        </Button>
      </Box>
    );
  }

  if (contacts.length === 0) {
    return (
      <EmptyState
        title="No contacts yet"
        description="Start building your network by adding your first contact."
        action={
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleAddContact}
          >
            Add your first contact
          </Button>
        }
      />
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={clearError}>
          {error}
        </Alert>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">Contacts</Typography>
          <Typography variant="body2" color="text.secondary">
            {filteredContacts.length} of {contacts.length} contacts
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={handleAddContact}
          sx={{ alignSelf: { xs: 'stretch', sm: 'auto' } }}
        >
          Add Contact
        </Button>
      </Stack>

      <Stack spacing={2} sx={{ mb: 3 }}>
        <TextField
          placeholder="Search by name, email, or company..."
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Filter by tags
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={0.75}>
              {CONTACT_TAGS.map((tag) => {
                const selected = filters.tags.includes(tag);
                const color = tagColors[tag];
                return (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    clickable
                    onClick={() => toggleTag(tag as ContactTag)}
                    variant={selected ? 'filled' : 'outlined'}
                    sx={{
                      bgcolor: selected ? `${color}22` : 'transparent',
                      color: selected ? color : 'text.secondary',
                      borderColor: selected ? color : 'divider',
                    }}
                  />
                );
              })}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Sort by</InputLabel>
              <Select
                label="Sort by"
                value={filters.sortField}
                onChange={(e) => setSortField(e.target.value as SortField)}
              >
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="dateAdded">Date added</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title={`Direction: ${sortDirectionLabel}`}>
              <IconButton
                onClick={toggleSortDirection}
                aria-label="Toggle sort direction"
                sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}
              >
                {filters.sortDirection === 'asc' ? (
                  <ArrowUpwardIcon fontSize="small" />
                ) : (
                  <ArrowDownwardIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            {hasActiveFilters && (
              <Button
                size="small"
                startIcon={<FilterAltOffIcon />}
                onClick={resetFilters}
                color="inherit"
              >
                Clear
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>

      {filteredContacts.length === 0 ? (
        <EmptyState
          title="No matches found"
          description="Try adjusting your search or tag filters."
          action={
            hasActiveFilters ? (
              <Button variant="outlined" startIcon={<FilterAltOffIcon />} onClick={resetFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : isMobile ? (
        <Stack spacing={2}>
          <AnimatePresence mode="popLayout">
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onClick={() => navigate(`/contacts/${contact.id}`)}
              />
            ))}
          </AnimatePresence>
        </Stack>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={filters.sortField === 'name'}
                    direction={filters.sortDirection}
                    onClick={() => handleSort('name')}
                  >
                    Name
                  </TableSortLabel>
                </TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Tags</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={filters.sortField === 'dateAdded'}
                    direction={filters.sortDirection}
                    onClick={() => handleSort('dateAdded')}
                  >
                    Added
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredContacts.map((contact) => (
                <TableRow
                  key={contact.id}
                  hover
                  onClick={() => navigate(`/contacts/${contact.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <ContactAvatar
                        firstName={contact.firstName}
                        lastName={contact.lastName}
                        size={36}
                      />
                      <Typography variant="body2" fontWeight={500}>
                        {getFullName(contact.firstName, contact.lastName)}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <ContactLink type="email" value={contact.email} stopPropagation />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <ContactLink type="phone" value={contact.phone} stopPropagation />
                  </TableCell>
                  <TableCell>{contact.company || '—'}</TableCell>
                  <TableCell>
                    <Stack direction="row" flexWrap="wrap" gap={0.5}>
                      {contact.tags.map((tag) => (
                        <TagChip key={tag} tag={tag} />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
