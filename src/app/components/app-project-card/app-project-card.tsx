import GitHubIcon from '@mui/icons-material/GitHub';
import { IconButton, Typography } from '@mui/material';
import { AppButton } from '../app-button';
import { AppPill } from '../app-pill';
import styles from './app-project-card.module.scss';

export interface AppProjectCardProps {
  title: string;
  description: string;
  technologies: string[];
  imageSrc: string;
  imageAlt: string;
  githubUrl?: string;
  websiteUrl?: string;
}

const AppProjectCard = ({
  title,
  description,
  technologies,
  imageSrc,
  imageAlt,
  githubUrl,
  websiteUrl,
}: AppProjectCardProps) => (
  <div className={styles.projectCardContainer}>
    <div className={styles.projectImageContainer}>
      <img className={styles.projectImage} src={imageSrc} alt={imageAlt} loading="eager" />
    </div>
    <div className={styles.projectInformation}>
      <div className={styles.titleRow}>
        <Typography className={styles.projectTitle} component="h3">
          {title}
        </Typography>
        {(githubUrl || websiteUrl) && (
          <div className={styles.actions}>
            {githubUrl && (
              <IconButton
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} on GitHub`}
                className={styles.githubButton}
                size="small"
              >
                <GitHubIcon />
              </IconButton>
            )}
            {websiteUrl && (
              <AppButton
                variant="secondary"
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.visitButton}
              >
                Visit
              </AppButton>
            )}
          </div>
        )}
      </div>
      <div className={styles.projectContent} data-scroll-stack-overflow>
        <Typography className={styles.projectDescription} component="p">
          {description}
        </Typography>
        <div className={styles.technologies}>
          {technologies.map((technology) => (
            <span className={styles.technologyPill} key={technology}>
              <AppPill>{technology}</AppPill>
            </span>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default AppProjectCard;
