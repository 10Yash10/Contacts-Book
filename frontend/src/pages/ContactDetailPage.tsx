import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BusinessIcon from '@mui/icons-material/Business';
import NotesIcon from '@mui/icons-material/Notes';
import { motion } from 'framer-motion';
import { ContactAvatar, TagList } from '@/components/ContactAvatar';
import { ContactLink } from '@/components/ContactLink';
import { PageLoader } from '@/components/PageLoader';
import { getApiErrorMessage } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { useContactStore } from '@/store/contactStore';
import { getFullName } from '@/utils/validation';

export function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const contact = useContactStore((s) => s.getContact(id ?? ''));
  const fetchContact = useContactStore((s) => s.fetchContact);
  const deleteContact = useContactStore((s) => s.deleteContact);
  const [loading, setLoading] = useState(!contact);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (contact) {
      setLoading(false);
      return;
    }
    fetchContact(id).then(() => setLoading(false));
  }, [id, contact, fetchContact]);

  if (loading) {
    return <PageLoader />;
  }

  if (!contact) {
    return <Navigate to="/" replace />;
  }

  const handleDelete = async () => {
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteContact(contact.id);
      navigate('/');
    } catch (error) {
      setDeleteError(getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    if (isAuthenticated) {
      navigate(`/contacts/${contact.id}/edit`);
    } else {
      navigate('/login', { state: { from: `/contacts/${contact.id}/edit` } });
    }
  };

  const detailItems = [
    {
      icon: <EmailIcon fontSize="small" />,
      label: 'Email',
      content: <ContactLink type="email" value={contact.email} variant="body1" />,
    },
    {
      icon: <PhoneIcon fontSize="small" />,
      label: 'Phone',
      content: <ContactLink type="phone" value={contact.phone} variant="body1" />,
    },
    {
      icon: <BusinessIcon fontSize="small" />,
      label: 'Company',
      content: (
        <Typography variant="body1">{contact.company || '—'}</Typography>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/')}
        sx={{ mb: 2 }}
        color="inherit"
      >
        Back to list
      </Button>

      <Card>
        <CardContent sx={{ p: { xs: 2, md: 4 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            alignItems={{ xs: 'center', sm: 'flex-start' }}
            sx={{ mb: 4 }}
          >
            <ContactAvatar
              firstName={contact.firstName}
              lastName={contact.lastName}
              size={80}
            />
            <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: 'left' } }}>
              <Typography variant="h4" gutterBottom>
                {getFullName(contact.firstName, contact.lastName)}
              </Typography>
              <TagList tags={contact.tags} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Added {new Date(contact.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Typography>
            </Box>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                sx={{ flex: { xs: 1, sm: 'none' } }}
              >
                Edit
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  if (isAuthenticated) {
                    setDeleteOpen(true);
                  } else {
                    navigate('/login', { state: { from: `/contacts/${contact.id}` } });
                  }
                }}
                sx={{ flex: { xs: 1, sm: 'none' } }}
              >
                Delete
              </Button>
            </Stack>
          </Stack>

          {!isAuthenticated && (
            <Alert severity="info" sx={{ mb: 3 }}>
              Sign in to edit or delete contacts.
            </Alert>
          )}

          <Divider sx={{ mb: 3 }} />

          <Stack spacing={2.5}>
            {detailItems.map((item) => (
              <Stack key={item.label} direction="row" spacing={2} alignItems="center">
                <Box sx={{ color: 'primary.main', display: 'flex' }}>{item.icon}</Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  {item.content}
                </Box>
              </Stack>
            ))}

            {contact.notes && (
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box sx={{ color: 'primary.main', display: 'flex', mt: 0.5 }}>
                  <NotesIcon fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Notes
                  </Typography>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {contact.notes}
                  </Typography>
                </Box>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)}>
        <DialogTitle>Delete contact?</DialogTitle>
        <DialogContent>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <DialogContentText>
            Are you sure you want to delete{' '}
            <strong>{getFullName(contact.firstName, contact.lastName)}</strong>? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
}
