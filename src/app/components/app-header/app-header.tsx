import MenuIcon from '@mui/icons-material/Menu';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState, type FC } from 'react';
import AppButton from '../app-button/app-button';
import JacobRosaLogo from '../jacob-rosa-logo/jacob-rosa-logo';
import styles from './app-header.module.scss';

export type SectionId = 'hero' | 'work' | 'about' | 'contact';

export type AppHeaderProps = {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
};

const navigation: { id: SectionId; label: string }[] = [
  { id: 'hero', label: 'Home' },
  { id: 'work', label: 'My work' },
  { id: 'about', label: 'About me' },
  { id: 'contact', label: 'Contact' },
];

const AppHeader: FC<AppHeaderProps> = ({ activeSection, onNavigate }) => {
  const isMobile = useMediaQuery('(width < 700px)');
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const menuOpen = Boolean(anchorEl);

  useEffect(() => {
    if (!isMobile) setAnchorEl(null);
  }, [isMobile]);

  const navigateTo = (section: SectionId) => {
    onNavigate(section);
    setAnchorEl(null);
  };

  return (
    <header className={styles.header}>
      <a
        className={styles.logoLink}
        href="#hero"
        aria-label="Jacob Rosa, Hero"
        onClick={(event) => {
          event.preventDefault();
          navigateTo('hero');
        }}
      >
        <JacobRosaLogo />
      </a>
      {isMobile ? (
        <>
          <IconButton
            id="header-menu-button"
            className={styles.menuToggle}
            aria-label="Open navigation menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'header-navigation' : undefined}
            onClick={(event) => setAnchorEl(event.currentTarget)}
          >
            <MenuIcon />
          </IconButton>
          <Menu
            id="header-navigation"
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            disableScrollLock
            slotProps={{
              paper: { className: styles.menuPaper },
              list: {
                className: styles.menuList,
                'aria-labelledby': 'header-menu-button',
              },
            }}
          >
            {navigation.map(({ id, label }) => (
              <MenuItem
                key={id}
                component={AppButton}
                variant="navigation"
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => navigateTo(id)}
              >
                {label}
              </MenuItem>
            ))}
          </Menu>
        </>
      ) : (
        <nav className={styles.navigation} aria-label="Main navigation">
          {navigation.map(({ id, label }) => (
            <AppButton
              key={id}
              variant="navigation"
              aria-current={activeSection === id ? 'page' : undefined}
              onClick={() => navigateTo(id)}
            >
              {label}
            </AppButton>
          ))}
        </nav>
      )}
    </header>
  );
};

export default AppHeader;
