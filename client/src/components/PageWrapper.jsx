import { motion } from 'framer-motion';

/* ─────────────────────────────────────────────────────────────────
   PageWrapper — Framer Motion page transition wrapper
   Usage: wrap each page's root element with <PageWrapper>
───────────────────────────────────────────────────────────────── */

const variants = {
  initial: { opacity: 0, y: 14, scale: 0.995 },
  animate: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
  },
  exit: {
    opacity: 0, y: -10, scale: 0.995,
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
  },
};

const PageWrapper = ({ children, style, className }) => (
  <motion.div
    variants={variants}
    initial="initial"
    animate="animate"
    exit="exit"
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      minHeight: 0,
      // Allow callers to override (e.g. height:'100vh' for editor)
      ...style,
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export default PageWrapper;
