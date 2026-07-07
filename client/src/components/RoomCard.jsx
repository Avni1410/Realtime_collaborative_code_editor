import { motion } from 'framer-motion';
import { Clock, Code2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/* ─────────────────────────────────────────────────────────────────
   RoomCard — dashboard room card
   Props:
     room: { id, visitedAt, language }
     onDelete: fn(id)
     index: number (for stagger delay)
───────────────────────────────────────────────────────────────── */

const LANG_COLORS = {
  javascript: '#f1e05a',
  typescript: '#3178c6',
  python:     '#3572a5',
  html:       '#e34c26',
  css:        '#563d7c',
};

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const cardVariants = {
  hidden:  { opacity: 0, y: 20, scale: 0.97 },
  visible: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.07, duration: 0.4, ease: [0.4, 0, 0.2, 1] },
  }),
};

const RoomCard = ({ room, onDelete, index = 0 }) => {
  const navigate = useNavigate();
  const lang = room.language || 'javascript';
  const langColor = LANG_COLORS[lang] || '#a5b4fc';

  const goToRoom = () => navigate(`/editor/${room.id}`);

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      layout
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={goToRoom}
      style={{
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: '14px',
        padding: '20px 22px',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Glow on hover */}
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse at top left, ${langColor}12 0%, transparent 65%)`,
          pointerEvents: 'none',
          borderRadius: '14px',
          transition: 'opacity 300ms',
        }}
      />

      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{
          width: '38px', height: '38px', borderRadius: '10px',
          background: `${langColor}18`,
          border: `1px solid ${langColor}35`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Code2 size={18} color={langColor} strokeWidth={2} />
        </div>

        {/* Language badge */}
        <span style={{
          fontSize: '10px', fontWeight: '700',
          padding: '2px 8px', borderRadius: '99px',
          background: `${langColor}18`,
          border: `1px solid ${langColor}35`,
          color: langColor,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-mono)',
        }}>
          {lang}
        </span>
      </div>

      {/* Room ID */}
      <div>
        <div style={{
          fontSize: '14px', fontWeight: '700',
          color: 'var(--clr-text)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.01em',
          marginBottom: '4px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {room.id}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          fontSize: '11.5px', color: 'var(--clr-text-muted)',
        }}>
          <Clock size={11} strokeWidth={2} />
          {timeAgo(room.visitedAt)}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: '8px',
        borderTop: '1px solid var(--clr-border)',
      }}>
        <motion.button
          onClick={(e) => { e.stopPropagation(); onDelete(room.id); }}
          whileHover={{ color: '#ef4444' }}
          whileTap={{ scale: 0.9 }}
          style={{
            background: 'none', border: 'none',
            color: 'var(--clr-text-dim)',
            cursor: 'pointer', fontSize: '11px',
            fontWeight: '600', letterSpacing: '0.04em',
            transition: 'color 150ms',
            padding: '2px 0',
          }}
        >
          Remove
        </motion.button>

        <motion.div
          whileHover={{ x: 3 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            fontSize: '12px', fontWeight: '600',
            color: 'var(--clr-primary)',
          }}
        >
          Open <ArrowRight size={13} strokeWidth={2.5} />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default RoomCard;
