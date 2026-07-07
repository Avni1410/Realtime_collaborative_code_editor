import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Plus, Clock, Code2, LogOut,
  Folder, Zap, ArrowRight, Home, Trash2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import PageWrapper from '../components/PageWrapper';
import ThemeToggle from '../components/ThemeToggle';
import RoomCard    from '../components/RoomCard';
import { useTheme } from '../context/ThemeContext';

/* ── localStorage helpers ── */
const STORAGE_KEY = 'cc_recent_rooms';

function loadRooms() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function saveRooms(rooms) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms)); }
  catch {}
}
function addRoom(id, language='javascript') {
  const rooms = loadRooms().filter(r => r.id !== id);
  rooms.unshift({ id, language, visitedAt: Date.now() });
  saveRooms(rooms.slice(0, 20));
}

function generateRoomId() {
  const w1 = ['swift','bright','clean','sharp','vivid','bold','calm','keen'];
  const w2 = ['pixel','loop','scope','stack','wave','node','bit','spark'];
  return `${w1[~~(Math.random()*w1.length)]}-${w2[~~(Math.random()*w2.length)]}-${~~(Math.random()*900+100)}`;
}

/* ── Stats helpers ── */
function todayCount() {
  const today = new Date().toDateString();
  try {
    const sessions = JSON.parse(localStorage.getItem('cc_sessions_today') || '{}');
    return sessions[today] || 0;
  } catch { return 0; }
}
function bumpToday() {
  const today = new Date().toDateString();
  try {
    const s = JSON.parse(localStorage.getItem('cc_sessions_today') || '{}');
    s[today] = (s[today] || 0) + 1;
    localStorage.setItem('cc_sessions_today', JSON.stringify(s));
  } catch {}
}

/* ═══════════════════════════════════════════════════════════════ */
const Dashboard = () => {
  const navigate  = useNavigate();
  const { theme } = useTheme();
  const username  = sessionStorage.getItem('username') || '';

  const [rooms,      setRooms]      = useState(loadRooms);
  const [newUsername,setNewUsername]= useState(username);
  const [newRoomId,  setNewRoomId]  = useState('');
  const [userFocused,setUserFocused]= useState(false);
  const [roomFocused,setRoomFocused]= useState(false);
  const [activeNav,  setActiveNav]  = useState('rooms');

  /* Redirect if no username AND no rooms */
  useEffect(() => {
    if (!username && rooms.length === 0) navigate('/');
  }, [username, rooms.length, navigate]);

  const handleDelete = useCallback((id) => {
    setRooms(prev => {
      const next = prev.filter(r => r.id !== id);
      saveRooms(next);
      return next;
    });
    toast.success('Room removed');
  }, []);

  const handleClearAll = () => {
    setRooms([]); saveRooms([]);
    toast('All rooms cleared', { icon: '🗑️' });
  };

  const handleJoin = (e) => {
    e.preventDefault();
    const u = newUsername.trim();
    const r = newRoomId.trim();
    if (!u || !r) { toast.error('Enter username and room ID'); return; }
    sessionStorage.setItem('username', u);
    addRoom(r);
    bumpToday();
    navigate(`/editor/${r}`);
  };

  const handleCreate = () => {
    const u = newUsername.trim();
    if (!u) { toast.error('Enter a username first'); return; }
    const id = generateRoomId();
    sessionStorage.setItem('username', u);
    addRoom(id);
    bumpToday();
    toast.success(`Room "${id}" created!`);
    navigate(`/editor/${id}`);
  };

  const inputStyle = (focused) => ({
    width:'100%', padding:'10px 12px',
    background: focused?'var(--clr-surface-3)':'var(--clr-surface-2)',
    border:`1px solid ${focused?'rgba(99,102,241,0.65)':'var(--clr-border)'}`,
    borderRadius:'9px', color:'var(--clr-text)',
    fontSize:'13.5px', outline:'none', boxSizing:'border-box',
    transition:'border-color 200ms, box-shadow 200ms, background 200ms',
    boxShadow: focused?'0 0 0 3px rgba(99,102,241,0.13)':'none',
    fontFamily:'var(--font-base)',
  });

  const NAV = [
    { id:'rooms',     label:'Rooms',     icon:Folder  },
    { id:'quickjoin', label:'Quick Join', icon:Zap     },
  ];

  return (
    <PageWrapper>
      <div style={{ height:'100vh', display:'flex', background:'var(--clr-bg)', overflow:'hidden' }}>

        {/* ── Left nav ── */}
        <motion.aside initial={{x:-240,opacity:0}} animate={{x:0,opacity:1}}
          transition={{duration:0.35,ease:[0.4,0,0.2,1]}}
          style={{ width:'220px', minWidth:'220px', background:'var(--clr-surface)',
            borderRight:'1px solid var(--clr-border)', display:'flex', flexDirection:'column',
            padding:'0 0 16px', height:'100%' }}>

          {/* Logo */}
          <div style={{ padding:'18px 20px 16px', borderBottom:'1px solid var(--clr-border)',
            display:'flex', alignItems:'center', gap:'10px' }}>
            <motion.div whileHover={{rotate:-8,scale:1.1}} transition={{type:'spring',stiffness:300}}
              style={{ width:'28px', height:'28px', borderRadius:'7px', background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px',
                boxShadow:'0 0 12px rgba(99,102,241,0.35)' }}>⌨️</motion.div>
            <span style={{ fontWeight:'800', fontSize:'15px', letterSpacing:'-0.03em', color:'var(--clr-text)' }}>
              CodeCollab
            </span>
          </div>

          {/* Nav items */}
          <nav style={{ flex:1, padding:'12px 8px', display:'flex', flexDirection:'column', gap:'2px' }}>
            {NAV.map(item => (
              <motion.button key={item.id} onClick={()=>setActiveNav(item.id)}
                whileHover={{ x:3 }} whileTap={{ scale:0.96 }}
                style={{ display:'flex', alignItems:'center', gap:'10px',
                  padding:'9px 12px', borderRadius:'8px', border:'none', cursor:'pointer',
                  background: activeNav===item.id?'rgba(99,102,241,0.14)':'transparent',
                  color: activeNav===item.id?'#a5b4fc':'var(--clr-text-muted)',
                  fontSize:'13.5px', fontWeight: activeNav===item.id?'600':'400',
                  textAlign:'left', width:'100%', transition:'background 150ms, color 150ms',
                  borderLeft: activeNav===item.id?'2px solid #6366f1':'2px solid transparent' }}>
                <item.icon size={15} strokeWidth={2} />
                {item.label}
              </motion.button>
            ))}

            <div style={{ height:'1px', background:'var(--clr-border)', margin:'8px 4px' }} />

            <motion.button whileHover={{x:3}} whileTap={{scale:0.96}}
              onClick={()=>navigate('/')}
              style={{ display:'flex', alignItems:'center', gap:'10px', padding:'9px 12px',
                borderRadius:'8px', border:'none', cursor:'pointer', background:'transparent',
                color:'var(--clr-text-muted)', fontSize:'13.5px', fontWeight:'400',
                textAlign:'left', width:'100%', transition:'background 150ms, color 150ms',
                borderLeft:'2px solid transparent' }}
              onMouseEnter={e=>{e.currentTarget.style.color='var(--clr-text)';e.currentTarget.style.background='var(--clr-surface-2)';}}
              onMouseLeave={e=>{e.currentTarget.style.color='var(--clr-text-muted)';e.currentTarget.style.background='transparent';}}>
              <Home size={15} strokeWidth={2} /> Home
            </motion.button>
          </nav>

          {/* User info */}
          <div style={{ padding:'12px 16px', borderTop:'1px solid var(--clr-border)',
            display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ width:'32px', height:'32px', borderRadius:'50%', flexShrink:0,
              background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontWeight:'800', fontSize:'13px', color:'#fff' }}>
              {(username||'?')[0].toUpperCase()}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:'12.5px', fontWeight:'700', color:'var(--clr-text)',
                overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {username||'Guest'}
              </div>
              <div style={{ fontSize:'10px', color:'var(--clr-success)', fontWeight:'500',
                display:'flex', alignItems:'center', gap:'4px' }}>
                <span className="pulse-dot" style={{width:'5px',height:'5px'}} /> Online
              </div>
            </div>
            <ThemeToggle size="sm" />
          </div>
        </motion.aside>

        {/* ── Main content ── */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>

          {/* Top bar */}
          <motion.div initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}} transition={{delay:0.15,duration:0.35}}
            style={{ height:'60px', borderBottom:'1px solid var(--clr-border)',
              background:'var(--clr-surface)', display:'flex', alignItems:'center',
              justifyContent:'space-between', padding:'0 28px', flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
              <LayoutDashboard size={18} color="var(--clr-primary)" strokeWidth={2} />
              <span style={{ fontWeight:'700', fontSize:'16px', color:'var(--clr-text)' }}>Dashboard</span>
            </div>
            <motion.button whileHover={{scale:1.04}} whileTap={{scale:0.95}}
              onClick={handleCreate}
              style={{ display:'flex', alignItems:'center', gap:'7px', padding:'8px 18px',
                borderRadius:'9px', border:'none', cursor:'pointer',
                background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                color:'#fff', fontWeight:'700', fontSize:'13px',
                boxShadow:'0 4px 16px rgba(99,102,241,0.35)' }}>
              <Plus size={15} strokeWidth={2.5} /> New Room
            </motion.button>
          </motion.div>

          {/* Scrollable body */}
          <div style={{ flex:1, overflowY:'auto', padding:'28px' }}>
            <AnimatePresence mode="wait">

              {/* ── ROOMS TAB ── */}
              {activeNav === 'rooms' && (
                <motion.div key="rooms" initial={{opacity:0,x:12}} animate={{opacity:1,x:0}}
                  exit={{opacity:0,x:-12}} transition={{duration:0.25}}>

                  {/* Stats */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:'14px', marginBottom:'28px' }}>
                    {[
                      { label:'Rooms Visited', value:rooms.length, icon:Folder,  color:'#6366f1' },
                      { label:'Sessions Today', value:todayCount(),  icon:Zap,    color:'#10b981' },
                      { label:'Last Active',    value: rooms[0] ? new Date(rooms[0].visitedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : '—',
                        icon:Clock, color:'#f59e0b' },
                    ].map((s,i) => (
                      <motion.div key={s.label}
                        initial={{opacity:0,y:16,scale:0.97}} animate={{opacity:1,y:0,scale:1}}
                        transition={{delay:i*0.07,duration:0.4,ease:[0.4,0,0.2,1]}}
                        style={{ background:'var(--clr-surface)', border:'1px solid var(--clr-border)',
                          borderRadius:'12px', padding:'16px 18px',
                          display:'flex', alignItems:'center', gap:'12px' }}>
                        <div style={{ width:'36px', height:'36px', borderRadius:'9px', flexShrink:0,
                          background:`${s.color}18`, border:`1px solid ${s.color}30`,
                          display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <s.icon size={16} color={s.color} strokeWidth={2} />
                        </div>
                        <div>
                          <motion.div key={s.value} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}
                            style={{ fontSize:'20px', fontWeight:'800', color:'var(--clr-text)', lineHeight:1.2 }}>
                            {s.value}
                          </motion.div>
                          <div style={{ fontSize:'11.5px', color:'var(--clr-text-muted)', fontWeight:'500' }}>
                            {s.label}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Recent rooms */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
                    <h2 style={{ fontSize:'15px', fontWeight:'700', color:'var(--clr-text)' }}>Recent Rooms</h2>
                    {rooms.length > 0 && (
                      <motion.button whileHover={{color:'#ef4444'}} whileTap={{scale:0.92}}
                        onClick={handleClearAll}
                        style={{ background:'none', border:'none', cursor:'pointer',
                          color:'var(--clr-text-dim)', fontSize:'12px', fontWeight:'600',
                          display:'flex', alignItems:'center', gap:'4px', transition:'color 150ms' }}>
                        <Trash2 size={12} strokeWidth={2} /> Clear all
                      </motion.button>
                    )}
                  </div>

                  <AnimatePresence>
                    {rooms.length === 0 ? (
                      <motion.div initial={{opacity:0,scale:0.97}} animate={{opacity:1,scale:1}}
                        style={{ textAlign:'center', padding:'60px 24px',
                          background:'var(--clr-surface)', border:'1px dashed var(--clr-border)',
                          borderRadius:'16px' }}>
                        <motion.div animate={{y:[0,-8,0]}} transition={{duration:3,repeat:Infinity,ease:'easeInOut'}}
                          style={{ fontSize:'40px', marginBottom:'16px' }}>📂</motion.div>
                        <div style={{ color:'var(--clr-text)', fontWeight:'700', fontSize:'16px', marginBottom:'6px' }}>
                          No rooms yet
                        </div>
                        <div style={{ color:'var(--clr-text-muted)', fontSize:'13px', marginBottom:'20px' }}>
                          Create or join a room to get started.
                        </div>
                        <motion.button whileHover={{scale:1.04}} whileTap={{scale:0.96}}
                          onClick={()=>setActiveNav('quickjoin')}
                          style={{ display:'inline-flex', alignItems:'center', gap:'6px', padding:'9px 20px',
                            borderRadius:'9px', border:'none', cursor:'pointer',
                            background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                            color:'#fff', fontWeight:'700', fontSize:'13px' }}>
                          <Zap size={14} strokeWidth={2.5} /> Quick Join
                        </motion.button>
                      </motion.div>
                    ) : (
                      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:'14px' }}>
                        {rooms.map((room,i) => (
                          <RoomCard key={room.id} room={room} onDelete={handleDelete} index={i} />
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* ── QUICK JOIN TAB ── */}
              {activeNav === 'quickjoin' && (
                <motion.div key="quickjoin" initial={{opacity:0,x:12}} animate={{opacity:1,x:0}}
                  exit={{opacity:0,x:-12}} transition={{duration:0.25}}
                  style={{ maxWidth:'440px' }}>
                  <h2 style={{ fontSize:'18px', fontWeight:'800', color:'var(--clr-text)', marginBottom:'6px' }}>Quick Join</h2>
                  <p style={{ color:'var(--clr-text-muted)', fontSize:'13.5px', marginBottom:'28px' }}>
                    Enter your name and a room ID to start collaborating instantly.
                  </p>

                  <div style={{ background:'var(--clr-surface)', border:'1px solid var(--clr-border)',
                    borderRadius:'16px', padding:'28px' }}>
                    <form onSubmit={handleJoin} noValidate>
                      <div style={{ display:'flex', flexDirection:'column', gap:'12px', marginBottom:'16px' }}>
                        <div>
                          <label style={{ display:'block', fontSize:'11.5px', fontWeight:'600',
                            color:'var(--clr-text-muted)', marginBottom:'6px', letterSpacing:'0.06em',
                            textTransform:'uppercase' }}>Username</label>
                          <input id="dash-username" type="text" placeholder="Your display name"
                            value={newUsername} onChange={e=>setNewUsername(e.target.value)}
                            onFocus={()=>setUserFocused(true)} onBlur={()=>setUserFocused(false)}
                            style={inputStyle(userFocused)} autoComplete="off" spellCheck="false" />
                        </div>
                        <div>
                          <label style={{ display:'block', fontSize:'11.5px', fontWeight:'600',
                            color:'var(--clr-text-muted)', marginBottom:'6px', letterSpacing:'0.06em',
                            textTransform:'uppercase' }}>Room ID</label>
                          <input id="dash-roomid" type="text" placeholder="e.g. swift-pixel-391"
                            value={newRoomId} onChange={e=>setNewRoomId(e.target.value)}
                            onFocus={()=>setRoomFocused(true)} onBlur={()=>setRoomFocused(false)}
                            autoComplete="off" spellCheck="false"
                            style={{ ...inputStyle(roomFocused), fontFamily:'var(--font-mono)' }} />
                        </div>
                      </div>

                      <motion.button type="submit" whileHover={{scale:1.02,boxShadow:'0 8px 28px rgba(99,102,241,0.45)'}}
                        whileTap={{scale:0.96}}
                        style={{ width:'100%', padding:'13px', borderRadius:'9px', border:'none',
                          background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff',
                          fontWeight:'700', fontSize:'14px', cursor:'pointer',
                          display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
                          boxShadow:'0 4px 16px rgba(99,102,241,0.3)', marginBottom:'12px' }}>
                        <ArrowRight size={16} strokeWidth={2.5} /> Join Room
                      </motion.button>

                      <motion.button type="button" onClick={handleCreate}
                        whileHover={{scale:1.02,borderColor:'rgba(99,102,241,0.5)'}} whileTap={{scale:0.96}}
                        style={{ width:'100%', padding:'12px', borderRadius:'9px',
                          border:'1px solid var(--clr-border)', background:'rgba(99,102,241,0.05)',
                          color:'#a5b4fc', fontWeight:'600', fontSize:'13.5px', cursor:'pointer',
                          display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
                          transition:'background 150ms, border-color 150ms' }}>
                        <Plus size={15} strokeWidth={2.5} /> Create New Room
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Dashboard;
