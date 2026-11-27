import { Typography } from '@mui/material';
import styles from './app-project-card.module.scss';

export interface AppProjectCardProps {
  description: string;
  imageSrc: string;
  imageAlt: string;
}

const AppProjectCard = ({ description, imageSrc, imageAlt }: AppProjectCardProps) => (
  <div className={styles.projectCardContainer}>
    <Typography className={styles.projectDescription} component="p">
      {description}
    </Typography>
    <div className={styles.projectImageContainer}>
      <img className={styles.projectImage} src={imageSrc} alt={imageAlt} loading="eager" />
    </div>
  </div>
);

export default AppProjectCard;
