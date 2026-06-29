import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent } from '@mui/material';
import { ContactForm } from '@/components/ContactForm';
import { getApiErrorMessage } from '@/api/client';
import { PageLoader } from '@/components/PageLoader';
import { useContactStore } from '@/store/contactStore';
import type { ContactFormValues } from '@/types/contact';

export function EditContactPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const contact = useContactStore((s) => s.getContact(id ?? ''));
  const fetchContact = useContactStore((s) => s.fetchContact);
  const updateContact = useContactStore((s) => s.updateContact);
  const getAllEmails = useContactStore((s) => s.getAllEmails);
  const [loading, setLoading] = useState(!contact);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (contact) {
      setLoading(false);
      return;
    }
    void fetchContact(id).then(() => setLoading(false));
  }, [id, contact, fetchContact]);

  if (loading) {
    return <PageLoader />;
  }

  if (!contact) {
    return <Navigate to="/" replace />;
  }

  const initialValues: ContactFormValues = {
    firstName: contact.firstName,
    lastName: contact.lastName,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    notes: contact.notes,
    tags: contact.tags,
  };

  const handleSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await updateContact(contact.id, values);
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
          key={contact.id}
          initialValues={initialValues}
          existingEmails={getAllEmails()}
          currentEmail={contact.email}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          submitError={submitError}
          isSubmitting={isSubmitting}
        />
      </CardContent>
    </Card>
  );
}
