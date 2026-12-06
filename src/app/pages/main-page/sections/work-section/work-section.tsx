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
    githubUrl: 'https://github.com/IntocableBrr/portfolio-webapp',
    websiteUrl: 'https://jacobrosadev.com',
  },
  {
    id: 'portfolio',
    title: 'TTB Label Verification',
    description: 'An AI-powered application that streamlines alcohol beverage label verification. It extracts information from label images, compares it against submitted data and government warning requirements, and visually highlights discrepancies. Designed for ease of use, the application supports both individual and batch label verification.',
    technologies: ['Python', 'FastAPI', 'OpenAI API', 'Render'],
    imageSrc: '/images/projects/ttb-label-verification.png',
    imageAlt: 'TTB Label Verification project screenshot',
    githubUrl: 'https://github.com/JacobRosaDev/jacob-rosa-ttb-label-verification',
    websiteUrl: 'https://ttb-label-verification-lwrd.onrender.com/',
  }
];

const WorkSection = ({ onNavigate }: WorkSectionProps) => (
  <section id="work" data-section-id="work" className={styles.workSection}>
    <div className={styles.workHeader}>
      <Typography className={styles.sectionHeading} component="h2" variant="h2">
        My work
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
      onScrollPastEdge={(edge) => onNavigate(edge === 'start' ? 'hero' : 'about')}
    >
      {projects.map(({ id, ...project }) => (
        <AppScrollStackItem key={id}>
          <AppProjectCard {...project} />
        </AppScrollStackItem>
      ))}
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
