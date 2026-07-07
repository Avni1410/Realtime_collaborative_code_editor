import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/* ─────────────────────────────────────────────────────────────────
   ThemeToggle — animated sun/moon switcher
   Uses Framer Motion layoutId for the sliding indicator
───────────────────────────────────────────────────────────────── */

const ThemeToggle = ({ size = 'md' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const small  = size === 'sm';

  return (
    <motion.button
      onClick={toggleTheme}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: small ? '5px' : '6px',
        padding: small ? '4px 8px' : '6px 12px',
        borderRadius: '99px',
        border: '1px solid var(--clr-border)',
        background: isDark
          ? 'rgba(99,102,241,0.08)'
          : 'rgba(245,158,11,0.10)',
        cursor: 'pointer',
        color: isDark ? '#a5b4fc' : '#f59e0b',
        fontSize: small ? '11px' : '12px',
        fontWeight: '600',
        letterSpacing: '0.04em',
        transition: 'background 300ms, border-color 300ms, color 300ms',
        borderColor: isDark
          ? 'rgba(99,102,241,0.25)'
          : 'rgba(245,158,11,0.35)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0,   opacity: 1, scale: 1   }}
          exit={{    rotate:  90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          {isDark
            ? <Moon size={small ? 12 : 14} strokeWidth={2.2} />
            : <Sun  size={small ? 12 : 14} strokeWidth={2.2} />
          }
        </motion.span>
      </AnimatePresence>
      {!small && (isDark ? 'Dark' : 'Light')}
    </motion.button>
  );
};

export default ThemeToggle;
