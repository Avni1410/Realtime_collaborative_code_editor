import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Copy, Check, LayoutDashboard } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ThemeToggle from './ThemeToggle';

/* ─────────────────────────────────────────────────────────────────
   EditorNavbar — with Framer Motion, react-hot-toast, theme toggle
───────────────────────────────────────────────────────────────── */
const EditorNavbar = ({ roomId, username }) => {
  const navigate = useNavigate();
  const [copied,    setCopied]    = useState(false);
  const [logoHover, setLogoHover] = useState(false);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(roomId); }
    catch {
      const el = document.createElement('textarea');
      el.value = roomId; document.body.appendChild(el);
      el.select(); document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
    toast.success('Room ID copied!');
  };

  return (
    <motion.header initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}}
      transition={{duration:0.35,ease:[0.4,0,0.2,1]}}
      style={{ height:'var(--nav-height)',
        background: 'var(--clr-surface)',
        backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
        borderBottom:'1px solid var(--clr-border)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 16px', gap:'14px', zIndex:100, flexShrink:0,
        transition:'background 300ms, border-color 300ms' }}>

      {/* ── Left: Logo + nav ── */}
      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
        <div onMouseEnter={()=>setLogoHover(true)} onMouseLeave={()=>setLogoHover(false)}
          style={{ display:'flex', alignItems:'center', gap:'8px', cursor:'default' }}>
          <motion.div
            animate={{ rotate: logoHover ? -8 : 0, scale: logoHover ? 1.1 : 1 }}
            transition={{ type:'spring', stiffness:300, damping:20 }}
            style={{ width:'28px', height:'28px', borderRadius:'7px',
              background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px',
              boxShadow: logoHover?'0 0 20px rgba(99,102,241,0.6)':'0 0 12px rgba(99,102,241,0.35)',
              transition:'box-shadow 250ms' }}>⌨️</motion.div>
          <span style={{ fontWeight:'800', fontSize:'15px', letterSpacing:'-0.03em', color:'var(--clr-text)' }}>
            CodeCollab
          </span>
        </div>

        <span style={{ color:'var(--clr-border-light)', fontSize:'18px', userSelect:'none' }}>/</span>

        <motion.button whileHover={{x:-2,color:'#a5b4fc'}} whileTap={{scale:0.92}}
          onClick={()=>navigate('/')}
          style={{ display:'flex', alignItems:'center', gap:'5px', padding:'5px 10px',
            borderRadius:'6px', border:'none', background:'transparent',
            color:'var(--clr-text-muted)', fontSize:'13px', fontWeight:'500', cursor:'pointer',
            transition:'color 150ms, background 150ms' }}
          onMouseEnter={e=>e.currentTarget.style.background='rgba(99,102,241,0.10)'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          <Home size={13} strokeWidth={2} />
          Home
        </motion.button>

        <motion.button whileHover={{x:-2,color:'#a5b4fc'}} whileTap={{scale:0.92}}
          onClick={()=>navigate('/dashboard')}
          style={{ display:'flex', alignItems:'center', gap:'5px', padding:'5px 10px',
            borderRadius:'6px', border:'none', background:'transparent',
            color:'var(--clr-text-muted)', fontSize:'13px', fontWeight:'500', cursor:'pointer',
            transition:'color 150ms, background 150ms' }}
          onMouseEnter={e=>e.currentTarget.style.background='rgba(99,102,241,0.10)'}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          <LayoutDashboard size={13} strokeWidth={2} />
          Dashboard
        </motion.button>
      </div>

      {/* ── Center: Room ID chip ── */}
      <motion.div whileHover={{ borderColor:'rgba(99,102,241,0.4)', background:'rgba(99,102,241,0.10)' }}
        style={{ display:'flex', alignItems:'center', gap:'8px', padding:'6px 12px 6px 14px',
          borderRadius:'9px', background:'rgba(99,102,241,0.07)',
          border:'1px solid rgba(99,102,241,0.18)', maxWidth:'340px', overflow:'hidden',
          transition:'background 200ms, border-color 200ms' }}>
        <span style={{ fontSize:'10px', color:'var(--clr-text-dim)', flexShrink:0,
          fontWeight:'600', letterSpacing:'0.08em' }}>ROOM</span>
        <span style={{ fontFamily:'var(--font-mono)', fontSize:'13px', color:'#c084fc',
          fontWeight:'600', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
          letterSpacing:'0.02em', flex:1, minWidth:0 }}>
          {roomId}
        </span>

        {/* Copy button */}
        <motion.button id="nav-copy-room-id" onClick={handleCopy}
          whileHover={{ scale:1.05 }} whileTap={{ scale:0.88 }}
          title="Copy Room ID"
          style={{ display:'flex', alignItems:'center', gap:'4px', border:'none',
            background: copied?'rgba(16,185,129,0.2)':'rgba(99,102,241,0.10)',
            borderRadius:'6px', padding:'4px 9px', cursor:'pointer',
            color: copied?'#10b981':'var(--clr-text-dim)',
            fontSize:'11px', fontWeight:'700', letterSpacing:'0.05em',
            transition:'all 180ms', flexShrink:0,
            boxShadow: copied?'0 0 10px rgba(16,185,129,0.3)':'none' }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copied?'check':'copy'}
              initial={{scale:0.6,opacity:0,rotate:-15}}
              animate={{scale:1,opacity:1,rotate:0}}
              exit={{scale:0.6,opacity:0,rotate:15}}
              transition={{duration:0.18}}>
              {copied ? <Check size={12} strokeWidth={3} /> : <Copy size={12} strokeWidth={2} />}
            </motion.span>
          </AnimatePresence>
          {copied ? 'Copied!' : 'Copy'}
        </motion.button>
      </motion.div>

      {/* ── Right: Theme + User ── */}
      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
        <ThemeToggle size="sm" />

        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <div style={{ position:'relative', flexShrink:0 }}>
            <motion.div whileHover={{ scale:1.08 }}
              style={{ width:'32px', height:'32px', borderRadius:'50%',
                background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:'800', fontSize:'13px', color:'#fff',
                boxShadow:'0 0 12px rgba(99,102,241,0.35)', cursor:'default' }}
              title={username}>
              {(username||'A')[0].toUpperCase()}
            </motion.div>
            {/* Ring pulse */}
            <div style={{ position:'absolute', inset:'-4px', borderRadius:'50%',
              border:'2px solid rgba(99,102,241,0.3)',
              animation:'ripple-out 2.5s ease-out infinite' }} />
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:'1px' }}>
            <span style={{ fontSize:'12px', color:'var(--clr-text)', fontWeight:'700', lineHeight:1.2 }}>
              {username||'Anonymous'}
            </span>
            <span style={{ fontSize:'10px', fontWeight:'500', lineHeight:1.2,
              display:'flex', alignItems:'center', gap:'4px', color:'var(--clr-success)' }}>
              <span className="pulse-dot" style={{width:'5px',height:'5px'}} /> Online
            </span>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default EditorNavbar;
