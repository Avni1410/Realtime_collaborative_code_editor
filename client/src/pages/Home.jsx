import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Lock, Users, Terminal, Rocket, LayoutDashboard } from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../context/ThemeContext';

/* ── Room ID generator ── */
function generateRoomId() {
  const w1 = ['swift','bright','clean','sharp','vivid','bold','calm','keen'];
  const w2 = ['pixel','loop','scope','stack','wave','node','bit','spark'];
  return `${w1[~~(Math.random()*w1.length)]}-${w2[~~(Math.random()*w2.length)]}-${~~(Math.random()*900+100)}`;
}

/* ── Typing cursor hook ── */
function useTypingEffect(words, speed=65, pause=2200) {
  const [display, setDisplay] = useState('');
  const [wi, setWi] = useState(0);
  const [ci, setCi] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const cur = words[wi % words.length];
    let delay = del ? 38 : speed;
    if (!del && ci === cur.length) delay = pause;
    if ( del && ci === 0) { setDel(false); setWi(i=>(i+1)%words.length); return; }
    const t = setTimeout(() => {
      if (!del && ci === cur.length) { setDel(true); }
      else { setCi(i => del?i-1:i+1); setDisplay(cur.slice(0, del?ci-1:ci+1)); }
    }, delay);
    return () => clearTimeout(t);
  }, [ci, del, wi, words, speed, pause]);
  return display;
}

/* ── Data ── */
const HEADING_WORDS = ['Real-time','Collaborative','Code','Editor'];
const TYPING_PHRASES = ['Code together, instantly.','No accounts required.','Live cursors, shared edits.','Share a Room ID and start.'];
const FEATURES = [
  { icon: Zap,      label:'Real-time sync',  color:'#f59e0b', desc:'Changes appear instantly for every collaborator via Yjs CRDT.' },
  { icon: Lock,     label:'Private rooms',    color:'#6366f1', desc:'Rooms are isolated. Share the ID only with your team.' },
  { icon: Users,    label:'Live cursors',     color:'#10b981', desc:'See who is typing and where in real-time.' },
  { icon: Terminal, label:'Run code',         color:'#06b6d4', desc:'Execute JavaScript right in the browser with a built-in console.' },
  { icon: Rocket,   label:'Zero setup',       color:'#c084fc', desc:'No installs, no accounts — just open a room and start coding.' },
];

/* ── Motion variants ── */
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};
const wordVariant = {
  hidden:  { opacity:0, y:22 },
  show:    { opacity:1, y:0, transition:{ duration:0.55, ease:[0.4,0,0.2,1] } },
};
const cardVariant = {
  hidden:  { opacity:0, y:20, scale:0.97 },
  show: (i) => ({ opacity:1, y:0, scale:1, transition:{ delay:i*0.08, duration:0.45, ease:[0.4,0,0.2,1] } }),
};

/* ═══════════════════════════════════════════════════════════════ */
const Home = () => {
  const [username,     setUsername]     = useState('');
  const [roomId,       setRoomId]       = useState('');
  const [userFocused,  setUserFocused]  = useState(false);
  const [roomFocused,  setRoomFocused]  = useState(false);
  const [shake,        setShake]        = useState(false);
  const [mounted,      setMounted]      = useState(false);
  const navigate = useNavigate();
  const { theme } = useTheme();
  const typed = useTypingEffect(TYPING_PHRASES);

  useEffect(() => { const t = setTimeout(()=>setMounted(true),60); return ()=>clearTimeout(t); }, []);

  const triggerShake = () => { setShake(true); setTimeout(()=>setShake(false),500); };

  const handleJoin = useCallback((e) => {
    e.preventDefault();
    if (!username.trim() || !roomId.trim()) { triggerShake(); return; }
    sessionStorage.setItem('username', username.trim());
    navigate(`/editor/${roomId.trim()}`);
  }, [username, roomId, navigate]);

  const handleCreate = useCallback(() => {
    if (!username.trim()) { triggerShake(); return; }
    const id = generateRoomId();
    sessionStorage.setItem('username', username.trim());
    navigate(`/editor/${id}`);
  }, [username, navigate]);

  const inputStyle = (focused) => ({
    width:'100%', padding:'12px 14px 12px 44px',
    background: focused
      ? (theme==='dark'?'rgba(99,102,241,0.06)':'rgba(99,102,241,0.04)')
      : 'var(--clr-surface-2)',
    border:`1px solid ${focused?'rgba(99,102,241,0.65)':'var(--clr-border)'}`,
    borderRadius:'10px', color:'var(--clr-text)',
    fontSize:'14px', outline:'none', boxSizing:'border-box',
    transition:'border-color 220ms, box-shadow 220ms, background 220ms',
    boxShadow: focused?'0 0 0 3px rgba(99,102,241,0.14)':'none',
    fontFamily:'var(--font-base)',
  });

  return (
    <PageWrapper>
      <div style={{ minHeight:'100vh', background:'var(--clr-bg)', display:'flex', flexDirection:'column', position:'relative', overflowX:'hidden' }}>

        {/* ── Animated blobs ── */}
        <div aria-hidden style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0, overflow:'hidden' }}>
          <motion.div animate={{ x:[0,30,-20,0], y:[0,-20,15,0] }} transition={{ duration:14, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', top:'-140px', left:'-140px', width:'560px', height:'560px', borderRadius:'50%',
              background:'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 68%)', filter:'blur(1px)' }} />
          <motion.div animate={{ x:[0,-25,20,0], y:[0,20,-10,0] }} transition={{ duration:18, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', bottom:'-120px', right:'-120px', width:'500px', height:'500px', borderRadius:'50%',
              background:'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 68%)', filter:'blur(2px)' }} />
          <motion.div animate={{ x:[0,15,-15,0], y:[0,25,-15,0] }} transition={{ duration:22, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', top:'40%', right:'-60px', width:'320px', height:'320px', borderRadius:'50%',
              background:'radial-gradient(circle, rgba(6,182,212,0.09) 0%, transparent 70%)', filter:'blur(2px)' }} />
          {/* Grid */}
          <div style={{ position:'absolute', inset:0,
            backgroundImage:`linear-gradient(rgba(99,102,241,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.05) 1px,transparent 1px)`,
            backgroundSize:'60px 60px',
            maskImage:'radial-gradient(ellipse 80% 70% at 50% 0%,black 40%,transparent 100%)',
            WebkitMaskImage:'radial-gradient(ellipse 80% 70% at 50% 0%,black 40%,transparent 100%)',
            animation:'grid-move 10s linear infinite' }} />
        </div>

        {/* ── Navbar ── */}
        <motion.nav initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} transition={{duration:0.4,ease:[0.4,0,0.2,1]}}
          style={{ position:'relative', zIndex:10, height:'60px', display:'flex', alignItems:'center',
            justifyContent:'space-between', padding:'0 40px',
            borderBottom:'1px solid rgba(99,102,241,0.12)',
            background:'var(--clr-bg)', backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
            transition:'background 300ms' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px', fontWeight:'800', fontSize:'18px', color:'var(--clr-text)', letterSpacing:'-0.03em' }}>
            <motion.div whileHover={{ rotate:-10, scale:1.1 }} transition={{ type:'spring', stiffness:300 }}
              style={{ width:'32px', height:'32px', borderRadius:'8px', background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', boxShadow:'0 0 20px rgba(99,102,241,0.45)' }}>
              ⌨️
            </motion.div>
            CodeCollab
          </div>
          <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
            <ThemeToggle size="sm" />
            <motion.button whileHover={{ scale:1.04 }} whileTap={{ scale:0.94 }}
              onClick={() => navigate('/dashboard')}
              style={{ display:'flex', alignItems:'center', gap:'6px', padding:'6px 14px', borderRadius:'8px',
                border:'1px solid var(--clr-border)', background:'var(--clr-surface)', color:'var(--clr-text-muted)',
                fontSize:'13px', fontWeight:'600', cursor:'pointer', transition:'background 150ms, color 150ms' }}
              onMouseEnter={e=>{e.currentTarget.style.color='var(--clr-text)';e.currentTarget.style.background='var(--clr-surface-2)';}}
              onMouseLeave={e=>{e.currentTarget.style.color='var(--clr-text-muted)';e.currentTarget.style.background='var(--clr-surface)';}}>
              <LayoutDashboard size={14} strokeWidth={2} /> Dashboard
            </motion.button>
            <span style={{ fontSize:'11px', padding:'3px 10px', borderRadius:'99px',
              background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)',
              color:'#10b981', fontWeight:'600', letterSpacing:'0.06em',
              display:'flex', alignItems:'center', gap:'5px' }}>
              <span className="pulse-dot" /> LIVE
            </span>
          </div>
        </motion.nav>

        {/* ── Hero ── */}
        <section style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column',
          alignItems:'center', textAlign:'center', padding:'72px 24px 48px' }}>

          {/* Status pill */}
          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.1,duration:0.5}}
            style={{ display:'inline-flex', alignItems:'center', gap:'8px', padding:'6px 18px',
              borderRadius:'99px', background:'rgba(99,102,241,0.10)',
              border:'1px solid rgba(99,102,241,0.24)',
              fontSize:'12.5px', color:'#a5b4fc', fontWeight:'500', marginBottom:'28px',
              animation:'borderGlow 3s ease-in-out infinite' }}>
            <span className="pulse-dot" />
            Powered by Yjs + WebSocket — Always in sync
          </motion.div>

          {/* Heading words stagger */}
          <motion.h1 variants={containerVariants} initial="hidden" animate="show"
            style={{ fontSize:'clamp(2.4rem,6vw,4.4rem)', fontWeight:'900',
              letterSpacing:'-0.04em', lineHeight:1.06, marginBottom:'20px',
              display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'0 16px' }}>
            {HEADING_WORDS.map(w => (
              <motion.span key={w} variants={wordVariant} className="gradient-shimmer"
                style={{ display:'inline-block' }}>{w}</motion.span>
            ))}
          </motion.h1>

          {/* Typing cursor */}
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.55,duration:0.4}}
            style={{ height:'28px', fontSize:'1.05rem', color:'var(--clr-text-muted)',
              marginBottom:'48px', display:'flex', alignItems:'center', gap:'2px' }}>
            <span>{typed}</span>
            <span style={{ display:'inline-block', width:'2px', height:'1.15em',
              background:'var(--clr-primary)', borderRadius:'1px',
              animation:'typing-cursor 0.9s ease-in-out infinite', marginLeft:'1px' }} />
          </motion.div>

          {/* ── CTA Card ── */}
          <motion.div
            initial={{opacity:0,y:28,scale:0.97}}
            animate={shake ? { x:[-8,8,-6,6,-4,4,0], transition:{duration:0.45} } : { opacity:1,y:0,scale:1 }}
            transition={{delay:0.22,duration:0.55,ease:[0.4,0,0.2,1]}}
            style={{ background:'var(--clr-surface)', border:'1px solid var(--clr-border)',
              borderRadius:'20px', padding:'36px 40px', width:'100%', maxWidth:'430px',
              boxShadow:'var(--shadow-lg), inset 0 1px 0 rgba(255,255,255,0.04)',
              backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)' }}>

            <div style={{ fontSize:'13px', fontWeight:'600', color:'var(--clr-text-muted)',
              textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'20px', textAlign:'center' }}>
              Join or Create a Room
            </div>

            <form onSubmit={handleJoin} noValidate>
              <div style={{ display:'flex', flexDirection:'column', gap:'12px', marginBottom:'14px' }}>
                {/* Username */}
                <div style={{ position:'relative' }}>
                  <span style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)',
                    fontSize:'15px', pointerEvents:'none',
                    color: userFocused?'#a5b4fc':'var(--clr-text-dim)',
                    transition:'color 200ms' }}>👤</span>
                  <motion.input id="home-username" type="text" placeholder="Your display name"
                    value={username} onChange={e=>setUsername(e.target.value)}
                    onFocus={()=>setUserFocused(true)} onBlur={()=>setUserFocused(false)}
                    style={inputStyle(userFocused)} autoComplete="off" spellCheck="false"
                    whileFocus={{ scale:1.005 }} />
                </div>
                {/* Room ID */}
                <div style={{ position:'relative' }}>
                  <span style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)',
                    fontSize:'15px', pointerEvents:'none',
                    color: roomFocused?'#a5b4fc':'var(--clr-text-dim)',
                    transition:'color 200ms' }}>🔗</span>
                  <motion.input id="home-roomid" type="text" placeholder="Room ID (e.g. swift-pixel-391)"
                    value={roomId} onChange={e=>setRoomId(e.target.value)}
                    onFocus={()=>setRoomFocused(true)} onBlur={()=>setRoomFocused(false)}
                    style={inputStyle(roomFocused)} autoComplete="off" spellCheck="false"
                    whileFocus={{ scale:1.005 }} />
                </div>
              </div>

              {/* Join button */}
              <motion.button id="btn-join-room" type="submit"
                whileHover={{ scale:1.02, boxShadow:'0 8px 36px rgba(99,102,241,0.55)' }}
                whileTap={{ scale:0.96 }}
                style={{ width:'100%', padding:'14px', borderRadius:'10px', border:'none',
                  background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff',
                  fontWeight:'700', fontSize:'15px', cursor:'pointer', letterSpacing:'0.01em',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
                  boxShadow:'0 4px 20px rgba(99,102,241,0.35)' }}>
                <span>→</span> Join Room
              </motion.button>
            </form>

            <div style={{ display:'flex', alignItems:'center', gap:'12px', margin:'16px 0',
              color:'var(--clr-text-dim)', fontSize:'12px' }}>
              <span style={{ flex:1, height:'1px', background:'var(--clr-border)' }} />or
              <span style={{ flex:1, height:'1px', background:'var(--clr-border)' }} />
            </div>

            {/* Create button */}
            <motion.button id="btn-create-room" type="button" onClick={handleCreate}
              whileHover={{ scale:1.02, borderColor:'rgba(99,102,241,0.5)', background:'rgba(99,102,241,0.12)' }}
              whileTap={{ scale:0.96 }}
              style={{ width:'100%', padding:'13px', borderRadius:'10px',
                border:'1px solid var(--clr-border)', background:'rgba(99,102,241,0.05)',
                color:'#a5b4fc', fontWeight:'600', fontSize:'14px', cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
                transition:'background 150ms, border-color 150ms' }}>
              <motion.span whileHover={{ rotate:90 }} transition={{ type:'spring', stiffness:300 }}
                style={{ display:'inline-block' }}>✦</motion.span>
              Create New Room
            </motion.button>
          </motion.div>
        </section>

        {/* ── Feature Cards ── */}
        <section style={{ position:'relative', zIndex:1, padding:'0 24px 64px', maxWidth:'1100px', margin:'0 auto', width:'100%' }}>
          <motion.div initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}}
            viewport={{once:true}} transition={{duration:0.5}}
            style={{ textAlign:'center', marginBottom:'32px' }}>
            <h2 style={{ fontSize:'1.5rem', fontWeight:'800', color:'var(--clr-text)', marginBottom:'8px' }}>
              Everything you need to code together
            </h2>
            <p style={{ color:'var(--clr-text-muted)', fontSize:'14px' }}>Built for developers. Zero friction.</p>
          </motion.div>

          <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '16px',
            }}
            className="feature-cards-grid">
            {FEATURES.map((f,i) => (
              <motion.div key={f.label} custom={i} variants={cardVariant} initial="hidden"
                whileInView="show" viewport={{once:true}}
                whileHover={{ y:-6, boxShadow:`0 12px 40px ${f.color}22` }}
                style={{ background:'var(--clr-surface)', border:'1px solid var(--clr-border)',
                  borderRadius:'14px', padding:'20px 18px', display:'flex', flexDirection:'column', gap:'12px',
                  transition:'border-color 200ms', cursor:'default' }}>
                <div style={{ width:'38px', height:'38px', borderRadius:'10px',
                  background:`${f.color}18`, border:`1px solid ${f.color}30`,
                  display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <f.icon size={18} color={f.color} strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontSize:'13.5px', fontWeight:'700', color:'var(--clr-text)', marginBottom:'4px' }}>{f.label}</div>
                  <div style={{ fontSize:'12px', color:'var(--clr-text-muted)', lineHeight:1.5 }}>{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default Home;