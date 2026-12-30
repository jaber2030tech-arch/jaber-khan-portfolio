import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync, createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight, Briefcase, CalendarBlank, CheckCircle, Clock, DownloadSimple, EnvelopeSimple, FacebookLogo, GithubLogo, GraduationCap, LinkedinLogo, List, MapPin, Moon, Phone, Printer, Sparkle, Sun, Trophy, WhatsappLogo, X, ShareIcon, LinkIcon, CheckIcon, TelegramIcon, XLogo, PinterestLogo, RedditLogo } from './icons.js';
import { mergeContent, uid } from './data.js';
import { firebaseConfigured, getFirebase } from './firebase.js';
import { SectionHead, fmtDate } from './ui.jsx';
const Admin = React.lazy(() => import('./Admin.jsx'));

const CONTENT_KEY='jaber-portfolio-content-v1', MSG_KEY='jaber-portfolio-messages-v1';
// Share links always use the domain the visitor is actually on, so they stay
// correct if the site moves (e.g. -live domain -> plain domain later).
const siteOrigin=()=>typeof location!=='undefined'?location.origin:'https://jaber-khan-portfolio-live.vercel.app';
const load=(k,f)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v??f; }catch{ return f; } };
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App(){
  const [path,setPath]=useState(location.pathname);
  const [content,setContentRaw]=useState(()=>mergeContent(load(CONTENT_KEY,null)));
  const [messages,setMessagesRaw]=useState(()=>load(MSG_KEY,[]));
  const [saveState,setSaveState]=useState('saved');
  const [authed,setAuthed]=useState(()=>sessionStorage.getItem('jaber-admin')==='1');
  const [mode,setMode]=useState(()=>localStorage.getItem('jaber-theme-mode')||null);
  const [menuOpen,setMenuOpen]=useState(false);
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{ const t=setInterval(()=>setNow(Date.now()),60000); return ()=>clearInterval(t); },[]);
  const remoteDoc=useRef(undefined); const seededRef=useRef(false); const messagesRef=useRef(messages); messagesRef.current=messages;
  const effectiveMode=mode||content.theme.mode||'light';

  const navigate=useCallback((to)=>{ if(to!==location.pathname) history.pushState({},'',to); setPath(to); setMenuOpen(false); window.scrollTo({top:0}); },[]);
  useEffect(()=>{ const onPop=()=>setPath(location.pathname); addEventListener('popstate',onPop); return ()=>removeEventListener('popstate',onPop); },[]);

  const setContent=useCallback((updater)=>{ setContentRaw(prev=>mergeContent(typeof updater==='function'?updater(prev):updater)); },[]);
  // MANUAL SAVE ONLY (v12): content is written to localStorage/Firestore
  // exclusively through this function, called from explicit Admin buttons
  // (Save changes / Save draft / Publish / Schedule / Delete). No autosave.
  const saveContent=useCallback(async(next)=>{
    const merged=mergeContent(next); setSaveState('saving');
    try{
      localStorage.setItem(CONTENT_KEY,JSON.stringify(merged));
      if(firebaseConfigured && authed){
        const fb=await getFirebase(); const {doc,setDoc,serverTimestamp}=fb.firestore;
        await setDoc(doc(fb.db,'site','content'),{...merged,updatedAt:serverTimestamp()});
      }
      setContentRaw(merged); setSaveState('saved'); return true;
    }catch{ setSaveState('error'); return false; }
  },[authed]);
  const setMessages=useCallback(async(next)=>{
    const prev=messagesRef.current; setMessagesRaw(next); localStorage.setItem(MSG_KEY,JSON.stringify(next));
    if(firebaseConfigured && authed){
      try{ const fb=await getFirebase(); const {doc,updateDoc,deleteDoc}=fb.firestore;
        for(const m of prev) if(!next.find(x=>x.id===m.id)) await deleteDoc(doc(fb.db,'messages',m.id)).catch(()=>{});
        for(const m of next){ const old=prev.find(x=>x.id===m.id); if(old && old.read!==m.read) await updateDoc(doc(fb.db,'messages',m.id),{read:m.read}).catch(()=>{}); }
      }catch{}
    }
  },[authed]);

  // Native scrolling only: Lenis + rAF loops made scrolling laggy on phones.

  // Reveal-on-scroll that can NEVER strand content invisible:
  // observe current + future .reveal nodes (page transitions mount the new
  // page after this effect runs, and Firestore content can re-render), and
  // a safety timer forces anything still hidden to show.
  useEffect(()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    }),{threshold:.05,rootMargin:'0px 0px 8% 0px'});
    const watch=()=>document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
    watch();
    const mo=new MutationObserver(watch);
    mo.observe(document.body,{childList:true,subtree:true});
    const safety=setTimeout(()=>{
      document.querySelectorAll('.reveal:not(.in)').forEach(el=>{
        const r=el.getBoundingClientRect();
        if(r.top < innerHeight*1.6) el.classList.add('in');
      });
    },1100);
    const safety2=setTimeout(()=>document.querySelectorAll('.reveal:not(.in)').forEach(el=>el.classList.add('in')),3200);
    return ()=>{ io.disconnect(); mo.disconnect(); clearTimeout(safety); clearTimeout(safety2); };
  },[path]);

  // Pause infinite animations (marquees, aurora, floaty chips) while
  // off-screen so scrolling never competes with invisible animation work.
  useEffect(()=>{
    const sel='.marquee,.project-marquee,.aurora,.photo-blob,.hero-photo-card,.chip-a,.chip-b,.ring-badge .ring-text,.sparkle';
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      e.target.classList.toggle('anim-paused',!e.isIntersecting);
    }),{rootMargin:'120px'});
    const watch=()=>document.querySelectorAll(sel).forEach(el=>io.observe(el));
    watch();
    const mo=new MutationObserver(watch);
    mo.observe(document.body,{childList:true,subtree:true});
    return ()=>{ io.disconnect(); mo.disconnect(); };
  },[path]);

  useEffect(()=>{
    if(!firebaseConfigured) return; let unsubs=[];
    (async()=>{ try{
      const fb=await getFirebase(); const {doc,onSnapshot,collection,query,orderBy}=fb.firestore;
      unsubs.push(onSnapshot(doc(fb.db,'site','content'),snap=>{ remoteDoc.current=snap.exists()?snap.data():null; if(snap.exists()) setContentRaw(mergeContent(snap.data())); }));
      unsubs.push(fb.authMod.onAuthStateChanged(fb.auth,user=>setAuthed(!!user)));
      unsubs.push(onSnapshot(query(collection(fb.db,'messages'),orderBy('createdAt','desc')),snap=>{
        if(fb.auth.currentUser) setMessagesRaw(snap.docs.map(d=>({id:d.id,...d.data(),createdAt:d.data().createdAt?.toDate?.().toISOString()||d.data().createdAt})));
      },()=>{}));
    }catch{} })();
    return ()=>unsubs.forEach(u=>u&&u());
  },[]);

  // First admin login: seed demo content into Firestore if the document is
  // missing or was never seeded, so Admin shows editable demo content and
  // the public site is never blank.
  useEffect(()=>{
    if(!firebaseConfigured || !authed || seededRef.current) return;
    let cancelled=false;
    (async()=>{ try{
      // wait briefly for the first snapshot
      for(let i=0;i<20 && remoteDoc.current===undefined;i++) await new Promise(r=>setTimeout(r,250));
      if(cancelled || seededRef.current) return;
      if(remoteDoc.current && remoteDoc.current.seededDemo===true){ seededRef.current=true; return; }
      const fb=await getFirebase(); const {doc,setDoc,serverTimestamp}=fb.firestore;
      await setDoc(doc(fb.db,'site','content'),{...mergeContent(remoteDoc.current||null),seededDemo:true,updatedAt:serverTimestamp()});
      seededRef.current=true;
    }catch{} })();
    return ()=>{ cancelled=true; };
  },[authed]);


  useEffect(()=>{
    document.title = path==='/admin' ? 'Admin — '+content.profile.name : content.site.pages.seoTitle;
    const meta=document.querySelector('meta[name="description"]');
    if(meta) meta.setAttribute('content',content.site.pages.seoDescription);
  },[path,content.profile.name,content.site.pages]);
  const toggleMode=useCallback((origin)=>{
    const next=effectiveMode==='dark'?'light':'dark';
    const apply=()=>{ setMode(next); localStorage.setItem('jaber-theme-mode',next); };
    // Circular reveal from the nav theme button (View Transitions API);
    // instant fallback everywhere else / reduced motion.
    if(origin && document.startViewTransition && !reducedMotion()){
      const r=Math.hypot(Math.max(origin.x,innerWidth-origin.x),Math.max(origin.y,innerHeight-origin.y));
      const root=document.documentElement;
      root.style.setProperty('--vt-x',origin.x+'px');
      root.style.setProperty('--vt-y',origin.y+'px');
      root.style.setProperty('--vt-r',r+'px');
      root.classList.add('vt-circle');
      const vt=document.startViewTransition(()=>flushSync(apply));
      vt.finished.finally(()=>root.classList.remove('vt-circle'));
    } else apply();
  },[effectiveMode]);

  async function login(email,password){
    if(firebaseConfigured){
      const fb=await getFirebase(); await fb.authMod.signInWithEmailAndPassword(fb.auth,email,password); setAuthed(true);
    } else {
      const saved=localStorage.getItem('jaber-admin-password')||'admin123';
      if(password!==saved) throw new Error('Wrong password. Please try again.');
      sessionStorage.setItem('jaber-admin','1'); setAuthed(true);
    }
  }
  async function logout(){
    sessionStorage.removeItem('jaber-admin'); setAuthed(false);
    if(firebaseConfigured){ try{ const fb=await getFirebase(); await fb.authMod.signOut(fb.auth); }catch{} }
    navigate('/');
  }
  async function sendMessage(data){
    const msg={id:uid(),...data,read:false,createdAt:new Date().toISOString()};
    if(firebaseConfigured){
      const fb=await getFirebase(); const {collection,addDoc,serverTimestamp}=fb.firestore;
      await addDoc(collection(fb.db,'messages'),{...data,read:false,createdAt:serverTimestamp()});
    } else {
      const next=[msg,...messagesRef.current]; setMessagesRaw(next); localStorage.setItem(MSG_KEY,JSON.stringify(next));
    }
  }

  const style={'--accent':content.theme.accent,'--secondary':content.theme.secondary};
  if(path==='/admin'){
    return <div className={`app ${effectiveMode}`} style={style}>
      {authed
        ? <React.Suspense fallback={<div className="login-page"><p>Loading dashboard…</p></div>}><Admin content={content} saveContent={saveContent} messages={messages} setMessages={setMessages} saveState={saveState} firebaseMode={firebaseConfigured} onLogout={logout} navigate={navigate}/></React.Suspense>
        : <Login profile={content.profile} firebaseMode={firebaseConfigured} onLogin={login} navigate={navigate}/>}
    </div>;
  }

  // Scheduled items stay hidden until their time arrives, then appear
  // automatically (the 60s `now` tick re-renders an open page).
  const isLive=x=>x.status==='published'||(x.status==='scheduled'&&x.scheduledAt&&new Date(x.scheduledAt).getTime()<=now);
  const publicContent={...content,blogs:content.blogs.filter(isLive),projects:content.projects.filter(isLive)};
  return <div className={`app ${effectiveMode}`} style={style}>
    <ScrollProgress/><CursorFollower/>
    <Nav content={content} path={path} navigate={navigate} mode={effectiveMode} toggleMode={toggleMode} menuOpen={menuOpen} setMenuOpen={setMenuOpen}/>
    <motion.main key={path} initial={{opacity:0,y:18,scale:.998}} animate={{opacity:1,y:0,scale:1}} transition={{duration:.42,ease:[.22,1,.36,1]}}>
      {renderPage(path,publicContent,navigate,sendMessage)}
    </motion.main>
    <Footer content={content} navigate={navigate}/>
    {content.profile.whatsapp && <a className="wa-float" href={`https://wa.me/${content.profile.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsappLogo size={24}/><span>WhatsApp</span></a>}
  </div>;
}

function renderPage(path,content,navigate,sendMessage){
  const pg=content.site.pages;
  if(path==='/') return <Home content={content} navigate={navigate} sendMessage={sendMessage}/>;
  if(path==='/about') return <About content={content} navigate={navigate}/>;
  if(path==='/projects') return <ProjectList content={content} navigate={navigate}/>;
  if(path==='/blog') return <BlogList content={content} navigate={navigate}/>;
  if(path.startsWith('/blog/')) return <BlogDetail content={content} navigate={navigate} slug={decodeURIComponent(path.slice(6))}/>;
  if(path.startsWith('/projects/')) return <ProjectDetail content={content} navigate={navigate} id={decodeURIComponent(path.slice(10))}/>;
  if(path==='/cv') return <CV content={content} navigate={navigate}/>;
  if(path==='/contact') return <Contact content={content} sendMessage={sendMessage}/>;
  return <section className="page narrow center"><p className="eyebrow center-eyebrow"><span/> {pg.notFoundEyebrow}</p><h1 className="page-title">{pg.notFoundTitle}</h1><p className="muted">{pg.notFoundText}</p><button className="btn primary" onClick={()=>navigate('/')}>{pg.notFoundButton} <ArrowRight size={17}/></button></section>;
}

function Link({to,navigate,className,children,...rest}){ return <a href={to} className={className} onClick={e=>{e.preventDefault();navigate(to);}} {...rest}>{children}</a>; }
function navItems(content){
  const h=content.site.header;
  return [['/about',h.navAbout],['/projects',h.navProjects||'Projects'],['/blog',h.navBlog],['/cv',h.navCv],['/contact',h.navContact]];
}

function Nav({content,path,navigate,mode,toggleMode,menuOpen,setMenuOpen}){
  const [scrolled,setScrolled]=useState(false);
  const [hidden,setHidden]=useState(false);
  const h=content.site.header; const items=navItems(content);
  useEffect(()=>{ let lastY=scrollY,last=false,lastH=false;
    const on=()=>{ const y=scrollY, v=y>24;
      if(v!==last){ last=v; setScrolled(v); }
      // Hide while scrolling down (past the hero top), reveal on scroll up.
      const hide=!menuOpen && y>220 && y>lastY+4 ? true
        : (y<lastY-4 || y<=220 || menuOpen) ? false : lastH;
      if(hide!==lastH){ lastH=hide; setHidden(hide); }
      lastY=y; };
    on(); addEventListener('scroll',on,{passive:true}); return ()=>removeEventListener('scroll',on); },[menuOpen]);
  return <>
    <header className={`nav-wrap ${scrolled?'scrolled':''} ${hidden&&!menuOpen?'nav-hidden':''}`}><nav className="nav-pill">
      <Link to="/" navigate={navigate} className="brand"><span className="brand-mark">{h.monogram}</span><span className="brand-name">{content.profile.shortName}</span></Link>
      <div className="nav-links">{items.map(([to,label])=>{
        const active=path===to||path.startsWith(to+'/');
        return <Link key={to} to={to} navigate={navigate} className={active?'active':''}>
          {active && <motion.span layoutId="nav-active" className="nav-active-pill" transition={{type:'spring',stiffness:420,damping:34}}/>}
          <span className="nav-label">{label}</span></Link>;
      })}</div>
      <div className="nav-actions">
        <button className="icon-circle" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();toggleMode({x:r.left+r.width/2,y:r.top+r.height/2});}} aria-label="Toggle light and dark mode" aria-pressed={mode==='dark'}><span key={mode} className="theme-icon">{mode==='dark'?<Sun size={18}/>:<Moon size={18}/>}</span></button>
        <Link to="/contact" navigate={navigate} className="btn primary small nav-cta">{h.letsTalk} <ArrowUpRight size={16}/></Link>
        <button className="icon-circle menu-btn" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Open menu">{menuOpen?<X size={20}/>:<List size={20}/>}</button>
      </div>
    </nav></header>
    <AnimatePresence>{menuOpen && <motion.div className="mobile-menu" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
      {items.map(([to,label],i)=><motion.div key={to} initial={{opacity:0,y:26}} animate={{opacity:1,y:0}} transition={{delay:.05+i*.07}}><Link to={to} navigate={navigate}>{label}<ArrowUpRight/></Link></motion.div>)}
      <p>{content.profile.email}</p>
    </motion.div>}</AnimatePresence>
  </>;
}

// Magnetic wrapper (desktop fine-pointer only): child eases a few px
// toward the pointer and springs back on leave. Transform only.
function Magnetic({children}){
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;
    if(!el || reducedMotion() || !matchMedia('(pointer:fine)').matches) return;
    let raf=0;
    const move=e=>{ const r=el.getBoundingClientRect();
      const dx=(e.clientX-(r.left+r.width/2))*.22, dy=(e.clientY-(r.top+r.height/2))*.32;
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{ el.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; }); };
    const leave=()=>{ cancelAnimationFrame(raf); el.style.transform=''; };
    el.addEventListener('pointermove',move,{passive:true});
    el.addEventListener('pointerleave',leave);
    return ()=>{ cancelAnimationFrame(raf);
      el.removeEventListener('pointermove',move); el.removeEventListener('pointerleave',leave); };
  },[]);
  return <span ref={ref} className="magnetic">{children}</span>;
}

// Blur/split-text entrance: each word rises out of a blur, staggered.
function SplitWords({text,className='',base=0}){
  return <span className={className} aria-label={text} role="text">
    {text.split(' ').map((w,i)=><span key={i} className="split-word" aria-hidden="true"
      style={{animationDelay:(base+i*90)+'ms'}}>{w}{i<text.split(' ').length-1?'\u00A0':''}</span>)}
  </span>;
}

// Elegant mouse follower (desktop fine-pointer only): small dot tracks the
// pointer 1:1, a trailing ring lerps behind it via ONE rAF loop that stops
// when settled. Native cursor stays visible; ring stays small (34px, 54px
// with a View/Read label) so it never covers card text like the old disc.
function CursorFollower(){
  const dotRef=useRef(null), ringRef=useRef(null), labelRef=useRef(null);
  useEffect(()=>{
    if(reducedMotion() || !matchMedia('(pointer:fine)').matches) return;
    const dot=dotRef.current, ring=ringRef.current, label=labelRef.current;
    if(!dot||!ring) return;
    let tx=innerWidth/2, ty=innerHeight/2, rx=tx, ry=ty, raf=0, shown=false;
    const loop=()=>{
      rx+=(tx-rx)*.16; ry+=(ty-ry)*.16;
      ring.style.transform=`translate(${rx}px,${ry}px)`;
      if(Math.abs(tx-rx)>.1||Math.abs(ty-ry)>.1) raf=requestAnimationFrame(loop);
      else raf=0;
    };
    const kick=()=>{ if(!raf) raf=requestAnimationFrame(loop); };
    const move=e=>{
      tx=e.clientX; ty=e.clientY;
      dot.style.transform=`translate(${tx}px,${ty}px)`;
      if(!shown){ shown=true; rx=tx; ry=ty; dot.classList.add('cursor-on'); ring.classList.add('cursor-on'); }
      kick();
    };
    const over=e=>{
      const labelled=e.target.closest?.('[data-cursor]');
      const interactive=e.target.closest?.('a,button,input,textarea,select,label,[role="button"]');
      ring.classList.toggle('cursor-label',!!labelled);
      ring.classList.toggle('cursor-big',!labelled&&!!interactive);
      dot.classList.toggle('cursor-dot-hide',!!labelled);
      if(label) label.textContent=labelled?.dataset.cursor||'';
    };
    const down=()=>ring.classList.add('cursor-press');
    const up=()=>ring.classList.remove('cursor-press');
    const leave=()=>{ shown=false; dot.classList.remove('cursor-on'); ring.classList.remove('cursor-on'); };
    addEventListener('pointermove',move,{passive:true});
    addEventListener('pointerover',over,{passive:true});
    addEventListener('pointerdown',down,{passive:true});
    addEventListener('pointerup',up,{passive:true});
    document.documentElement.addEventListener('pointerleave',leave);
    return ()=>{ cancelAnimationFrame(raf);
      removeEventListener('pointermove',move); removeEventListener('pointerover',over);
      removeEventListener('pointerdown',down); removeEventListener('pointerup',up);
      document.documentElement.removeEventListener('pointerleave',leave); };
  },[]);
  return <><div className="cursor-dot" ref={dotRef} aria-hidden="true"/>
    <div className="cursor-ring" ref={ringRef} aria-hidden="true"><span ref={labelRef}/></div></>;
}

function ScrollProgress(){
  const ref=useRef(null);
  useEffect(()=>{ let raf; const on=()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ const h=document.documentElement; const p=h.scrollTop/(h.scrollHeight-h.clientHeight||1); if(ref.current) ref.current.style.transform=`scaleX(${p})`; }); };
    addEventListener('scroll',on,{passive:true}); on(); return ()=>removeEventListener('scroll',on); },[]);
  return <div className="scroll-progress" ref={ref}/>;
}
function Counter({value,suffix=''}){
  // Show the real value from first paint — counting up from 0 flashed "0"
  // and read as broken/empty on reload.
  const target=parseFloat(value);
  return <span>{Number.isNaN(target)?value:target}{suffix}</span>;
}
const THUMB_PALETTES=[
  ['#0C7A5F','#0A5C47','#F2A93B'],['#14532D','#0C7A5F','#A7D7C5'],
  ['#8A5A12','#F2A93B','#0C7A5F'],['#134E4A','#0F766E','#F2A93B'],
  ['#365314','#65A30D','#F2A93B'],['#7C2D12','#C2703D','#0C7A5F']
];
function Thumb({image,title,category}){
  if(image) return <img className="thumb-img" src={image} alt={title} loading="lazy" decoding="async"/>;
  const seed=[...(category||'')+(title||'')].reduce((a,c)=>a+c.charCodeAt(0),0);
  const [a,b,c]=THUMB_PALETTES[seed%THUMB_PALETTES.length];
  const initials=(title||category||'JK').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return <div className="thumb-fallback" role="img" aria-label={title}
    style={{background:`radial-gradient(120% 140% at 85% 0%, ${c}55 0%, transparent 55%),linear-gradient(135deg, ${a}, ${b})`}}>
    <span className="thumb-cat">{category}</span>
    <span className="thumb-initials" aria-hidden="true">{initials}</span>
    <span className="thumb-badge" aria-hidden="true"><Sparkle size={20}/></span>
    <span className="thumb-title" aria-hidden="true">{title}</span>
  </div>;
}
function Socials({profile}){
  const items=[[profile.linkedin,LinkedinLogo,'LinkedIn'],[profile.facebook,FacebookLogo,'Facebook'],[profile.whatsapp?`https://wa.me/${profile.whatsapp}`:'',WhatsappLogo,'WhatsApp'],[profile.github,GithubLogo,'GitHub'],[profile.email?`mailto:${profile.email}`:'',EnvelopeSimple,'Email']].filter(([u])=>u);
  return <div className="socials">{items.map(([url,Icon,label])=><a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}><Icon size={18}/></a>)}</div>;
}
function RotatingWord({words}){
  const [i,setI]=useState(0);
  useEffect(()=>{ if(words.length<2||reducedMotion()) return;
    const t=setInterval(()=>setI(v=>(v+1)%words.length),2600); return ()=>clearInterval(t); },[words.length]);
  const word=words[i%Math.max(1,words.length)]?.name||'';
  return <span className="rotating-word"><AnimatePresence mode="wait">
    <motion.span key={word} initial={{y:'110%',opacity:0,filter:'blur(6px)'}} animate={{y:0,opacity:1,filter:'blur(0px)'}} exit={{y:'-110%',opacity:0,filter:'blur(6px)'}} transition={{duration:.45,ease:[.22,1,.36,1]}}>{word}</motion.span>
  </AnimatePresence></span>;
}

function Home({content,navigate,sendMessage}){
  const p=content.profile, hero=content.site.hero, sec=content.site.sections;
  const projects=content.projects.filter(x=>(x.status==='published'||x.status==='scheduled'));
  const blogs=content.blogs.filter(x=>(x.status==='published'||x.status==='scheduled')).slice(0,3);
  const heroRef=useRef(null);
  useEffect(()=>{
    const el=heroRef.current;
    if(!el || reducedMotion() || !matchMedia('(pointer:fine)').matches) return;
    let raf=0, mx=0, my=0;
    const apply=()=>{ raf=0;
      el.style.setProperty('--mx',mx.toFixed(3));
      el.style.setProperty('--my',my.toFixed(3));
      el.style.setProperty('--spot-x',((mx+.5)*100).toFixed(1)+'%');
      el.style.setProperty('--spot-y',((my+.5)*100).toFixed(1)+'%');
    };
    const move=e=>{ const r=el.getBoundingClientRect();
      mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5;
      if(!raf) raf=requestAnimationFrame(apply); };
    const leave=()=>{ mx=0; my=0; if(!raf) raf=requestAnimationFrame(apply); };
    el.addEventListener('pointermove',move,{passive:true});
    el.addEventListener('pointerleave',leave);
    return ()=>{ cancelAnimationFrame(raf);
      el.removeEventListener('pointermove',move); el.removeEventListener('pointerleave',leave); };
  },[]);
  const ring=hero.ringText.repeat(Math.max(1,Math.round(48/Math.max(8,hero.ringText.length))));
  return <>
    <section className="hero" ref={heroRef}>
      <div className="hero-backdrop" aria-hidden="true"><span className="hero-mesh"/><span className="hero-dots"/></div>
      <div className="container hero-inner">
        <div className="hero-copy">
          {hero.showBadge && <p className="availability hero-anim"><span className="pulse-dot"/>{p.availability}</p>}
          <p className="greeting hero-anim">{p.greeting}</p>
          <h1 className="hero-title"><SplitWords text={hero.nameLine1}/><br/><span className="accent-word split-accent">{hero.nameAccent}
            <svg className="underline-draw" viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true"><path d="M6 15 C 90 5, 220 4, 314 11" fill="none" strokeWidth="7" strokeLinecap="round" strokeDasharray="320"/></svg>
          </span></h1>
          <p className="hero-role hero-anim">{p.role} · {hero.focusPrefix} <RotatingWord words={hero.focusWords}/></p>
          <p className="hero-intro hero-anim">{p.intro}</p>
          <div className="hero-actions hero-anim">
            <Magnetic><Link to="/about" navigate={navigate} className="btn primary">{hero.ctaPrimary} <ArrowRight size={17}/></Link></Magnetic>
            <Link to="/cv" navigate={navigate} className="btn ghost"><DownloadSimple size={17}/> {hero.ctaSecondary}</Link>
          </div>
          <div className="hero-anim"><Socials profile={p}/></div>
        </div>
        <div className="hero-photo-wrap">
          <div className="hero-photo-card"><img src={p.photo} alt={p.name} fetchPriority="high" decoding="async"/></div>
          <div className="photo-ring" aria-hidden="true"/><div className="photo-outline" aria-hidden="true"/>
          {hero.chips.map((chip,i)=><div key={chip.id} className={`photo-chip chip-${i%2?'b':'a'}`}>
            {i%2?<Sparkle size={15}/>:<MapPin size={15}/>}<span><small>{chip.name}</small>{chip.value}</span></div>)}
          <div className="ring-badge" aria-hidden="true">
            <svg className="ring-text" viewBox="0 0 100 100"><defs><path id="ringcirc" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs>
            <text><textPath href="#ringcirc">{ring}</textPath></text></svg>
            <span className="ring-center"><ArrowUpRight size={20}/></span>
          </div>
        </div>
      </div>
      <div className="container hero-bottom">
        <div className="stats-row reveal">
          {hero.stats.map(s=><div key={s.id}><strong><Counter value={s.value} suffix={s.suffix}/></strong><span>{s.name}</span></div>)}
        </div>
        <p className="scroll-cue" aria-hidden="true"><span className="scroll-line"/>{hero.scrollLabel}</p>
      </div>
    </section>

    <div className="marquee" aria-hidden="true"><div className="marquee-track">
      {[0,1].map(i=><span key={i}>{content.site.marquee.map(x=><b key={x.id}>{x.name} <i aria-hidden="true">·</i></b>)}</span>)}
    </div></div>

    <section className="section container">
      <div className="about-preview">
        <div className="reveal reveal-left"><p className="eyebrow"><span/> {sec.aboutEyebrow}</p><h2>{p.aboutTitle}</h2><p className="section-text">{p.aboutText}</p>
          <Link to="/about" navigate={navigate} className="text-link">{sec.aboutLink} <ArrowRight size={16}/></Link></div>
        <div className="highlight-stack">{content.highlights.map((h,i)=>
          <div key={h.id} className={`highlight-card reveal reveal-scale delay-${i%3}`}><span className="highlight-num">0{i+1}</span><h3>{h.title}</h3><p>{h.text}</p></div>)}</div>
      </div>
    </section>

    <Tagline text={sec.tagline}/>

    <section className="section projects-section">
      <div className="container"><div className="section-row"><SectionHead eyebrow={sec.projectsEyebrow} title={sec.projectsHeading} text={sec.projectsText}/><Link to="/projects" navigate={navigate} className="btn ghost">{sec.projectsLink} <ArrowRight size={16}/></Link></div></div>
      {projects.length
        ? <ProjectCarousel projects={projects} navigate={navigate} shareLabels={content.site.pages}/>
        : <div className="container"><div className="empty-box">{sec.projectsEmpty}</div></div>}
    </section>

    <section className="section container">
      <SectionHead eyebrow={sec.skillsEyebrow} title={sec.skillsHeading} text={sec.skillsText}/>
      <SkillCards skills={content.skills}/>
    </section>

    <section className="section container">
      <SectionHead eyebrow={sec.experienceEyebrow} title={sec.experienceHeading} text={sec.experienceText}/>
      {content.experience.length
        ? <ExperienceCards items={content.experience}/>
        : <div className="empty-box reveal">{sec.experienceEmpty}</div>}
    </section>

    <section className="section container">
      <div className="section-row"><SectionHead eyebrow={sec.blogEyebrow} title={sec.blogHeading} text={sec.blogText}/>
      <Link to="/blog" navigate={navigate} className="btn ghost">{sec.blogLink} <ArrowRight size={16}/></Link></div>
      <div className="blog-grid">{blogs.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore} shareLabels={content.site.pages}/>)}</div>
      {!blogs.length && <div className="empty-box">{sec.blogEmpty}</div>}
    </section>

    <section className="container"><div className="cta-panel reveal reveal-scale"><h2>{sec.ctaHeading}</h2><p>{sec.ctaText}</p>
      <Link to="/contact" navigate={navigate} className="btn light">{sec.ctaButton} <ArrowRight size={17}/></Link></div></section>

    <section className="section container"><ContactBlock content={content} sendMessage={sendMessage} compact/></section>
  </>;
}

function ShowcaseCover({project,index}){
  if(project.image) return <img className="show-cover-img" src={project.image} alt={project.title} loading="lazy" decoding="async" draggable={false}/>;
  const seed=[...(project.category||'')+(project.title||'')].reduce((a,c)=>a+c.charCodeAt(0),0);
  const [a,b,c]=THUMB_PALETTES[seed%THUMB_PALETTES.length];
  const initials=(project.title||project.category||'JK').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return <span className="show-cover-fallback" role="img" aria-label={project.title}
    style={{background:`radial-gradient(120% 140% at 88% 0%, ${c}40 0%, transparent 55%),linear-gradient(135deg, ${a}, ${b})`}}>
    <span className="show-cover-index" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
    <span className="show-cover-initials" aria-hidden="true">{initials}</span>
  </span>;
}
function ProjectCarousel({projects,navigate,shareLabels}){
  // Beautiful project cards in a horizontal scroll-snap carousel:
  // desktop drag + arrows + dots/progress, mobile swipe. Native scroll
  // with momentum, snap proximity (no page-scroll trap), keyboard arrows.
  const items=[...projects].sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)).slice(0,8);
  const trackRef=useRef(null);
  const dragRef=useRef(null);
  const [active,setActive]=useState(0);
  const [progress,setProgress]=useState(0);
  const step=()=>{ const el=trackRef.current; const card=el?.firstElementChild;
    return card?card.getBoundingClientRect().width+24:360; };
  // Reachable scroll position for each card, clamped to the actual scroll
  // range. When the overflow is smaller than one step (e.g. 3 cards on
  // desktop), i*step overshoots max for every card past the first, so
  // clamping alone would give several cards the same end position and
  // Previous would target that same clamped spot and never move back.
  // Spread that clamped tail evenly between the last reachable card
  // position and max so every index has its own reachable stop and
  // prev/next/dots work in both directions at any width.
  const positions=()=>{ const el=trackRef.current; const s=step();
    if(!el||items.length<2) return items.map((_,i)=>i*s);
    const max=Math.max(0,el.scrollWidth-el.clientWidth);
    if(max<=0) return items.map(()=>0);
    const pos=items.map((_,i)=>Math.min(i*s,max));
    const tail=pos.findIndex((p,i)=>i>0&&i*s>max);
    if(tail>0&&tail<items.length-1){ const from=pos[tail-1],count=items.length-tail;
      for(let i=tail;i<items.length;i++) pos[i]=from+(max-from)*((i-tail+1)/count); }
    return pos; };
  const goTo=i=>{ const el=trackRef.current; if(!el) return;
    const pos=positions();
    const target=pos[Math.max(0,Math.min(items.length-1,i))]??0;
    el.scrollTo({left:target,behavior:reducedMotion()?'auto':'smooth'}); };
  const scrollBy=dir=>goTo(Math.max(0,Math.min(items.length-1,active+dir)));
  useEffect(()=>{ const el=trackRef.current; if(!el) return;
    let raf=0;
    const onScroll=()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0;
      const max=el.scrollWidth-el.clientWidth;
      setProgress(max>0?Math.min(1,el.scrollLeft/max):0);
      const pos=positions();
      let nearest=0;
      pos.forEach((p,i)=>{ if(Math.abs(p-el.scrollLeft)<Math.abs(pos[nearest]-el.scrollLeft)) nearest=i; });
      setActive(nearest);
    }); };
    el.addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',onScroll); onScroll();
    return ()=>{ el.removeEventListener('scroll',onScroll);
      removeEventListener('resize',onScroll); cancelAnimationFrame(raf); };
  },[items.length]);
  // Desktop drag-to-scroll (pointer fine only); a real drag suppresses the
  // click that follows so cards don't open accidentally.
  const onPointerDown=e=>{ if(e.pointerType!=='mouse'||e.button!==0) return;
    const el=trackRef.current; dragRef.current={x:e.clientX,left:el.scrollLeft,moved:false}; };
  const onPointerMove=e=>{ const d=dragRef.current; if(!d) return;
    const dx=e.clientX-d.x;
    if(Math.abs(dx)>6){ d.moved=true; trackRef.current.classList.add('dragging'); }
    if(d.moved) trackRef.current.scrollLeft=d.left-dx; };
  const endDrag=()=>{ const d=dragRef.current; dragRef.current=null;
    trackRef.current?.classList.remove('dragging');
    if(d?.moved){ const kill=ev=>{ ev.preventDefault(); ev.stopPropagation(); };
      addEventListener('click',kill,{capture:true,once:true});
      setTimeout(()=>removeEventListener('click',kill,{capture:true}),350); } };
  const onKeyDown=e=>{ if(e.key==='ArrowRight'){ e.preventDefault(); scrollBy(1); }
    if(e.key==='ArrowLeft'){ e.preventDefault(); scrollBy(-1); } };
  return <div className="container show-wrap reveal">
    <div className="show-track" ref={trackRef} role="region" aria-roledescription="carousel"
      aria-label="Featured projects" tabIndex={0} onKeyDown={onKeyDown}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={endDrag}>
      {items.map((pr,i)=><article key={pr.id} className="show-card" aria-label={pr.title}>
        <Link to={`/projects/${pr.id}`} navigate={navigate} className="show-card-link" data-cursor="View" draggable={false}>
          <span className="show-cover"><ShowcaseCover project={pr} index={i}/></span>
          <span className="show-body">
            <span className="show-meta"><span className="show-cat">{pr.category}</span>
              {pr.date && <span className="show-date">{fmtDate(pr.date)}</span>}</span>
            <span className="show-title">{pr.title}</span>
            <span className="show-desc clamp-2">{pr.description}</span>
            {(pr.tags||[]).length>0 && <span className="show-tags">{pr.tags.slice(0,3).map(t=><i key={t}>{t}</i>)}</span>}
          </span>
        </Link>
        <div className="show-foot">
          <Link to={`/projects/${pr.id}`} navigate={navigate} className="show-view">View project <span className="show-view-arrow"><ArrowUpRight size={16}/></span></Link>
          <ShareBar compact url={`${siteOrigin()}/projects/${pr.id}`} title={pr.title} text={pr.description} image={pr.image} labels={shareLabels}/>
        </div>
      </article>)}
    </div>
    <div className="show-controls">
      <div className="show-progress" aria-hidden="true"><span style={{transform:`scaleX(${items.length>1?Math.max(.12,progress):1})`}}/></div>
      <div className="show-dots">{items.map((pr,i)=>
        <button key={pr.id} type="button" className={i===active?'active':''} onClick={()=>goTo(i)}
          aria-label={`Go to project ${i+1}: ${pr.title}`} aria-current={i===active||undefined}/>)}</div>
      <div className="show-arrows">
        <button type="button" className="icon-circle" onClick={()=>scrollBy(-1)} disabled={active===0} aria-label="Previous projects">←</button>
        <button type="button" className="icon-circle" onClick={()=>scrollBy(1)} disabled={active>=items.length-1} aria-label="Next projects">→</button>
      </div>
    </div>
  </div>;
}
function ProjectCard({project,navigate,shareLabels}){
  return <article className="project-card">
    <Link to={`/projects/${project.id}`} navigate={navigate} className="card-link" data-cursor="View" draggable={false}>
      <div className="card-media"><Thumb image={project.image} title={project.title} category={project.category}/><span className="card-arrow"><ArrowUpRight size={18}/></span></div>
      <div className="card-body"><p className="card-meta">{project.category} · {fmtDate(project.date)}</p><h3>{project.title}</h3><p className="clamp-3">{project.description}</p>
      <div className="tags">{(project.tags||[]).map(t=><span key={t}>{t}</span>)}</div></div>
    </Link>
    <ShareBar compact url={`${siteOrigin()}/projects/${project.id}`} title={project.title} text={project.description} image={project.image} labels={shareLabels}/></article>;
}
function BlogCard({blog,navigate,index=0,readMore='Read more',shareLabels}){
  return <article className={`blog-card reveal reveal-scale delay-${index%3}`}>
    <Link to={`/blog/${blog.slug}`} navigate={navigate} className="card-link" data-cursor="Read">
      <div className="card-media"><Thumb image={blog.image} title={blog.title} category={blog.category}/>
        <span className="date-pill">{fmtDate(blog.date)} · {blog.readTime}</span></div>
      <div className="card-body"><p className="card-meta">{blog.category}</p><h3>{blog.title}</h3><p className="clamp-3">{blog.excerpt}</p>
      <span className="card-foot"><span className="text-link">{readMore} <ArrowRight size={15}/></span></span></div>
    </Link>
    <ShareBar compact url={`${siteOrigin()}/blog/${blog.slug}`} title={blog.title} text={blog.excerpt} image={blog.image} labels={shareLabels}/></article>;
}
function SkillCards({skills}){
  const [open,setOpen]=useState(null);
  return <div className="skill-list">{skills.map((s,i)=>{
    const isOpen=open===s.id;
    return <div key={s.id} className={`skill-row reveal ${isOpen?'open':''}`}>
      <button className="skill-row-head" onClick={()=>setOpen(isOpen?null:s.id)} aria-expanded={isOpen}>
        <span className="row-num">{String(i+1).padStart(2,'0')}</span>
        <span className="row-title">{s.name}</span>
        <span className="row-bar" aria-hidden="true"><span style={{width:Math.min(100,Math.max(0,s.level||0))+'%'}}/></span>
        <span className="chip">{s.category}</span>
        <span className="row-pct">{s.level}%</span>
        <span className="row-arrow"><ArrowUpRight size={17}/></span>
      </button>
      <AnimatePresence initial={false}>{isOpen && <motion.div className="skill-row-body"
        initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
        transition={{duration:.4,ease:[.22,1,.36,1]}}>
        <div className="skill-bar"><motion.span initial={{width:0}} animate={{width:s.level+'%'}} transition={{duration:.8,ease:[.22,1,.36,1]}}/></div>
      </motion.div>}</AnimatePresence>
    </div>;
  })}</div>;
}
function ExperienceCards({items}){
  const [open,setOpen]=useState(null);
  return <div className="skill-list">{items.map((x,i)=>{
    const isOpen=open===x.id;
    return <div key={x.id} className={`skill-row reveal ${isOpen?'open':''}`}>
      <button className="skill-row-head" onClick={()=>setOpen(isOpen?null:x.id)} aria-expanded={isOpen}>
        <span className="row-num">{String(i+1).padStart(2,'0')}</span>
        <span className="row-title">{x.role}<small>{x.organization}</small></span>
        <span className="chip">{x.period}</span>
        <span className="row-arrow"><ArrowUpRight size={17}/></span>
      </button>
      <AnimatePresence initial={false}>{isOpen && <motion.div className="skill-row-body"
        initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
        transition={{duration:.4,ease:[.22,1,.36,1]}}><p>{x.description}</p></motion.div>}</AnimatePresence>
    </div>;
  })}</div>;
}
function Tagline({text}){
  const words=text.split(' ');
  return <section className="tagline container"><p className="reveal">
    {words.map((w,i)=><span key={i} style={{transitionDelay:(i*45)+'ms'}}>{w} </span>)}
  </p></section>;
}
function PageHero({eyebrow,title,text}){ return <section className="page-hero container"><p className="eyebrow reveal"><span/> {eyebrow}</p><h1 className="page-title reveal">{title}</h1>{text&&<p className="page-sub reveal">{text}</p>}</section>; }

function About({content,navigate}){
  const p=content.profile, pg=content.site.pages, sec=content.site.sections;
  return <div className="page">
    <PageHero eyebrow={pg.aboutEyebrow} title={p.aboutTitle} text={p.intro}/>
    <section className="container about-layout">
      <div className="about-photo reveal reveal-left"><img src={p.photo} alt={p.name} loading="lazy" decoding="async"/><div className="about-photo-card"><strong>{p.name}</strong><span>{p.role}</span><span><MapPin size={15}/> {p.location}</span><Socials profile={p}/></div>
        <div className="about-avail"><span className="pulse-dot"/><div><strong>{p.availability}</strong><span>{p.email}</span></div></div></div>
      <div className="about-main">
        <div className="reveal"><h2>{pg.introHeading}</h2><p className="lead">{p.aboutText}</p></div>
        <div className="reveal"><h2>{pg.objectiveHeading}</h2><p>{p.objective}</p></div>
        <div className="reveal"><h2>{pg.interestsHeading}</h2><div className="tags big">{p.interests.map(x=><span key={x}>{x}</span>)}</div></div>
        <div className="highlight-grid">{content.highlights.map((h,i)=><div className="highlight-card reveal" key={h.id}><span className="highlight-num">0{i+1}</span><h3>{h.title}</h3><p>{h.text}</p></div>)}</div>
      </div>
    </section>
    <section className="section container"><SectionHead eyebrow={sec.skillsEyebrow} title={sec.skillsHeading} text={sec.skillsText}/>
      <SkillCards skills={content.skills}/></section>
    <section className="section container"><div className="two-col">
      <Timeline title={sec.experienceHeading} icon={Briefcase} items={content.experience.map(x=>({title:x.role,sub:x.organization,period:x.period,text:x.description}))} empty={sec.experienceEmpty}/>
      <Timeline title={pg.educationHeading} icon={GraduationCap} items={content.education.map(x=>({title:x.degree,sub:x.institution,period:x.period,text:x.description}))} empty={pg.educationEmpty}/>
    </div></section>
    {content.achievements.length>0 && <section className="section container"><SectionHead eyebrow={pg.achievementsEyebrow} title={pg.achievementsHeading}/>
      <div className="highlight-grid">{content.achievements.map(a=><div className="highlight-card reveal" key={a.id}><Trophy size={24}/><h3>{a.title}</h3><p className="card-meta">{a.date}</p><p>{a.description}</p></div>)}</div></section>}
    <section className="container"><div className="cta-panel reveal reveal-scale"><h2>{sec.ctaHeading}</h2><p>{sec.ctaText}</p><Link to="/contact" navigate={navigate} className="btn light">{sec.ctaButton} <ArrowRight size={17}/></Link></div></section>
  </div>;
}
function Skill({skill}){
  const ref=useRef(null); const [w,setW]=useState(0);
  useEffect(()=>{ const io=new IntersectionObserver(([e])=>{ if(e.isIntersecting){ setW(skill.level); io.disconnect(); } },{threshold:.4}); if(ref.current) io.observe(ref.current); return ()=>io.disconnect(); },[skill.level]);
  return <div className="skill-card" ref={ref}><div className="inline-row"><strong>{skill.name}</strong><span className="spacer"/><span className="chip">{skill.category}</span><b>{skill.level}%</b></div>
  <div className="skill-bar"><span style={{width:w+'%'}}/></div></div>;
}
function Timeline({title,icon:Icon,items,empty}){
  return <div className="reveal"><h2 className="timeline-title"><Icon size={25}/> {title}</h2>
    {!items.length && <div className="empty-box">{empty}</div>}
    <div className="timeline">{items.map((x,i)=><article key={i}><span className="timeline-dot"/><p className="card-meta">{x.period}</p><h3>{x.title||x.sub}</h3>{x.title&&<p className="timeline-sub">{x.sub}</p>}<p>{x.text}</p></article>)}</div></div>;
}


function ShareBar({url,title,text='',image='',labels={},compact=false}){
  const [copied,setCopied]=useState(false);
  const [open,setOpen]=useState(false);
  const [pos,setPos]=useState(null);
  const btnRef=useRef(null), menuRef=useRef(null);
  const u=encodeURIComponent(url), ti=encodeURIComponent(title), tx=encodeURIComponent(text?title+' — '+text:title);
  const media=encodeURIComponent(image&&/^https?:\/\//.test(image)?image:image&&image.startsWith('/')?siteOrigin()+image:siteOrigin()+'/og-image.jpg');
  const links=[
    ['Facebook',FacebookLogo,`https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['WhatsApp',WhatsappLogo,`https://wa.me/?text=${tx}%20${u}`],
    ['X',XLogo,`https://twitter.com/intent/tweet?url=${u}&text=${ti}`],
    ['LinkedIn',LinkedinLogo,`https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['Telegram',TelegramIcon,`https://t.me/share/url?url=${u}&text=${ti}`],
    ['Pinterest',PinterestLogo,`https://pinterest.com/pin/create/button/?url=${u}&media=${media}&description=${tx}`],
    ['Reddit',RedditLogo,`https://www.reddit.com/submit?url=${u}&title=${ti}`],
    ['Email',EnvelopeSimple,`mailto:?subject=${ti}&body=${tx}%0A%0A${u}`]
  ];
  const copy=async e=>{ e.preventDefault(); e.stopPropagation();
    try{ await navigator.clipboard.writeText(url); }catch{
      const ta=document.createElement('textarea'); ta.value=url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    setCopied(true); setTimeout(()=>{setCopied(false); setOpen(false); btnRef.current?.focus();},900); };
  const native=async e=>{ e.preventDefault(); e.stopPropagation(); setOpen(false);
    try{ await navigator.share({title,text,url}); }catch{} };
  const close=useCallback(()=>{ setOpen(false); btnRef.current?.focus(); },[]);
  const toggle=e=>{ e.preventDefault(); e.stopPropagation();
    if(open){ close(); return; }
    const r=btnRef.current.getBoundingClientRect(), W=Math.min(320,innerWidth-24), H=340;
    const left=Math.max(12,Math.min(r.right-W,innerWidth-W-12));
    const top=r.bottom+8+H>innerHeight&&r.top>H+16?r.top-H-8:r.bottom+8;
    setPos({left,top,width:W}); setOpen(true); };
  useEffect(()=>{ if(!open) return;
    const onKey=e=>{ if(e.key==='Escape') close(); };
    const onDown=e=>{ if(!menuRef.current?.contains(e.target)&&!btnRef.current?.contains(e.target)) setOpen(false); };
    const onScroll=()=>setOpen(false);
    document.addEventListener('keydown',onKey); document.addEventListener('pointerdown',onDown);
    addEventListener('scroll',onScroll,true); addEventListener('resize',onScroll);
    menuRef.current?.querySelector('a,button')?.focus();
    return ()=>{ document.removeEventListener('keydown',onKey); document.removeEventListener('pointerdown',onDown);
      removeEventListener('scroll',onScroll,true); removeEventListener('resize',onScroll); };
  },[open,close]);
  if(compact) return <div className="share-compact">
    <button type="button" ref={btnRef} className="share-btn" onClick={toggle}
      aria-haspopup="menu" aria-expanded={open}
      aria-label={(labels.shareLabel||'Share')+': '+title} title={labels.shareLabel||'Share'}>
      {copied?<CheckIcon size={16}/>:<ShareIcon size={16}/>}<span>{copied?(labels.shareCopied||'Copied!'):(labels.shareLabel||'Share')}</span></button>
    {open&&pos&&createPortal(<div ref={menuRef} className="share-menu" role="menu" style={pos}
      aria-label={(labels.shareLabel||'Share')+': '+title} onClick={e=>e.stopPropagation()}>
      <p className="share-menu-title">{labels.shareLabel||'Share'}</p>
      <div className="share-menu-grid">
        {links.map(([name,Icon,href])=><a key={name} role="menuitem" className="share-menu-item" href={href}
          {...(name==='Email'?{}:{target:'_blank',rel:'noreferrer'})} onClick={()=>setOpen(false)}
          aria-label={'Share on '+name}><Icon size={17}/><span>{name}</span></a>)}
        <button type="button" role="menuitem" className="share-menu-item" onClick={copy}>
          {copied?<CheckIcon size={17}/>:<LinkIcon size={17}/>}<span>{copied?(labels.shareCopied||'Copied!'):(labels.shareCopy||'Copy link')}</span></button>
        {typeof navigator!=='undefined'&&navigator.share &&
          <button type="button" role="menuitem" className="share-menu-item" onClick={native}>
            <ShareIcon size={17}/><span>{labels.shareNative||'Share…'}</span></button>}
      </div>
    </div>,document.querySelector('.app')||document.body)}
  </div>;
  return <div className="share-bar reveal">
    <span className="share-title"><ShareIcon size={16}/> {labels.shareLabel||'Share'}</span>
    <div className="share-links">
      {links.map(([name,Icon,href])=><a key={name} className="share-chip" href={href}
        {...(name==='Email'?{}:{target:'_blank',rel:'noreferrer'})}
        aria-label={'Share on '+name} title={name}><Icon size={16}/><span>{name}</span></a>)}
      <button type="button" className="share-chip" onClick={copy} title={labels.shareCopy||'Copy link'}>
        {copied?<CheckIcon size={16}/>:<LinkIcon size={16}/>}<span>{copied?(labels.shareCopied||'Copied!'):(labels.shareCopy||'Copy link')}</span></button>
      {typeof navigator!=='undefined'&&navigator.share &&
        <button type="button" className="share-chip" onClick={native}><ShareIcon size={16}/><span>{labels.shareNative||'Share…'}</span></button>}
    </div>
  </div>;
}

function ProjectList({content,navigate}){
  const pg=content.site.pages;
  const [q,setQ]=useState(''); const [cat,setCat]=useState('All');
  const projects=content.projects.filter(x=>(x.status==='published'||x.status==='scheduled'));
  const cats=['All',...new Set(projects.map(x=>x.category).filter(Boolean))];
  const filtered=projects.filter(x=>(cat==='All'||x.category===cat)&&(x.title+x.description+x.category+(x.tags||[]).join(' ')).toLowerCase().includes(q.toLowerCase()));
  return <div className="page"><PageHero eyebrow={pg.projectsEyebrow} title={pg.projectsTitle} text={pg.projectsSub}/>
    <section className="container">
      <div className="filter-bar reveal">
        <div className="search-wrap"><input className="search-input" placeholder={pg.projectsSearchPlaceholder} value={q} onChange={e=>setQ(e.target.value)}/>
        {q && <button className="search-clear" onClick={()=>setQ('')} aria-label="Clear search"><X size={16}/></button>}</div>
        <div className="filter-chips">{cats.map(c=><button key={c} className={cat===c?'active':''} onClick={()=>setCat(c)}>
          {cat===c && <motion.span layoutId="project-filter-pill" className="filter-pill-bg" transition={{type:'spring',stiffness:420,damping:34}}/>}
          <span className="filter-label">{c}</span></button>)}</div>
      </div>
      <p className="result-count">{filtered.length} {pg.projectsLabel}</p>
      <div className="project-grid">{filtered.map((pr,i)=><div key={pr.id} className={`reveal reveal-scale delay-${i%3}`}><ProjectCard project={pr} navigate={navigate} shareLabels={pg}/></div>)}</div>
      {!filtered.length && <div className="empty-box">{pg.projectsNoResults}</div>}
    </section></div>;
}

function BlogList({content,navigate}){
  const pg=content.site.pages, sec=content.site.sections;
  const [q,setQ]=useState(''); const [cat,setCat]=useState('All');
  const blogs=content.blogs.filter(b=>(b.status==='published'||b.status==='scheduled'));
  const cats=['All',...new Set(blogs.map(b=>b.category).filter(Boolean))];
  const filtered=blogs.filter(b=>(cat==='All'||b.category===cat)&&(b.title+b.excerpt+b.category).toLowerCase().includes(q.toLowerCase()));
  return <div className="page"><PageHero eyebrow={pg.blogEyebrow} title={pg.blogTitle} text={pg.blogSub}/>
    <section className="container">
      <div className="filter-bar reveal">
        <div className="search-wrap"><input className="search-input" placeholder={pg.searchPlaceholder} value={q} onChange={e=>setQ(e.target.value)}/>
        {q && <button className="search-clear" onClick={()=>setQ('')} aria-label="Clear search"><X size={16}/></button>}</div>
        <div className="filter-chips">{cats.map(c=><button key={c} className={cat===c?'active':''} onClick={()=>setCat(c)}>
          {cat===c && <motion.span layoutId="filter-pill" className="filter-pill-bg" transition={{type:'spring',stiffness:420,damping:34}}/>}
          <span className="filter-label">{c}</span></button>)}</div>
      </div>
      <p className="result-count">{filtered.length} {pg.articlesLabel}</p>
      <div className="blog-grid">{filtered.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore} shareLabels={content.site.pages}/>)}</div>
      {!filtered.length && <div className="empty-box">{pg.blogNoResults}</div>}
    </section></div>;
}
function BlogDetail({content,navigate,slug}){
  const pg=content.site.pages, sec=content.site.sections;
  const blog=content.blogs.find(b=>b.slug===slug&&(b.status==='published'||b.status==='scheduled'));
  if(!blog) return <section className="page narrow center"><h1 className="page-title">{pg.articleNotFound}</h1><button className="btn primary" onClick={()=>navigate('/blog')}>{pg.backToBlog}</button></section>;
  const related=content.blogs.filter(b=>(b.status==='published'||b.status==='scheduled')&&b.id!==blog.id).slice(0,3);
  return <div className="page"><article className="container narrow">
    <button className="text-link back-link" onClick={()=>navigate('/blog')}>← {pg.backToBlog}</button>
    <p className="eyebrow reveal"><span/> {blog.category}</p><h1 className="article-title reveal">{blog.title}</h1>
    <p className="article-meta reveal"><CalendarBlank size={16}/> {fmtDate(blog.date)} <Clock size={16}/> {blog.readTime} · {pg.byLabel} {content.profile.name}</p>
    <div className="article-media reveal"><Thumb image={blog.image} title={blog.title} category={blog.category}/></div>
    <div className="article-body reveal">{blog.body.split(/\n\s*\n/).map((para,i)=>para.startsWith('## ')
      ? <h2 key={i}>{para.replace(/^##\s+/,'')}</h2> : <p key={i}>{para}</p>)}</div>
    <div className="tags big">{(blog.tags||[]).map(t=><span key={t}>#{t}</span>)}</div>
    <ShareBar url={`${siteOrigin()}/blog/${blog.slug}`} title={blog.title} text={blog.excerpt} image={blog.image} labels={pg}/>
  </article>
  {related.length>0 && <section className="section container"><SectionHead eyebrow={pg.keepReadingEyebrow} title={pg.keepReadingHeading}/><div className="blog-grid">{related.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore} shareLabels={content.site.pages}/>)}</div></section>}
  </div>;
}
function ProjectDetail({content,navigate,id}){
  const pg=content.site.pages;
  const pr=content.projects.find(x=>x.id===id&&(x.status==='published'||x.status==='scheduled'));
  if(!pr) return <section className="page narrow center"><h1 className="page-title">{pg.projectNotFound}</h1><button className="btn primary" onClick={()=>navigate('/')}>{pg.notFoundButton}</button></section>;
  return <div className="page"><section className="container narrow">
    <button className="text-link back-link" onClick={()=>navigate('/projects')}>← {pg.backToProjects}</button>
    <p className="eyebrow reveal"><span/> {pr.category}</p><h1 className="article-title reveal">{pr.title}</h1>
    <p className="page-sub reveal">{pr.description}</p>
    <div className="article-media reveal"><Thumb image={pr.image} title={pr.title} category={pr.category}/></div>
    <div className="article-body reveal">{(pr.details||pr.description).split(/\n\s*\n/).map((x,i)=><p key={i}>{x}</p>)}</div>
    <div className="tags big">{(pr.tags||[]).map(t=><span key={t}>{t}</span>)}</div>
    <ShareBar url={`${siteOrigin()}/projects/${pr.id}`} title={pr.title} text={pr.description} image={pr.image} labels={pg}/>
    {pr.link && (pr.link.startsWith('/') ? <button className="btn primary" onClick={()=>navigate(pr.link)}>{pg.openProject} <ArrowRight size={17}/></button>
      : <a className="btn primary" href={pr.link} target="_blank" rel="noreferrer">{pg.visitProject} <ArrowUpRight size={17}/></a>)}
  </section></div>;
}

function CV({content,navigate}){
  const p=content.profile, pg=content.site.pages, sec=content.site.sections;
  return <div className="page"><PageHero eyebrow={pg.cvEyebrow} title={pg.cvTitle} text={pg.cvSub}/>
    <section className="container">
      <div className="cv-actions reveal">
        {p.cvUrl
          ? <a className="btn primary" href={p.cvUrl} download={p.cvName||'CV.pdf'} target="_blank" rel="noreferrer"><DownloadSimple size={17}/> {pg.downloadCv}</a>
          : <button className="btn primary" onClick={()=>window.print()}><DownloadSimple size={17}/> {pg.downloadCv}</button>}
        <button className="btn ghost" onClick={()=>window.print()}><Printer size={17}/> {pg.printCv}</button>
        <Link to="/contact" navigate={navigate} className="btn ghost">{sec.ctaButton} <ArrowRight size={16}/></Link>
      </div>
      <div className="cv-sheet reveal">
        <header className="cv-head"><img src={p.photo} alt={p.name} loading="lazy" decoding="async"/><div><h2>{p.name}</h2><p className="cv-role">{p.role}</p>
          <p className="cv-contact">{p.email} · {p.phone} · {p.location}</p>
          <p className="cv-contact">{p.linkedin}</p></div></header>
        <CvBlock title={pg.summaryHeading}><p>{p.aboutText}</p><p><strong>{pg.objectiveLabel}</strong> {p.objective}</p></CvBlock>
        <CvBlock title={pg.experienceHeading}>{content.experience.length?content.experience.map(x=><div className="cv-item" key={x.id}><div><h3>{x.role}</h3><span>{x.organization}</span></div><em>{x.period}</em><p>{x.description}</p></div>):<p className="muted">{sec.experienceEmpty}</p>}</CvBlock>
        <CvBlock title={pg.educationHeading}>{content.education.length?content.education.map(x=><div className="cv-item" key={x.id}><div><h3>{x.degree}</h3><span>{x.institution}</span></div><em>{x.period}</em><p>{x.description}</p></div>):<p className="muted">{pg.educationEmpty}</p>}</CvBlock>
        <CvBlock title={pg.skillsHeading}><div className="skill-grid">{content.skills.map(s=><Skill key={s.id} skill={s}/>)}</div></CvBlock>
        {content.achievements.length>0 && <CvBlock title={pg.achievementsHeading}>{content.achievements.map(a=><div className="cv-item" key={a.id}><div><h3>{a.title}</h3></div><em>{a.date}</em><p>{a.description}</p></div>)}</CvBlock>}
        <CvBlock title={pg.interestsHeadingCv}><div className="tags big">{p.interests.map(x=><span key={x}>{x}</span>)}</div></CvBlock>
      </div>
    </section></div>;
}
function CvBlock({title,children}){ return <section className="cv-block"><h2>{title}</h2>{children}</section>; }

function Contact({content,sendMessage}){
  const pg=content.site.pages;
  return <div className="page"><PageHero eyebrow={pg.contactEyebrow} title={pg.contactTitle} text={pg.contactSub}/>
  <section className="container"><ContactBlock content={content} sendMessage={sendMessage}/></section></div>;
}
function ContactBlock({content,sendMessage,compact=false}){
  const p=content.profile, pg=content.site.pages;
  const [form,setForm]=useState({name:'',email:'',subject:'',message:''});
  const [state,setState]=useState('idle'); const [error,setError]=useState('');
  const [copied,setCopied]=useState(false);
  async function submit(e){ e.preventDefault();
    if(!form.name.trim()||!/^\S+@\S+\.\S+$/.test(form.email)||form.message.trim().length<5){ setError(pg.errorText); return; }
    setState('sending'); setError('');
    try{ await sendMessage(form); setState('sent'); setForm({name:'',email:'',subject:'',message:''}); }
    catch{ setState('idle'); setError(pg.sendErrorText); }
  }
  return <div className={`contact-block reveal ${compact?'compact':''}`}>
    <div className="contact-info">
      <p className="eyebrow light"><span/> {pg.contactEyebrowSmall}</p><h2>{compact?pg.contactCompactHeading:pg.contactInfoHeading}</h2>
      <p>{pg.contactText}</p>
      <div className="contact-row"><a href={`mailto:${p.email}`}><EnvelopeSimple size={19}/><span><small>Email</small>{p.email}</span></a>
        <button className="copy-btn" onClick={()=>{navigator.clipboard?.writeText(p.email);setCopied(true);setTimeout(()=>setCopied(false),1800);}}>{copied?'Copied':'Copy'}</button></div>
      <a href={`tel:${p.phone}`}><Phone size={19}/><span><small>Phone</small>{p.phone}</span></a>
      {p.whatsapp && <a href={`https://wa.me/${p.whatsapp}`} target="_blank" rel="noreferrer"><WhatsappLogo size={19}/><span><small>WhatsApp</small>{p.phone}</span></a>}
      {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer"><LinkedinLogo size={19}/><span><small>LinkedIn</small>{pg.linkedinLabel}</span></a>}
      {p.facebook && <a href={p.facebook} target="_blank" rel="noreferrer"><FacebookLogo size={19}/><span><small>Facebook</small>{pg.facebookLabel}</span></a>}
      <Socials profile={p}/>
    </div>
    <form className="contact-form" onSubmit={submit} noValidate>
      <h3>{pg.formHeading}</h3>
      <div className="form-grid"><label className="field"><span>{pg.nameLabel}</span><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder={pg.namePlaceholder}/></label>
      <label className="field"><span>{pg.emailLabel}</span><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder={pg.emailPlaceholder}/></label></div>
      <label className="field"><span>{pg.subjectLabel}</span><input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder={pg.subjectPlaceholder}/></label>
      <label className="field"><span>{pg.messageLabel}</span><textarea rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder={pg.messagePlaceholder}/></label>
      {error && <p className="error-text">{error}</p>}
      {state==='sent' && <p className="success-box"><CheckCircle size={19}/> {pg.successText}</p>}
      <button className="btn primary" disabled={state==='sending'}>{state==='sending'?pg.sendingButton:pg.sendButton} <ArrowRight size={17}/></button>
    </form>
  </div>;
}

function Login({profile,firebaseMode,onLogin,navigate}){
  const [email,setEmail]=useState(profile.email||''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){ e.preventDefault(); setBusy(true); setError('');
    try{ await onLogin(email,password); }catch(err){ setError(firebaseMode?'Login failed. Check the email and password, and make sure this user exists in Firebase Authentication.':err.message); }
    setBusy(false); }
  return <section className="login-page"><form className="login-card" onSubmit={submit}>
    <img src={profile.photo} alt=""/><h1>Admin Login</h1><p>{profile.name} — portfolio dashboard</p>
    {firebaseMode && <label className="field"><span>Admin email</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>}
    <label className="field"><span>Password</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoFocus/></label>
    {error && <p className="error-text">{error}</p>}
    <button className="btn primary full" disabled={busy}>{busy?'Checking…':'Log in to Dashboard'}</button>
    <button type="button" className="text-link center-link" onClick={()=>navigate('/')}>← Back to website</button>
  </form></section>;
}

function Footer({content,navigate}){
  const p=content.profile, pg=content.site.pages, h=content.site.header;
  return <footer className="footer"><div className="container">
    <div className="footer-cta reveal reveal-left"><h2>{pg.footerCtaHeading}</h2>
      <Link to="/contact" navigate={navigate} className="btn light">{pg.footerCtaButton} <ArrowUpRight size={17}/></Link></div>
    <div className="footer-top">
      <div><Link to="/" navigate={navigate} className="brand light"><span className="brand-mark">{h.monogram}</span><span>{p.shortName}</span></Link>
        <p>{p.role}. {p.availability}.</p><Socials profile={p}/></div>
      <div className="footer-links"><h3>{pg.footerExplore}</h3>{navItems(content).map(([to,label])=><Link key={to} to={to} navigate={navigate}>{label}</Link>)}</div>
      <div className="footer-links"><h3>{pg.footerContact}</h3><a href={`mailto:${p.email}`}>{p.email}</a><a href={`tel:${p.phone}`}>{p.phone}</a><span>{p.location}</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} {p.name}. {pg.copyright}</span><span>{pg.builtWith}</span></div>
  </div></footer>;
}
