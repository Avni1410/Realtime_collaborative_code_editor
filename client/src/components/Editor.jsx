import { useRef, useState, useEffect, useCallback } from 'react';
import MonacoEditor from '@monaco-editor/react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Terminal, Cloud, CloudOff, Loader2 } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────
   CodeEditor — Monaco + Yjs (sync logic 100% UNCHANGED)
   New UI additions:
   • Auto-save indicator (isDirty / isSaving / savedAt)
   • Typing awareness → onTypingChange(names[])
   • Framer Motion run button, console slide-up
   • Unsaved changes beforeunload warning
───────────────────────────────────────────────────────────────── */

const TYPING_DEBOUNCE_MS  = 1200;
const AUTOSAVE_DEBOUNCE   = 2000;   // ms after last keystroke to mark "saved"

const CodeEditor = ({ roomId, language, onUsersChange, onTypingChange, onSaveStateChange }) => {
  const [editorInstance, setEditorInstance] = useState(null);
  const [outputLines,    setOutputLines]    = useState([]);
  const [showConsole,    setShowConsole]    = useState(false);
  const [isRunning,      setIsRunning]      = useState(false);

  /* Auto-save state */
  const [isDirty,  setIsDirty]  = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt,  setSavedAt]  = useState(null);

  const typingTimerRef  = useRef(null);
  const autosaveTimer   = useRef(null);
  const providerRef     = useRef(null);
  const usernameRef     = useRef(sessionStorage.getItem('username') || 'Anonymous');

  /* Propagate save state up */
  useEffect(() => {
    if (onSaveStateChange) onSaveStateChange({ isDirty, isSaving, savedAt });
  }, [isDirty, isSaving, savedAt, onSaveStateChange]);

  /* Unsaved changes warning */
  useEffect(() => {
    const warn = (e) => {
      if (isDirty) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  /* ── Yjs + WebSocket (unchanged) ─────────────────────── */
  useEffect(() => {
    if (!editorInstance || !roomId) return;

    const username = usernameRef.current;
    const ydoc     = new Y.Doc();
    const provider = new WebsocketProvider('ws://localhost:1234', `room-${roomId}`, ydoc);
    providerRef.current = provider;

    const yText = ydoc.getText('monaco');
    const colors = ['#f1c40f','#e67e22','#e74c3c','#9b59b6','#2ecc71'];
    provider.awareness.setLocalStateField('user', {
      name: username, color: colors[~~(Math.random()*colors.length)], typing: false,
    });

    const updateUsers = () => {
      const states = [...provider.awareness.getStates().values()];
      if (onUsersChange)  onUsersChange(states.filter(s=>s.user).map(s=>s.user));
      if (onTypingChange) {
        const typers = states.filter(s=>s.user&&s.user.typing&&s.user.name!==username).map(s=>s.user.name);
        onTypingChange(typers);
      }
    };
    provider.awareness.on('change', updateUsers);
    updateUsers();

    const binding = new MonacoBinding(yText, editorInstance.getModel(), new Set([editorInstance]), provider.awareness);
    console.log(`Connected: room-${roomId}`);

    return () => {
      provider.awareness.off('change', updateUsers);
      binding.destroy(); provider.disconnect(); ydoc.destroy();
      providerRef.current = null;
      if (onUsersChange)  onUsersChange([]);
      if (onTypingChange) onTypingChange([]);
    };
  }, [editorInstance, roomId]); // eslint-disable-line

  const handleEditorDidMount = (editor) => {
    setEditorInstance(editor);

    editor.onDidChangeModelContent(() => {
      /* Typing awareness */
      const prov = providerRef.current;
      if (prov) {
        prov.awareness.setLocalStateField('user', { ...prov.awareness.getLocalState()?.user, typing:true });
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => {
          prov.awareness.setLocalStateField('user', { ...prov.awareness.getLocalState()?.user, typing:false });
        }, TYPING_DEBOUNCE_MS);
      }

      /* Auto-save indicator */
      setIsDirty(true); setIsSaving(false);
      clearTimeout(autosaveTimer.current);
      autosaveTimer.current = setTimeout(() => {
        setIsSaving(true);
        setTimeout(() => { setIsSaving(false); setIsDirty(false); setSavedAt(new Date()); }, 600);
      }, AUTOSAVE_DEBOUNCE);
    });
  };

  /* ── Run code ── */
  const runCode = useCallback(() => {
    if (!editorInstance) return;
    const code = editorInstance.getValue();
    setIsRunning(true); setShowConsole(true); setOutputLines([]);
    let logs = [];
    const mock = {
      log:   (...a) => logs.push({ type:'log',   text:a.join(' ') }),
      error: (...a) => logs.push({ type:'error',  text:a.join(' ') }),
      warn:  (...a) => logs.push({ type:'warn',   text:a.join(' ') }),
      info:  (...a) => logs.push({ type:'info',   text:a.join(' ') }),
    };
    try {
      new Function('console', code)(mock);
      setOutputLines(logs.length ? logs : [{type:'log',text:'  ✓ Executed with no output.'}]);
    } catch(err) {
      setOutputLines([{type:'error',text:'⚠ '+err.message}]);
    } finally { setIsRunning(false); }
  }, [editorInstance]);

  /* ── Format save time ── */
  const saveLabel = () => {
    if (isSaving) return null;
    if (!savedAt)  return isDirty ? 'Unsaved' : null;
    return `Saved ${savedAt.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`;
  };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column',
      background:'var(--clr-bg)', position:'relative', overflow:'hidden' }}>

      {/* ── Toolbar ── */}
      <div style={{ height:'38px', background:'var(--clr-surface)',
        borderBottom:'1px solid var(--clr-border)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 14px', flexShrink:0, transition:'background 300ms' }}>

        {/* Left: lang badge + console toggle */}
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'10px', fontWeight:'700',
            padding:'2px 8px', borderRadius:'4px', background:'rgba(241,224,90,0.10)',
            border:'1px solid rgba(241,224,90,0.22)', color:'#f1e05a',
            letterSpacing:'0.07em', textTransform:'uppercase' }}>
            {language||'javascript'}
          </span>

          <motion.button id="editor-toggle-console"
            onClick={()=>setShowConsole(v=>!v)}
            whileHover={{ scale:1.04 }} whileTap={{ scale:0.92 }}
            style={{ display:'flex', alignItems:'center', gap:'5px',
              padding:'3px 10px', borderRadius:'5px', cursor:'pointer',
              border:`1px solid ${showConsole?'rgba(99,102,241,0.35)':'var(--clr-border)'}`,
              background: showConsole?'rgba(99,102,241,0.15)':'transparent',
              color: showConsole?'#a5b4fc':'var(--clr-text-dim)',
              fontSize:'11px', fontWeight:'600', letterSpacing:'0.04em',
              transition:'all 150ms' }}>
            <Terminal size={12} strokeWidth={2} /> Terminal
          </motion.button>

          {/* Auto-save indicator */}
          <AnimatePresence>
            {saveLabel() && (
              <motion.div initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}}
                transition={{duration:0.25}}
                style={{ display:'flex', alignItems:'center', gap:'4px',
                  fontSize:'11px', fontWeight:'500',
                  color: isDirty&&!isSaving?'var(--clr-warning)':'var(--clr-success)' }}>
                {isSaving
                  ? <><Loader2 size={11} strokeWidth={2} style={{animation:'spin 0.7s linear infinite'}}/> Saving…</>
                  : isDirty
                    ? <><CloudOff size={11} strokeWidth={2}/> {saveLabel()}</>
                    : <><Cloud   size={11} strokeWidth={2}/> {saveLabel()}</>
                }
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Run button */}
        <motion.button id="editor-run-code"
          onClick={runCode} disabled={isRunning}
          whileHover={!isRunning?{ scale:1.04, boxShadow:'0 4px 16px rgba(16,185,129,0.35)' }:{}}
          whileTap={!isRunning?{ scale:0.94 }:{}}
          style={{ display:'flex', alignItems:'center', gap:'6px',
            padding:'5px 16px', borderRadius:'7px',
            border:'1px solid rgba(16,185,129,0.3)',
            background: isRunning?'rgba(16,185,129,0.15)':'rgba(16,185,129,0.10)',
            color:'#10b981', fontWeight:'700', fontSize:'12px',
            cursor: isRunning?'default':'pointer', letterSpacing:'0.03em',
            transition:'background 150ms' }}>
          {isRunning
            ? <><Loader2 size={12} strokeWidth={2} style={{animation:'spin 0.7s linear infinite'}}/> Running…</>
            : <><Play size={11} strokeWidth={2.5} fill="#10b981"/> Run</>
          }
        </motion.button>
      </div>

      {/* ── Monaco Editor ── */}
      <div style={{ flex:1, overflow:'hidden', position:'relative' }}>
        <MonacoEditor height="100%" language={language||'javascript'} theme="vs-dark"
          onMount={handleEditorDidMount}
          options={{ fontSize:14, fontFamily:"'JetBrains Mono','Fira Code',monospace",
            fontLigatures:true, automaticLayout:true, minimap:{enabled:false},
            lineNumbersMinChars:3, scrollBeyondLastLine:false, padding:{top:14,bottom:14},
            smoothScrolling:true, cursorBlinking:'smooth', cursorSmoothCaretAnimation:'on',
            tabSize:2, wordWrap:'on', bracketPairColorization:{enabled:true},
            renderLineHighlight:'gutter' }} />
      </div>

      {/* ── Console panel (Framer Motion slide-up) ── */}
      <AnimatePresence>
        {showConsole && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:'36%',opacity:1}}
            exit={{height:0,opacity:0}} transition={{duration:0.28,ease:[0.4,0,0.2,1]}}
            style={{ background:'#070710', borderTop:'1px solid var(--clr-border)',
              display:'flex', flexDirection:'column', overflow:'hidden', minHeight:0 }}>

            {/* Console header */}
            <div style={{ padding:'6px 14px', background:'rgba(19,19,31,0.8)',
              borderBottom:'1px solid var(--clr-border)',
              display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <div style={{ display:'flex', gap:'5px' }}>
                  {[['#ef4444',()=>setShowConsole(false)],['#f59e0b',()=>setOutputLines([])],['#10b981',null]].map(([c,fn],i)=>(
                    <motion.div key={i} whileHover={{scale:1.15}} whileTap={{scale:0.9}}
                      onClick={fn||undefined}
                      style={{ width:'10px', height:'10px', borderRadius:'50%', background:c,
                        cursor:fn?'pointer':'default', opacity:0.8 }} />
                  ))}
                </div>
                <span style={{ fontSize:'10px', color:'#10b981', fontWeight:'700',
                  letterSpacing:'0.12em', fontFamily:'var(--font-mono)' }}>CONSOLE</span>
              </div>
              <motion.button whileHover={{color:'var(--clr-text)'}} whileTap={{scale:0.9}}
                onClick={()=>{setOutputLines([]);}}
                style={{ background:'none', border:'none', color:'var(--clr-text-dim)',
                  cursor:'pointer', fontSize:'11px', fontWeight:'600', letterSpacing:'0.05em' }}>
                CLEAR
              </motion.button>
            </div>

            {/* Output */}
            <div style={{ flex:1, overflowY:'auto', padding:'10px 0',
              fontFamily:'var(--font-mono)', fontSize:'12.5px', lineHeight:1.8 }}>
              {outputLines.length===0
                ? <div style={{padding:'4px 16px',color:'var(--clr-text-dim)'}}>▶ Click "Run" to execute JavaScript</div>
                : outputLines.map((line,i)=>(
                  <motion.div key={i} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}}
                    transition={{delay:i*0.04,duration:0.2}}
                    style={{ padding:'1px 16px',
                      color: line.type==='error'?'#f87171':line.type==='warn'?'#fbbf24':'#86efac',
                      borderLeft: line.type==='error'?'2px solid rgba(248,113,113,0.4)':
                                  line.type==='warn' ?'2px solid rgba(251,191,36,0.4)':'2px solid transparent',
                      paddingLeft:'14px' }}>
                    {line.text}
                  </motion.div>
                ))
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CodeEditor;