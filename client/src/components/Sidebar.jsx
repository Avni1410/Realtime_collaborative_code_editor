import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FilePlus, FileCode, FileText, Globe, Braces } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────
   Sidebar — animated file explorer with Framer Motion + lucide icons
───────────────────────────────────────────────────────────────── */

const FILE_TYPES = {
  js:   { color:'#f1e05a', Icon:FileCode },
  jsx:  { color:'#f1e05a', Icon:FileCode },
  ts:   { color:'#3178c6', Icon:FileCode },
  tsx:  { color:'#3178c6', Icon:FileCode },
  css:  { color:'#8b5cf6', Icon:FileText },
  scss: { color:'#8b5cf6', Icon:FileText },
  html: { color:'#e34c26', Icon:Globe    },
  json: { color:'#40a8f5', Icon:Braces   },
};

function getFileType(name) {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  return FILE_TYPES[ext] || { color:'#9999bb', Icon:FileText };
}

const listVariants = {
  hidden: {},
  show:   { transition:{ staggerChildren:0.05 } },
};
const itemVariant = {
  hidden: { opacity:0, x:-12 },
  show:   { opacity:1, x:0, transition:{ duration:0.28, ease:[0.4,0,0.2,1] } },
};

const Sidebar = ({ files=[], activeFileId, setActiveFile, onAddFile }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleCreate = (e) => {
    if (e.key==='Enter' && inputValue.trim()) {
      onAddFile(inputValue.trim());
      setInputValue(''); setIsCreating(false);
    } else if (e.key==='Escape') {
      setIsCreating(false); setInputValue('');
    }
  };

  return (
    <aside style={{ width:'220px', minWidth:'220px', background:'var(--clr-surface)',
      borderRight:'1px solid var(--clr-border)', display:'flex', flexDirection:'column',
      height:'100%', overflow:'hidden', userSelect:'none',
      transition:'background 300ms, border-color 300ms' }}>

      {/* Header */}
      <div style={{ padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'center',
        borderBottom:'1px solid var(--clr-border)' }}>
        <span style={{ fontSize:'10px', fontWeight:'700', color:'var(--clr-text-dim)',
          textTransform:'uppercase', letterSpacing:'0.14em' }}>Explorer</span>

        <motion.button id="sidebar-add-file"
          onClick={()=>setIsCreating(true)}
          whileHover={{ rotate:90, scale:1.1, color:'#a5b4fc', background:'rgba(99,102,241,0.18)' }}
          whileTap={{ scale:0.85 }}
          title="New File"
          style={{ width:'22px', height:'22px', display:'flex', alignItems:'center', justifyContent:'center',
            borderRadius:'5px', border:'none', background:'transparent',
            color:'var(--clr-text-muted)', cursor:'pointer',
            transition:'background 150ms, color 150ms' }}>
          <FilePlus size={15} strokeWidth={2} />
        </motion.button>
      </div>

      {/* New file input */}
      <AnimatePresence>
        {isCreating && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}}
            exit={{height:0,opacity:0}} transition={{duration:0.22,ease:[0.4,0,0.2,1]}}
            style={{ overflow:'hidden', borderBottom:'1px solid var(--clr-border)' }}>
            <div style={{ padding:'8px 12px' }}>
              <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
                <span style={{ position:'absolute', left:'8px', fontSize:'11px',
                  color:'#a5b4fc', fontFamily:'var(--font-mono)', pointerEvents:'none' }}>›</span>
                <input autoFocus id="sidebar-new-file-input"
                  value={inputValue} onChange={e=>setInputValue(e.target.value)}
                  onKeyDown={handleCreate} onBlur={()=>{if(!inputValue)setIsCreating(false);}}
                  placeholder="filename.js"
                  style={{ width:'100%', background:'rgba(13,13,20,0.85)',
                    border:'1px solid rgba(99,102,241,0.55)', borderRadius:'6px',
                    color:'var(--clr-text)', padding:'5px 8px 5px 22px', fontSize:'12.5px',
                    outline:'none', fontFamily:'var(--font-mono)', boxSizing:'border-box',
                    boxShadow:'0 0 0 3px rgba(99,102,241,0.12)' }} />
              </div>
              <div style={{ fontSize:'10px', color:'var(--clr-text-dim)', marginTop:'4px', paddingLeft:'2px' }}>
                ↵ confirm · Esc cancel
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File list */}
      <div style={{ flex:1, overflowY:'auto', padding:'6px 0' }}>
        {files.length===0 && !isCreating && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}}
            style={{ padding:'28px 16px', textAlign:'center',
              color:'var(--clr-text-dim)', fontSize:'12px', lineHeight:1.7 }}>
            <motion.div animate={{y:[0,-6,0]}} transition={{duration:3,repeat:Infinity,ease:'easeInOut'}}
              style={{ fontSize:'26px', marginBottom:'8px', opacity:0.6 }}>📂</motion.div>
            No files yet.<br />
            <span style={{ color:'var(--clr-primary)', cursor:'pointer' }}
              onClick={()=>setIsCreating(true)}>Click + to create one.</span>
          </motion.div>
        )}

        <motion.div variants={listVariants} initial="hidden" animate="show">
          <AnimatePresence>
            {files.map(file => (
              <FileItem key={file.id} file={file}
                isActive={activeFileId===file.id}
                onClick={()=>setActiveFile(file)} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </aside>
  );
};

/* ── File Item ── */
const FileItem = ({ file, isActive, onClick }) => {
  const [hover, setHover] = useState(false);
  const { color, Icon } = getFileType(file.name);

  return (
    <motion.div variants={itemVariant} layout
      onClick={onClick}
      onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
      whileTap={{ scale:0.98 }}
      role="button" tabIndex={0} onKeyDown={e=>e.key==='Enter'&&onClick()}
      style={{ display:'flex', alignItems:'center', gap:'8px', padding:'6px 14px',
        cursor:'pointer',
        background: isActive?'rgba(99,102,241,0.14)':hover?'rgba(255,255,255,0.05)':'transparent',
        borderLeft: isActive?'2px solid rgba(99,102,241,0.85)':hover?'2px solid rgba(99,102,241,0.25)':'2px solid transparent',
        transition:'background 120ms, border-color 120ms' }}>

      <motion.div animate={{ scale: hover?1.15:1 }} transition={{ type:'spring', stiffness:350, damping:20 }}
        style={{ width:'18px', height:'18px', borderRadius:'4px',
          background:`${color}${isActive?'28':'18'}`, border:`1px solid ${color}${isActive?'55':'33'}`,
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          boxShadow: isActive?`0 0 8px ${color}30`:'none' }}>
        <Icon size={10} color={color} strokeWidth={2.5} />
      </motion.div>

      <span style={{ fontSize:'13px', color: isActive?'#dde':hover?'#cccce0':'#9999bb',
        fontWeight: isActive?'600':'400', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
        fontFamily:'var(--font-mono)', transition:'color 120ms', flex:1 }}>
        {file.name}
      </span>

      {isActive && (
        <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:'spring',stiffness:400}}
          style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#6366f1',
            boxShadow:'0 0 6px rgba(99,102,241,0.6)', flexShrink:0 }} />
      )}
    </motion.div>
  );
};

export default Sidebar;