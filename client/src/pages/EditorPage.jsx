import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { PanelLeftClose, PanelLeftOpen, Cloud, CloudOff } from 'lucide-react';
import CodeEditor   from '../components/Editor';
import EditorNavbar from '../components/Navbar';
import Sidebar      from '../components/Sidebar';
import PageWrapper  from '../components/PageWrapper';

/* ── localStorage room tracking ── */
function trackRoom(id) {
  const KEY = 'cc_recent_rooms';
  try {
    const rooms = JSON.parse(localStorage.getItem(KEY)||'[]').filter(r=>r.id!==id);
    rooms.unshift({ id, language:'javascript', visitedAt:Date.now() });
    localStorage.setItem(KEY, JSON.stringify(rooms.slice(0,20)));
  } catch {}
}
function bumpSession() {
  const today = new Date().toDateString();
  try {
    const s = JSON.parse(localStorage.getItem('cc_sessions_today')||'{}');
    s[today]=(s[today]||0)+1;
    localStorage.setItem('cc_sessions_today',JSON.stringify(s));
  } catch {}
}

/* ═══════════════════════════════════════════════════════════════ */
const EditorPage = () => {
  const { roomId }  = useParams();
  const navigate    = useNavigate();
  const username    = sessionStorage.getItem('username') || 'Anonymous';

  const [files,        setFiles]        = useState([{ id:'main', name:'main.js' }]);
  const [activeFile,   setActiveFile]   = useState({ id:'main', name:'main.js' });
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [pageReady,    setPageReady]    = useState(false);
  const [sidebarOpen,  setSidebarOpen]  = useState(true);
  const [typingUsers,  setTypingUsers]  = useState([]);
  const [saveState,    setSaveState]    = useState({ isDirty:false, isSaving:false, savedAt:null });

  /* Guard: must have username */
  useEffect(() => {
    if (!sessionStorage.getItem('username')) { navigate('/'); return; }
    trackRoom(roomId);
    bumpSession();
    const t1 = setTimeout(()=>setLoading(false),  1400);
    const t2 = setTimeout(()=>setPageReady(true), 1600);
    return ()=>{ clearTimeout(t1); clearTimeout(t2); };
  }, [roomId, navigate]);

  /* ── File management ── */
  const handleAddFile = useCallback((name) => {
    const id = `file-${Date.now()}`;
    const f  = { id, name };
    setFiles(prev=>[...prev, f]);
    setActiveFile(f);
    toast.success(`Created ${name}`);
  }, []);

  /* ── Users change ── */
  const prevUsersRef = useRef([]);
  const handleUsersChange = useCallback((newUsers) => {
    const prev = prevUsersRef.current;
    const joined = newUsers.filter(u=>u.name!==username&&!prev.some(p=>p.name===u.name));
    const left   = prev.filter(u=>u.name!==username&&!newUsers.some(n=>n.name===u.name));
    joined.forEach(u=>toast(`👤 ${u.name} joined`, { icon:'🟢', duration:2500 }));
    left.forEach  (u=>toast(`${u.name} left`,        { icon:'🔴', duration:2500 }));
    prevUsersRef.current = newUsers;
    setUsers(newUsers);
  }, [username]);

  /* ── Typing ── */
  const handleTypingChange = useCallback((typers) => {
    setTypingUsers(typers.filter(n=>n!==username));
  }, [username]);

  /* ── Sidebar toggle ── */
  const handleSidebarToggle = () => setSidebarOpen(v=>!v);

  /* ════════════════════════
     SKELETON LOADING SCREEN
  ════════════════════════ */
  if (loading) {
    return (
      <motion.div initial={{opacity:0}} animate={{opacity:1}}
        style={{ height:'100vh', background:'var(--clr-bg)', display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Skeleton navbar */}
        <div style={{ height:'52px', background:'var(--clr-surface)', borderBottom:'1px solid var(--clr-border)',
          display:'flex', alignItems:'center', padding:'0 18px', gap:'16px' }}>
          <div className="skeleton" style={{width:'28px',height:'28px',borderRadius:'7px'}} />
          <div className="skeleton" style={{width:'90px',height:'14px'}} />
          <div style={{flex:1}} />
          <div className="skeleton" style={{width:'160px',height:'28px',borderRadius:'8px'}} />
          <div style={{flex:1}} />
          <div className="skeleton" style={{width:'60px',height:'24px',borderRadius:'99px'}} />
          <div className="skeleton" style={{width:'30px',height:'30px',borderRadius:'50%'}} />
        </div>

        {/* Skeleton body */}
        <div style={{display:'flex',flex:1,overflow:'hidden'}}>
          {/* Sidebar skeleton */}
          <div style={{width:'220px',background:'var(--clr-surface)',borderRight:'1px solid var(--clr-border)',
            padding:'14px',display:'flex',flexDirection:'column',gap:'10px'}}>
            <div className="skeleton" style={{height:'10px',width:'60%'}} />
            {[...Array(5)].map((_,i)=>(
              <div key={i} style={{display:'flex',gap:'10px',alignItems:'center'}}>
                <div className="skeleton" style={{width:'18px',height:'18px',borderRadius:'4px',flexShrink:0}} />
                <div className="skeleton" style={{height:'11px',width:`${55+i*8}%`}} />
              </div>
            ))}
          </div>
          {/* Editor skeleton */}
          <div style={{flex:1,display:'flex',flexDirection:'column'}}>
            <div style={{height:'36px',background:'var(--clr-surface-2)',borderBottom:'1px solid var(--clr-border)',
              display:'flex',alignItems:'center',gap:'1px',padding:'0 8px'}}>
              <div className="skeleton" style={{width:'24px',height:'20px',borderRadius:'4px',marginRight:'8px'}} />
              <div className="skeleton" style={{width:'70px',height:'22px',borderRadius:'4px'}} />
            </div>
            <div style={{height:'38px',background:'var(--clr-surface)',borderBottom:'1px solid var(--clr-border)',
              display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 14px'}}>
              <div style={{display:'flex',gap:'8px'}}>
                <div className="skeleton" style={{width:'70px',height:'20px',borderRadius:'4px'}} />
                <div className="skeleton" style={{width:'60px',height:'20px',borderRadius:'4px'}} />
              </div>
              <div className="skeleton" style={{width:'64px',height:'26px',borderRadius:'6px'}} />
            </div>
            <div style={{flex:1,padding:'20px 24px',display:'flex',flexDirection:'column',gap:'10px'}}>
              {[80,60,90,45,70,55,85,40,65,75].map((w,i)=>(
                <div key={i} style={{display:'flex',gap:'16px',alignItems:'center'}}>
                  <div className="skeleton" style={{width:'20px',height:'12px',flexShrink:0}} />
                  <div className="skeleton" style={{height:'12px',width:`${w}%`}} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Connecting badge */}
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}}
          style={{ position:'fixed', bottom:'32px', left:'50%', transform:'translateX(-50%)',
            display:'flex', alignItems:'center', gap:'10px', padding:'10px 20px', borderRadius:'99px',
            background:'rgba(19,19,31,0.9)', border:'1px solid rgba(99,102,241,0.25)',
            backdropFilter:'blur(16px)', boxShadow:'0 4px 24px rgba(0,0,0,0.4)' }}>
          <div style={{ width:'16px', height:'16px', borderRadius:'50%',
            border:'2px solid rgba(99,102,241,0.2)', borderTop:'2px solid #6366f1',
            animation:'spin 0.7s linear infinite' }} />
          <span style={{fontSize:'13px',color:'var(--clr-text-muted)',fontWeight:'500'}}>Connecting to</span>
          <span style={{fontFamily:'var(--font-mono)',fontSize:'12px',color:'#c084fc',fontWeight:'700'}}>{roomId}</span>
        </motion.div>
      </motion.div>
    );
  }

  /* ════════════════════════
     MAIN EDITOR LAYOUT
  ════════════════════════ */
  return (
    <PageWrapper style={{ height:'100vh', overflow:'hidden' }}>
      <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'var(--clr-bg)', overflow:'hidden' }}>

        <EditorNavbar roomId={roomId} username={username} />

        <div style={{ display:'flex', flex:1, overflow:'hidden' }}>

          {/* Sidebar with AnimatePresence */}
          <AnimatePresence initial={false}>
            {sidebarOpen && (
              <motion.div key="sidebar"
                initial={{ width:0, opacity:0 }}
                animate={{ width:220, opacity:1 }}
                exit={{ width:0, opacity:0 }}
                transition={{ duration:0.28, ease:[0.4,0,0.2,1] }}
                style={{ overflow:'hidden', flexShrink:0, display:'flex' }}>
                <Sidebar files={files} activeFileId={activeFile?.id}
                  setActiveFile={setActiveFile} onAddFile={handleAddFile} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Editor panel */}
          <motion.div initial={{opacity:0}} animate={{opacity: pageReady?1:0}}
            transition={{duration:0.3}}
            style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>

            {/* Tab bar */}
            <div style={{ height:'36px', background:'var(--clr-surface-2)',
              borderBottom:'1px solid var(--clr-border)',
              display:'flex', alignItems:'center', overflowX:'auto', flexShrink:0 }}>

              {/* Sidebar toggle */}
              <motion.button id="editor-toggle-sidebar"
                onClick={handleSidebarToggle}
                whileHover={{ background:'rgba(99,102,241,0.10)', color:'#a5b4fc' }}
                whileTap={{ scale:0.9 }}
                title={sidebarOpen?'Hide sidebar':'Show sidebar'}
                style={{ height:'100%', padding:'0 12px', border:'none',
                  borderRight:'1px solid var(--clr-border)',
                  background:'transparent', color:'var(--clr-text-dim)',
                  cursor:'pointer', flexShrink:0, display:'flex', alignItems:'center',
                  transition:'background 150ms, color 150ms' }}>
                {sidebarOpen
                  ? <PanelLeftClose size={15} strokeWidth={2} />
                  : <PanelLeftOpen  size={15} strokeWidth={2} />
                }
              </motion.button>

              {/* File tabs */}
              {files.map(file => (
                <FileTab key={file.id} file={file}
                  isActive={activeFile?.id===file.id}
                  onClick={()=>setActiveFile(file)} />
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {typingUsers.length > 0 && (
                  <motion.div initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}}
                    style={{ display:'flex', alignItems:'center', gap:'6px', padding:'0 14px',
                      fontSize:'11px', color:'var(--clr-text-dim)', fontStyle:'italic', flexShrink:0 }}>
                    <div style={{display:'flex',gap:'3px',alignItems:'center'}}>
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                    {typingUsers[0]} is typing…
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Online users */}
              <AnimatePresence>
                {users.length > 0 && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                    style={{ marginLeft:'auto', display:'flex', alignItems:'center',
                      gap:'6px', padding:'0 14px', flexShrink:0 }}>
                    <span className="pulse-dot" style={{width:'6px',height:'6px'}} />
                    <span style={{ fontSize:'10px', color:'var(--clr-text-dim)',
                      fontWeight:'600', letterSpacing:'0.08em', textTransform:'uppercase' }}>
                      {users.length} Online
                    </span>
                    <div style={{ display:'flex' }}>
                      {users.slice(0,6).map((u,i)=>(
                        <UserAvatar key={i} user={u} index={i} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Save state indicator */}
              <AnimatePresence>
                {(saveState.isDirty || saveState.savedAt) && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                    style={{ padding:'0 14px', display:'flex', alignItems:'center', gap:'4px',
                      fontSize:'11px', color: saveState.isDirty?'var(--clr-warning)':'var(--clr-success)',
                      flexShrink:0 }}>
                    {saveState.isDirty
                      ? <><CloudOff size={11} strokeWidth={2}/> Unsaved</>
                      : <><Cloud    size={11} strokeWidth={2}/> Saved</>
                    }
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Monaco Editor */}
            <div style={{ flex:1, overflow:'hidden' }}>
              <CodeEditor key={`${roomId}-${activeFile?.id}`}
                roomId={roomId} language="javascript"
                onUsersChange={handleUsersChange}
                onTypingChange={handleTypingChange}
                onSaveStateChange={setSaveState} />
            </div>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
};

/* ── File Tab ── */
const FileTab = ({ file, isActive, onClick }) => (
  <motion.button onClick={onClick} whileTap={{ scale:0.96 }}
    style={{ height:'100%', padding:'0 16px', border:'none',
      borderRight:'1px solid var(--clr-border)',
      background: isActive?'var(--clr-surface-3)':'transparent',
      color: isActive?'var(--clr-text)':'var(--clr-text-muted)',
      cursor:'pointer', fontSize:'12.5px', fontFamily:'var(--font-mono)',
      fontWeight: isActive?'600':'400',
      borderBottom: isActive?'2px solid #6366f1':'2px solid transparent',
      whiteSpace:'nowrap', transition:'background 120ms, color 120ms',
      flexShrink:0 }}>
    {file.name}
  </motion.button>
);

/* ── User Avatar ── */
const UserAvatar = ({ user, index }) => {
  const [hover, setHover] = useState(false);
  const initial = (user?.name||'?')[0].toUpperCase();
  const color   = user?.color||'#6366f1';
  return (
    <div style={{ position:'relative', marginLeft: index>0?'-6px':'0', zIndex:10-index }}>
      <motion.div onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
        whileHover={{ scale:1.25, zIndex:20 }}
        style={{ width:'24px', height:'24px', borderRadius:'50%',
          background:`linear-gradient(135deg,${color}55,${color}33)`,
          border:`2px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'10px', fontWeight:'800', color, cursor:'default',
          boxShadow:`0 0 0 1px ${color}40` }}
        title={user?.name}>{initial}
      </motion.div>
      <AnimatePresence>
        {hover && (
          <motion.div initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:4}}
            style={{ position:'absolute', bottom:'calc(100% + 8px)', left:'50%', transform:'translateX(-50%)',
              background:'var(--clr-surface-3)', border:'1px solid var(--clr-border-light)',
              borderRadius:'7px', padding:'4px 10px', fontSize:'11px', fontWeight:'600',
              color:'var(--clr-text)', whiteSpace:'nowrap', boxShadow:'0 6px 20px rgba(0,0,0,0.4)',
              pointerEvents:'none', zIndex:9999 }}>
            <span style={{color,marginRight:'4px'}}>●</span>{user?.name}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditorPage;