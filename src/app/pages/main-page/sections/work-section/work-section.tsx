import DownloadIcon from '@mui/icons-material/Download';
import GitHubIcon from '@mui/icons-material/GitHub';
import { IconButton, Typography } from '@mui/material';
import { AppButton, AppProjectCard, AppScrollStack, AppScrollStackItem, type SectionId } from '../../../../components';
import styles from './work-section.module.scss';

export type WorkSectionProps = {
  onNavigate: (section: SectionId) => void;
};

const projects = [
  {
    id: 'portfolio',
    title: 'My Portfolio Webapp',
    description: 'A full-stack portfolio application built with React, TypeScript, and AWS to showcase projects and handle real user interactions through a production-ready backend.',
    technologies: ['React.ts', 'Node.js', 'AWS', 'MUI', 'PostgreSQL'],
    imageSrc: '/images/projects/portfolio.png',
    imageAlt: 'Portfolio project screenshot',
    githubUrl: 'https://github.com/intocablebrr',
    websiteUrl: 'https://jacobrosadev.com',
  },
  {
    id: 'portfolio',
    title: 'My Portfolio Webapp',
    description: 'A full-stack portfolio application built with React, TypeScript, and AWS to showcase projects and handle real user interactions through a production-ready backend.',
    technologies: ['React.ts', 'Node.js', 'AWS', 'MUI', 'PostgreSQL'],
    imageSrc: '/images/projects/portfolio.png',
    imageAlt: 'Portfolio project screenshot',
    githubUrl: 'https://github.com/intocablebrr',
    websiteUrl: 'https://jacobrosadev.com',
  }
];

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
    {/* <div className={styles.appScrollStackContainer}> */}
      <AppScrollStack
        onScrollPastEdge={(edge) => onNavigate(edge === 'start' ? 'hero' : 'about')}
      >
        {projects.map(({ id, ...project }) => (
          <AppScrollStackItem key={id}>
            <AppProjectCard {...project} />
          </AppScrollStackItem>
        ))}
      </AppScrollStack>
    {/* </div> */}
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
