import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@mui/material';
import { ContactForm } from '@/components/ContactForm';
import { getApiErrorMessage } from '@/api/client';
import { useContactStore } from '@/store/contactStore';

export function AddContactPage() {
  const navigate = useNavigate();
  const addContact = useContactStore((s) => s.addContact);
  const getAllEmails = useContactStore((s) => s.getAllEmails);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (values: Parameters<typeof addContact>[0]) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const contact = await addContact(values);
      navigate(`/contacts/${contact.id}`);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, md: 4 } }}>
        <ContactForm
          existingEmails={getAllEmails()}
          submitLabel="Create Contact"
          onSubmit={handleSubmit}
          submitError={submitError}
          isSubmitting={isSubmitting}
        />
      </CardContent>
    </Card>
  );
}
