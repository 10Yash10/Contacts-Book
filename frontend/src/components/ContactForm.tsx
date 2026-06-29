import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import type { ContactFormValues, ContactTag } from '@/types/contact';
import { CONTACT_TAGS } from '@/types/contact';
import {
  emptyFormValues,
  hasFormErrors,
  validateContactForm,
} from '@/utils/validation';
import { tagColors } from '@/theme/theme';

interface ContactFormProps {
  initialValues?: ContactFormValues;
  existingEmails: string[];
  currentEmail?: string;
  submitLabel: string;
  onSubmit: (values: ContactFormValues) => void | Promise<void>;
  submitError?: string | null;
  isSubmitting?: boolean;
}

export function ContactForm({
  initialValues,
  existingEmails,
  currentEmail,
  submitLabel,
  onSubmit,
  submitError,
  isSubmitting = false,
}: ContactFormProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState<ContactFormValues>(
    initialValues ?? emptyFormValues(),
  );
  const [errors, setErrors] = useState<ReturnType<typeof validateContactForm>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const runValidation = useCallback(
    (formValues: ContactFormValues) =>
      validateContactForm(formValues, existingEmails, currentEmail),
    [existingEmails, currentEmail],
  );

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const blocker = useBlocker(isDirty);
  const confirmingRef = useRef(false);

  useEffect(() => {
    if (blocker.state !== 'blocked' || confirmingRef.current) return;

    confirmingRef.current = true;
    const proceed = window.confirm('You have unsaved changes. Leave anyway?');
    if (proceed) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
    confirmingRef.current = false;
  }, [blocker]);

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) => {
    const next = { ...valuesRef.current, [field]: value };
    setValues(next);
    setIsDirty(true);

    if (touched[field]) {
      setErrors(runValidation(next));
    }
  };

  const handleBlur = (field: keyof ContactFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(runValidation(valuesRef.current));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = runValidation(valuesRef.current);
    setErrors(validationErrors);
    setTouched({ firstName: true, email: true, phone: true });

    if (!hasFormErrors(validationErrors)) {
      try {
        await onSubmit(valuesRef.current);
        setIsDirty(false);
      } catch {
        // Keep dirty state when save fails
      }
    }
  };

  const handleCancel = useCallback(() => {
    if (isDirty && !window.confirm('You have unsaved changes. Leave anyway?')) {
      return;
    }
    navigate(-1);
  }, [isDirty, navigate]);

  const toggleTag = (tag: ContactTag) => {
    const next = valuesRef.current.tags.includes(tag)
      ? valuesRef.current.tags.filter((t) => t !== tag)
      : [...valuesRef.current.tags, tag];
    updateField('tags', next);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" sx={{ mb: 3 }}>
        {submitLabel === 'Create Contact' ? 'Add Contact' : 'Edit Contact'}
      </Typography>

      {submitError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {submitError}
        </Alert>
      )}

      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="First name"
            required
            fullWidth
            value={values.firstName}
            onChange={(e) => updateField('firstName', e.target.value)}
            onBlur={() => handleBlur('firstName')}
            error={touched.firstName && Boolean(errors.firstName)}
            helperText={touched.firstName && errors.firstName}
          />
          <TextField
            label="Last name"
            fullWidth
            value={values.lastName}
            onChange={(e) => updateField('lastName', e.target.value)}
          />
        </Stack>

        <TextField
          label="Email"
          required
          fullWidth
          type="email"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          onBlur={() => handleBlur('email')}
          error={touched.email && Boolean(errors.email)}
          helperText={touched.email && errors.email}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Phone"
            fullWidth
            value={values.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            error={touched.phone && Boolean(errors.phone)}
            helperText={touched.phone && errors.phone}
            placeholder="+1 (555) 123-4567"
          />
          <TextField
            label="Company"
            fullWidth
            value={values.company}
            onChange={(e) => updateField('company', e.target.value)}
          />
        </Stack>

        <TextField
          label="Notes"
          fullWidth
          multiline
          minRows={3}
          value={values.notes}
          onChange={(e) => updateField('notes', e.target.value)}
        />

        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Tags
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {CONTACT_TAGS.map((tag) => {
              const selected = values.tags.includes(tag);
              const color = tagColors[tag];
              return (
                <Chip
                  key={tag}
                  label={tag}
                  clickable
                  onClick={() => toggleTag(tag)}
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

        <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ pt: 1 }}>
          <Button variant="outlined" color="inherit" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
