import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { IconButton, Typography } from '@mui/material';
import { useEffect, useRef } from 'react';
import { AppCard } from '../../../../components';
import ContactForm from './contact-form';
import styles from './contact-section.module.scss';

const ContactSection = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = window.visualViewport;
    if (!section || !viewport) return;

    const updateViewportInset = () => {
      // Some mobile browsers resize only the visual viewport for the keyboard.
      const inset =
        viewport.scale === 1
          ? Math.max(0, document.documentElement.clientHeight - viewport.height)
          : 0;
      section.style.setProperty('--contact-viewport-inset', `${inset}px`);
    };

    updateViewportInset();
    viewport.addEventListener('resize', updateViewportInset);
    return () => viewport.removeEventListener('resize', updateViewportInset);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-section-id="contact"
      aria-labelledby="contact-heading"
      className={styles.contactSection}
    >
      <AppCard className={styles.contactCard}>
        <div className={styles.intro}>
          <Typography
            id="contact-heading"
            component="h2"
            className={styles.heading}
          >
            Good work starts with a conversation.
          </Typography>
          <Typography className={styles.description}>
            Have a project, opportunity, or question? Let's discuss it.
          </Typography>
          <div className={styles.contactLinks}>
            <IconButton
              href="https://www.linkedin.com/in/jacobrosadev/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className={styles.contactLink}
              disableRipple
            >
              <LinkedInIcon />
            </IconButton>
            <IconButton
              href="mailto:jacobjames1117@gmail.com"
              aria-label="Send an email"
              className={styles.contactLink}
              disableRipple
            >
              <MailOutlineIcon />
            </IconButton>
          </div>
        </div>
        <ContactForm />
      </AppCard>
    </section>
  );
};

export default ContactSection;
