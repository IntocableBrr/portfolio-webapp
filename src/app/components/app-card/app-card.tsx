import type { ReactNode } from 'react';
import styles from './app-card.module.scss';

export type AppCardProps = {
  children: ReactNode;
  className?: string;
};

const AppCard = ({ children, className = '' }: AppCardProps) => (
  <div className={`${styles.card} ${className}`.trim()}>{children}</div>
);

export default AppCard;
