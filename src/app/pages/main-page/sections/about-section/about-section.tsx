import { Typography } from '@mui/material';
import styles from './about-section.module.scss';

const AboutSection = () => (
  <section
    id="about"
    data-section-id="about"
    aria-labelledby="about-heading"
    className={styles.aboutSection}
  >
    <div className={styles.content}>
      <div className={styles.intro}>
        <Typography
          id="about-heading"
          component="h2"
          className={styles.heading}
        >
          About me
        </Typography>
        <div className={styles.portraitFrame}>
          <div className={styles.portraitCrop}>
            <img
              className={styles.portrait}
              src={`${import.meta.env.BASE_URL}images/about/jacob-rosa-portrait.png`}
              alt="Jacob Rosa"
            />
          </div>
        </div>
      </div>
      <div
        className={styles.bio}
        role="region"
        aria-label="Biography"
        tabIndex={0}
      >
        <Typography>
          I’m a Full-Stack Software Engineer with over 3 years of experience
          building enterprise applications. I believe great engineering is about
          understanding the problem, choosing the right solution, and following
          through on what you commit to.
        </Typography>
        <Typography>
          I pay close attention to the details that make a difference, from
          overlooked requirements and edge cases to user experience and code
          maintainability. At Comerica, I independently built a micro-frontend
          for two banking applications, delivered it ahead of schedule, and even
          worked through backend integration issues to help keep the project
          moving.
        </Typography>
        <Typography>
          My experience now spans frontend and backend development, cloud
          technologies, and AI engineering, including retrieval-augmented
          generation (RAG) and vector search.
        </Typography>
        <Typography>
          What drives me most is building software that genuinely helps people.
          I value clear communication, strong teamwork, and taking ownership of
          my work. For me, success isn’t just delivering working code. It’s
          delivering something useful, reliable, and thoughtfully built.
        </Typography>
      </div>
    </div>
  </section>
);

export default AboutSection;
