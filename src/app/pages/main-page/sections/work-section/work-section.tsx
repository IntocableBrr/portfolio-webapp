import DownloadIcon from '@mui/icons-material/Download';
import GitHubIcon from '@mui/icons-material/GitHub';
import { IconButton, Typography } from '@mui/material';
import { AppButton, AppScrollStack, AppScrollStackItem, type SectionId } from '../../../../components';
import styles from './work-section.module.scss';

export type WorkSectionProps = {
  onNavigate: (section: SectionId) => void;
};

const WorkSection = ({ onNavigate }: WorkSectionProps) => (
  <section id="work" data-section-id="work" className={styles.workSection}>
    <div className={styles.workHeader}>
      <Typography className={styles.sectionHeading} component="h2" variant="h2">
        My Work
      </Typography>
      <div className={styles.headerActions}>
        <IconButton
          href="https://github.com/intocablebrr"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          className={styles.githubButton}
        >
          <GitHubIcon />
        </IconButton>
        <AppButton
          variant="secondary"
          href="/jacob-rosa_Resume.pdf"
          download
          startIcon={<DownloadIcon />}
        >
          Resume
        </AppButton>
      </div>
    </div>
    <AppScrollStack
      className={styles.workStack}
      onScrollPastEdge={(edge) => onNavigate(edge === 'start' ? 'hero' : 'about')}
    >
      <AppScrollStackItem>
        <div
          className={styles.projectCardContainer}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '1rem',
              fontSize: 'clamp(.8rem, 2vw, 1.5rem)',
            }}
          >
            A full-stack portfolio application built with React, TypeScript, and AWS to showcase projects and handle real user interactions through a production-ready backend.
          </div>
          <div className={styles.projectImageContainer}>
            <img
              className={styles.projectImage}
              src="/images/projects/portfolio.png"
              alt="Portfolio project screenshot"
              loading="eager"
            />
          </div>
        </div>
      </AppScrollStackItem>
    </AppScrollStack>
    <AppButton
      variant="primary"
      className={styles.contactButton}
      onClick={() => onNavigate('contact')}
    >
      Contact me
    </AppButton>
  </section>
);

export default WorkSection;
