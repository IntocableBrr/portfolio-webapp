import { Alert, TextField } from '@mui/material';
import { useState, type SubmitEvent } from 'react';
import { AppButton } from '../../../../components';
import styles from './contact-section.module.scss';

function getContactEndpoint(baseUrl: string | undefined) {
  const value = baseUrl?.trim();
  if (!value || !/^https?:\/\//i.test(value)) return null;

  try {
    const url = new URL(value);
    if (url.username || url.password || url.search || url.hash) return null;

    return `${url.origin}${url.pathname.replace(/\/+$/, '')}/api/contact`;
  } catch {
    return null;
  }
}

const contactEndpoint = getContactEndpoint(import.meta.env.VITE_API_BASE_URL);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [messageTouched, setMessageTouched] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null);

  const isValidEmail = emailPattern.test(email);
  const isValidMessage = message.trim().length >= 10;
  const showEmailError = emailTouched && !isValidEmail;
  const showMessageError = messageTouched && !isValidMessage;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailTouched(true);
    setMessageTouched(true);
    if (isLoading || !isValidEmail || !isValidMessage) return;

    if (!contactEndpoint) {
      setFeedback('error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setName('');
      setEmail('');
      setMessage('');
      setEmailTouched(false);
      setMessageTouched(false);
      setFeedback('success');
    } catch {
      setFeedback('error');
    } finally {
      setLoading(false);
    }
  };

  if (feedback) {
    return (
      <Alert
        className={styles.feedbackAlert}
        severity={feedback}
        onClose={() => setFeedback(null)}
      >
        {feedback === 'success'
          ? 'Message sent successfully!'
          : 'Something went wrong'}
      </Alert>
    );
  }

  return (
    <form className={styles.contactForm} onSubmit={handleSubmit}>
      <TextField
        autoComplete="name"
        className={styles.field}
        disabled={isLoading}
        label="Name"
        name="name"
        onChange={(event) => setName(event.target.value)}
        size="small"
        value={name}
      />
      <TextField
        autoComplete="email"
        className={styles.field}
        disabled={isLoading}
        error={showEmailError}
        helperText={showEmailError ? 'Enter a valid email' : undefined}
        label="Email"
        name="email"
        onBlur={() => setEmailTouched(true)}
        onChange={(event) => setEmail(event.target.value)}
        required
        size="small"
        type="email"
        value={email}
      />
      <TextField
        className={styles.field}
        disabled={isLoading}
        error={showMessageError}
        helperText={
          showMessageError
            ? 'Message must be at least 10 characters'
            : undefined
        }
        label="Message"
        multiline
        name="message"
        onBlur={() => setMessageTouched(true)}
        onChange={(event) => setMessage(event.target.value)}
        required
        rows={4}
        size="small"
        value={message}
      />
      <AppButton
        variant="primary"
        className={styles.sendButton}
        loading={isLoading}
        type="submit"
      >
        Send
      </AppButton>
    </form>
  );
};

export default ContactForm;
