import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowRight, ArrowUpRight, Briefcase, CalendarBlank, CheckCircle, Clock, DownloadSimple, EnvelopeSimple, FacebookLogo, GithubLogo, GraduationCap, LinkedinLogo, List, MapPin, Moon, Phone, Printer, Sparkle, Sun, Trophy, WhatsappLogo, X } from './icons.js';
import { mergeContent, uid } from './data.js';
import { firebaseConfigured, getFirebase } from './firebase.js';
import { SectionHead, fmtDate } from './ui.jsx';
const Admin = React.lazy(() => import('./Admin.jsx'));

gsap.registerPlugin(ScrollTrigger);
const CONTENT_KEY='jaber-portfolio-content-v1', MSG_KEY='jaber-portfolio-messages-v1';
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
  const firstSave=useRef(true); const messagesRef=useRef(messages); messagesRef.current=messages;
  const effectiveMode=mode||content.theme.mode||'light';

  const navigate=useCallback((to)=>{ if(to!==location.pathname) history.pushState({},'',to); setPath(to); setMenuOpen(false); window.scrollTo({top:0}); },[]);
  useEffect(()=>{ const onPop=()=>setPath(location.pathname); addEventListener('popstate',onPop); return ()=>removeEventListener('popstate',onPop); },[]);

  const setContent=useCallback((updater)=>{ setContentRaw(prev=>mergeContent(typeof updater==='function'?updater(prev):updater)); },[]);
  const setMessages=useCallback(async(next)=>{
    const prev=messagesRef.current; setMessagesRaw(next); localStorage.setItem(MSG_KEY,JSON.stringify(next));
    if(firebaseConfigured && authed){
      try{ const fb=await getFirebase(); const {doc,updateDoc,deleteDoc}=fb.firestore;
        for(const m of prev) if(!next.find(x=>x.id===m.id)) await deleteDoc(doc(fb.db,'messages',m.id)).catch(()=>{});
        for(const m of next){ const old=prev.find(x=>x.id===m.id); if(old && old.read!==m.read) await updateDoc(doc(fb.db,'messages',m.id),{read:m.read}).catch(()=>{}); }
      }catch{}
    }
  },[authed]);

  useEffect(()=>{
    if(reducedMotion()) return;
    const lenis=new Lenis({ duration:1.15, smoothWheel:true });
    let raf; const loop=(t)=>{ lenis.raf(t); raf=requestAnimationFrame(loop); }; raf=requestAnimationFrame(loop);
    lenis.on('scroll',ScrollTrigger.update);
    return ()=>{ cancelAnimationFrame(raf); lenis.destroy(); };
  },[]);

  useEffect(()=>{
    const els=document.querySelectorAll('.reveal:not(.in)');
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.1});
    els.forEach(el=>io.observe(el));
    let ctx;
    if(!reducedMotion()) ctx=gsap.context(()=>{
      gsap.fromTo('.hero-anim',{y:40,opacity:0},{y:0,opacity:1,duration:.95,stagger:.09,ease:'power3.out',delay:.05});
      gsap.fromTo('.hero-photo-card',{clipPath:'inset(100% 0 0 0 round 36px)',opacity:0},{clipPath:'inset(0% 0 0 0 round 36px)',opacity:1,duration:1.1,ease:'power3.out',delay:.25});
      gsap.fromTo('.underline-draw path',{strokeDashoffset:320},{strokeDashoffset:0,duration:1,ease:'power2.out',delay:.7});
    });
    return ()=>{ io.disconnect(); ctx&&ctx.revert(); };
  },[path]);

  useEffect(()=>{
    if(firstSave.current){ firstSave.current=false; return; }
    setSaveState('saving');
    const t=setTimeout(async()=>{
      try{
        localStorage.setItem(CONTENT_KEY,JSON.stringify(content));
        if(firebaseConfigured && authed){
          const fb=await getFirebase(); const {doc,setDoc,serverTimestamp}=fb.firestore;
          await setDoc(doc(fb.db,'site','content'),{...content,updatedAt:serverTimestamp()});
        }
        setSaveState('saved');
      }catch{ setSaveState('error'); }
    },650);
    return ()=>clearTimeout(t);
  },[content,authed]);

  useEffect(()=>{
    if(!firebaseConfigured) return; let unsubs=[];
    (async()=>{ try{
      const fb=await getFirebase(); const {doc,onSnapshot,collection,query,orderBy}=fb.firestore;
      unsubs.push(onSnapshot(doc(fb.db,'site','content'),snap=>{ if(snap.exists()) setContentRaw(mergeContent(snap.data())); }));
      unsubs.push(fb.authMod.onAuthStateChanged(fb.auth,user=>setAuthed(!!user)));
      unsubs.push(onSnapshot(query(collection(fb.db,'messages'),orderBy('createdAt','desc')),snap=>{
        if(fb.auth.currentUser) setMessagesRaw(snap.docs.map(d=>({id:d.id,...d.data(),createdAt:d.data().createdAt?.toDate?.().toISOString()||d.data().createdAt})));
      },()=>{}));
    }catch{} })();
    return ()=>unsubs.forEach(u=>u&&u());
  },[]);

  useEffect(()=>{
    document.title = path==='/admin' ? 'Admin — '+content.profile.name : content.site.pages.seoTitle;
    const meta=document.querySelector('meta[name="description"]');
    if(meta) meta.setAttribute('content',content.site.pages.seoDescription);
  },[path,content.profile.name,content.site.pages]);
  const toggleMode=()=>{ const next=effectiveMode==='dark'?'light':'dark'; setMode(next); localStorage.setItem('jaber-theme-mode',next); };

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
        ? <React.Suspense fallback={<div className="login-page"><p>Loading dashboard…</p></div>}><Admin content={content} setContent={setContent} messages={messages} setMessages={setMessages} saveState={saveState} firebaseMode={firebaseConfigured} onLogout={logout} navigate={navigate}/></React.Suspense>
        : <Login profile={content.profile} firebaseMode={firebaseConfigured} onLogin={login} navigate={navigate}/>}
    </div>;
  }

  return <div className={`app ${effectiveMode}`} style={style}>
    <Cursor/><ScrollProgress/>
    <Nav content={content} path={path} navigate={navigate} mode={effectiveMode} toggleMode={toggleMode} menuOpen={menuOpen} setMenuOpen={setMenuOpen}/>
    <AnimatePresence mode="wait">
      <motion.div key={path+'-wipe'} className="page-wipe" initial={{scaleY:1}} animate={{scaleY:0}} exit={{scaleY:1}} transition={{duration:.45,ease:[.22,1,.36,1]}}/>
      <motion.main key={path} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-14}} transition={{duration:.45,ease:[.22,1,.36,1]}}>
        {renderPage(path,content,navigate,sendMessage)}
      </motion.main>
    </AnimatePresence>
    <Footer content={content} navigate={navigate}/>
    {content.profile.whatsapp && <a className="wa-float" href={`https://wa.me/${content.profile.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsappLogo size={24}/><span>WhatsApp</span></a>}
  </div>;
}

function renderPage(path,content,navigate,sendMessage){
  const pg=content.site.pages;
  if(path==='/') return <Home content={content} navigate={navigate} sendMessage={sendMessage}/>;
  if(path==='/about') return <About content={content} navigate={navigate}/>;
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
  return [['/about',h.navAbout],['/blog',h.navBlog],['/cv',h.navCv],['/contact',h.navContact]];
}

function Nav({content,path,navigate,mode,toggleMode,menuOpen,setMenuOpen}){
  const [scrolled,setScrolled]=useState(false);
  const h=content.site.header; const items=navItems(content);
  useEffect(()=>{ const on=()=>setScrolled(scrollY>24); on(); addEventListener('scroll',on,{passive:true}); return ()=>removeEventListener('scroll',on); },[]);
  return <>
    <header className={`nav-wrap ${scrolled?'scrolled':''}`}><nav className="nav-pill">
      <Link to="/" navigate={navigate} className="brand"><span className="brand-mark">{h.monogram}</span><span className="brand-name">{content.profile.shortName}</span></Link>
      <div className="nav-links">{items.map(([to,label])=>{
        const active=path===to||path.startsWith(to+'/');
        return <Link key={to} to={to} navigate={navigate} className={active?'active':''}>
          {active && <motion.span layoutId="nav-active" className="nav-active-pill" transition={{type:'spring',stiffness:420,damping:34}}/>}
          <span className="nav-label">{label}</span></Link>;
      })}</div>
      <div className="nav-actions">
        <button className="icon-circle" onClick={toggleMode} aria-label="Toggle light and dark mode">{mode==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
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

function Cursor(){
  const dot=useRef(null), ring=useRef(null);
  useEffect(()=>{
    if(matchMedia('(pointer: coarse)').matches || reducedMotion()) return;
    let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y,raf;
    const move=e=>{ x=e.clientX; y=e.clientY; if(dot.current) dot.current.style.transform=`translate(${x}px,${y}px)`; };
    const loop=()=>{ rx+=(x-rx)*.16; ry+=(y-ry)*.16; if(ring.current) ring.current.style.transform=`translate(${rx}px,${ry}px)`; raf=requestAnimationFrame(loop); };
    addEventListener('mousemove',move); raf=requestAnimationFrame(loop);
    const over=e=>{
      const labelled=e.target.closest('[data-cursor]');
      if(ring.current){ ring.current.classList.toggle('cursor-label',!!labelled);
        ring.current.classList.toggle('cursor-big',!labelled&&!!e.target.closest('a,button'));
        ring.current.textContent=labelled?labelled.dataset.cursor:''; }
    };
    addEventListener('mouseover',over);
    return ()=>{ removeEventListener('mousemove',move); removeEventListener('mouseover',over); cancelAnimationFrame(raf); };
  },[]);
  return <><div className="cursor-dot" ref={dot}/><div className="cursor-ring" ref={ring}/></>;
}
function ScrollProgress(){
  const ref=useRef(null);
  useEffect(()=>{ let raf; const on=()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ const h=document.documentElement; const p=h.scrollTop/(h.scrollHeight-h.clientHeight||1); if(ref.current) ref.current.style.transform=`scaleX(${p})`; }); };
    addEventListener('scroll',on,{passive:true}); on(); return ()=>removeEventListener('scroll',on); },[]);
  return <div className="scroll-progress" ref={ref}/>;
}
function Counter({value,suffix=''}){
  const ref=useRef(null); const target=parseFloat(value)||0; const [n,setN]=useState(0);
  useEffect(()=>{ const el=ref.current; if(!el) return;
    const io=new IntersectionObserver(([e])=>{ if(!e.isIntersecting) return; io.disconnect();
      if(reducedMotion()){ setN(target); return; }
      const start=performance.now(); const tick=t=>{ const p=Math.min(1,(t-start)/1200); setN(Math.round(target*(1-Math.pow(1-p,3)))); if(p<1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    },{threshold:.4}); io.observe(el); return ()=>io.disconnect(); },[target]);
  return <span ref={ref}>{n}{suffix}</span>;
}
function Thumb({image,title,category}){
  if(image) return <img className="thumb-img" src={image} alt={title} loading="lazy"/>;
  return <div className="thumb-fallback"><span className="thumb-cat">{category}</span><Sparkle size={30}/></div>;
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
    <motion.span key={word} initial={{y:'110%',opacity:0}} animate={{y:0,opacity:1}} exit={{y:'-110%',opacity:0}} transition={{duration:.45,ease:[.22,1,.36,1]}}>{word}</motion.span>
  </AnimatePresence></span>;
}

function Home({content,navigate,sendMessage}){
  const p=content.profile, hero=content.site.hero, sec=content.site.sections;
  const projects=content.projects.filter(x=>x.status==='published');
  const blogs=content.blogs.filter(x=>x.status==='published').slice(0,3);
  const heroRef=useRef(null);
  const mouse=e=>{ if(reducedMotion()) return; const r=heroRef.current.getBoundingClientRect();
    heroRef.current.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));
    heroRef.current.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3)); };
  const ring=hero.ringText.repeat(Math.max(1,Math.round(48/Math.max(8,hero.ringText.length))));
  return <>
    <section className="hero" ref={heroRef} onMouseMove={mouse}>
      <div className="aurora aurora-a"/><div className="aurora aurora-b"/><div className="aurora aurora-c"/>
      <div className="dot-grid"/><div className="grain"/>
      <div className="container hero-inner">
        <div className="hero-copy">
          {hero.showBadge && <p className="availability hero-anim"><span className="pulse-dot"/>{p.availability}</p>}
          <p className="greeting hero-anim">{p.greeting}</p>
          <h1 className="hero-title hero-anim">{hero.nameLine1}<br/><span className="accent-word">{hero.nameAccent}
            <svg className="underline-draw" viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true"><path d="M6 15 C 90 5, 220 4, 314 11" fill="none" strokeWidth="7" strokeLinecap="round" strokeDasharray="320"/></svg>
          </span></h1>
          <p className="hero-role hero-anim">{p.role} · {hero.focusPrefix} <RotatingWord words={hero.focusWords}/></p>
          <p className="hero-intro hero-anim">{p.intro}</p>
          <div className="hero-actions hero-anim">
            <Link to="/about" navigate={navigate} className="btn primary">{hero.ctaPrimary} <ArrowRight size={17}/></Link>
            <Link to="/cv" navigate={navigate} className="btn ghost"><DownloadSimple size={17}/> {hero.ctaSecondary}</Link>
          </div>
          <div className="hero-anim"><Socials profile={p}/></div>
        </div>
        <div className="hero-photo-wrap">
          <div className="photo-blob"/>
          <div className="hero-photo-card"><img src={p.photo} alt={p.name}/></div>
          <div className="photo-outline" aria-hidden="true"/>
          {hero.chips.map((chip,i)=><div key={chip.id} className={`photo-chip chip-${i%2?'b':'a'}`}>
            {i%2?<Sparkle size={15}/>:<MapPin size={15}/>}<span><small>{chip.name}</small>{chip.value}</span></div>)}
          <div className="ring-badge" aria-hidden="true">
            <svg viewBox="0 0 100 100"><defs><path id="ringcirc" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs>
            <text><textPath href="#ringcirc">{ring}</textPath></text></svg>
            <ArrowDown size={18}/>
          </div>
          <span className="sparkle sparkle-1" aria-hidden="true">✦</span>
          <span className="sparkle sparkle-2" aria-hidden="true">✦</span>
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
      {[0,1].map(i=><span key={i}>{content.site.marquee.map(x=><b key={x.id}>{x.name} <i>✦</i></b>)}</span>)}
    </div></div>

    <section className="section container">
      <div className="about-preview">
        <div className="reveal"><p className="eyebrow"><span/> {sec.aboutEyebrow}</p><h2>{p.aboutTitle}</h2><p className="section-text">{p.aboutText}</p>
          <Link to="/about" navigate={navigate} className="text-link">{sec.aboutLink} <ArrowRight size={16}/></Link></div>
        <div className="highlight-stack">{content.highlights.map((h,i)=>
          <div key={h.id} className={`highlight-card reveal delay-${i%3}`}><span className="highlight-num">0{i+1}</span><h3>{h.title}</h3><p>{h.text}</p></div>)}</div>
      </div>
    </section>

    <Tagline text={sec.tagline}/>

    <section className="section projects-section">
      <div className="container"><SectionHead eyebrow={sec.projectsEyebrow} title={sec.projectsHeading} text={sec.projectsText}/></div>
      {projects.length
        ? <ProjectMarquee projects={projects} navigate={navigate}/>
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
      <div className="blog-grid">{blogs.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore}/>)}</div>
      {!blogs.length && <div className="empty-box">{sec.blogEmpty}</div>}
    </section>

    <section className="container"><div className="cta-panel reveal"><h2>{sec.ctaHeading}</h2><p>{sec.ctaText}</p>
      <Link to="/contact" navigate={navigate} className="btn light">{sec.ctaButton} <ArrowRight size={17}/></Link></div></section>

    <section className="section container"><ContactBlock content={content} sendMessage={sendMessage} compact/></section>
  </>;
}

function ProjectMarquee({projects,navigate}){
  const ref=useRef(null); const drag=useRef(null); const paused=useRef(false);
  useEffect(()=>{
    if(reducedMotion()) return; let raf,last=performance.now();
    const step=t=>{ const el=ref.current;
      if(el&&!paused.current&&!drag.current){
        el.scrollLeft+=Math.min(40,t-last)*0.035;
        if(el.scrollLeft>=el.scrollWidth/2) el.scrollLeft-=el.scrollWidth/2;
      }
      last=t; raf=requestAnimationFrame(step); };
    raf=requestAnimationFrame(step); return ()=>cancelAnimationFrame(raf);
  },[]);
  const doubled=[...projects,...projects];
  return <div className="project-marquee" ref={ref}
    onMouseEnter={()=>paused.current=true} onMouseLeave={()=>{paused.current=false;drag.current=null;}}
    onPointerDown={e=>{drag.current={x:e.clientX,left:ref.current.scrollLeft,moved:false};}}
    onPointerMove={e=>{ if(!drag.current) return; const dx=e.clientX-drag.current.x;
      if(Math.abs(dx)>6) drag.current.moved=true; ref.current.scrollLeft=drag.current.left-dx; }}
    onPointerUp={()=>setTimeout(()=>drag.current=null,0)}
    onClickCapture={e=>{ if(drag.current?.moved){ e.preventDefault(); e.stopPropagation(); } }}>
    <div className="project-track">
      {doubled.map((pr,i)=><ProjectCard key={pr.id+'-'+i} project={pr} navigate={navigate}/>)}
    </div>
  </div>;
}
function ProjectCard({project,navigate}){
  return <article className="project-card">
    <Link to={`/projects/${project.id}`} navigate={navigate} className="card-link" data-cursor="View" draggable={false}>
      <div className="card-media"><Thumb image={project.image} title={project.title} category={project.category}/><span className="card-arrow"><ArrowUpRight size={18}/></span></div>
      <div className="card-body"><p className="card-meta">{project.category} · {fmtDate(project.date)}</p><h3>{project.title}</h3><p>{project.description}</p>
      <div className="tags">{(project.tags||[]).map(t=><span key={t}>{t}</span>)}</div></div>
    </Link></article>;
}
function BlogCard({blog,navigate,index=0,readMore='Read more'}){
  return <article className={`blog-card reveal delay-${index%3}`}>
    <Link to={`/blog/${blog.slug}`} navigate={navigate} className="card-link" data-cursor="Read">
      <div className="card-media"><Thumb image={blog.image} title={blog.title} category={blog.category}/>
        <span className="date-pill">{fmtDate(blog.date)} · {blog.readTime}</span></div>
      <div className="card-body"><p className="card-meta">{blog.category}</p><h3>{blog.title}</h3><p>{blog.excerpt}</p>
      <span className="text-link">{readMore} <ArrowRight size={15}/></span></div>
    </Link></article>;
}
function SkillCards({skills}){
  const [open,setOpen]=useState(null);
  return <div className="skill-list">{skills.map((s,i)=>{
    const isOpen=open===s.id;
    return <div key={s.id} className={`skill-row reveal ${isOpen?'open':''}`}>
      <button className="skill-row-head" onClick={()=>setOpen(isOpen?null:s.id)} aria-expanded={isOpen}>
        <span className="row-num">{String(i+1).padStart(2,'0')}</span>
        <span className="row-title">{s.name}</span>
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
  const ref=useRef(null); const words=text.split(' '); const [active,setActive]=useState(0);
  useEffect(()=>{ let raf; const on=()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ const el=ref.current; if(!el) return;
    const r=el.getBoundingClientRect(); const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(innerHeight*.65))); setActive(Math.floor(p*words.length)); }); };
    addEventListener('scroll',on,{passive:true}); on(); return ()=>removeEventListener('scroll',on); },[words.length]);
  return <section className="tagline container"><p ref={ref}>{words.map((w,i)=><span key={i} className={i<active?'lit':''}>{w} </span>)}</p></section>;
}
function PageHero({eyebrow,title,text}){ return <section className="page-hero container"><p className="eyebrow reveal"><span/> {eyebrow}</p><h1 className="page-title reveal">{title}</h1>{text&&<p className="page-sub reveal">{text}</p>}</section>; }

function About({content,navigate}){
  const p=content.profile, pg=content.site.pages, sec=content.site.sections;
  return <div className="page">
    <PageHero eyebrow={pg.aboutEyebrow} title={p.aboutTitle} text={p.intro}/>
    <section className="container about-layout">
      <div className="about-photo reveal"><img src={p.photo} alt={p.name}/><div className="about-photo-card"><strong>{p.name}</strong><span>{p.role}</span><span><MapPin size={15}/> {p.location}</span><Socials profile={p}/></div></div>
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
    <section className="container"><div className="cta-panel reveal"><h2>{sec.ctaHeading}</h2><p>{sec.ctaText}</p><Link to="/contact" navigate={navigate} className="btn light">{sec.ctaButton} <ArrowRight size={17}/></Link></div></section>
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

function BlogList({content,navigate}){
  const pg=content.site.pages, sec=content.site.sections;
  const [q,setQ]=useState(''); const [cat,setCat]=useState('All');
  const blogs=content.blogs.filter(b=>b.status==='published');
  const cats=['All',...new Set(blogs.map(b=>b.category).filter(Boolean))];
  const filtered=blogs.filter(b=>(cat==='All'||b.category===cat)&&(b.title+b.excerpt+b.category).toLowerCase().includes(q.toLowerCase()));
  return <div className="page"><PageHero eyebrow={pg.blogEyebrow} title={pg.blogTitle} text={pg.blogSub}/>
    <section className="container">
      <div className="filter-bar reveal">
        <div className="search-wrap"><input className="search-input" placeholder={pg.searchPlaceholder} value={q} onChange={e=>setQ(e.target.value)}/>
        {q && <button className="search-clear" onClick={()=>setQ('')} aria-label="Clear search"><X size={16}/></button>}</div>
        <div className="filter-chips">{cats.map(c=><button key={c} className={cat===c?'active':''} onClick={()=>setCat(c)}>
          {cat===c && <motion.span layoutId="filter-pill" className="filter-pill-bg" transition={{type:'spring',stiffness:420,damping:34}}/>}
          <span>{c}</span></button>)}</div>
      </div>
      <p className="result-count">{filtered.length} {pg.articlesLabel}</p>
      <div className="blog-grid">{filtered.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore}/>)}</div>
      {!filtered.length && <div className="empty-box">{pg.blogNoResults}</div>}
    </section></div>;
}
function BlogDetail({content,navigate,slug}){
  const pg=content.site.pages, sec=content.site.sections;
  const blog=content.blogs.find(b=>b.slug===slug&&b.status==='published');
  if(!blog) return <section className="page narrow center"><h1 className="page-title">{pg.articleNotFound}</h1><button className="btn primary" onClick={()=>navigate('/blog')}>{pg.backToBlog}</button></section>;
  const related=content.blogs.filter(b=>b.status==='published'&&b.id!==blog.id).slice(0,3);
  return <div className="page"><article className="container narrow">
    <button className="text-link back-link" onClick={()=>navigate('/blog')}>← {pg.backToBlog}</button>
    <p className="eyebrow reveal"><span/> {blog.category}</p><h1 className="article-title reveal">{blog.title}</h1>
    <p className="article-meta reveal"><CalendarBlank size={16}/> {fmtDate(blog.date)} <Clock size={16}/> {blog.readTime} · {pg.byLabel} {content.profile.name}</p>
    <div className="article-media reveal"><Thumb image={blog.image} title={blog.title} category={blog.category}/></div>
    <div className="article-body reveal">{blog.body.split(/\n\s*\n/).map((para,i)=>para.startsWith('## ')
      ? <h2 key={i}>{para.replace(/^##\s+/,'')}</h2> : <p key={i}>{para}</p>)}</div>
    <div className="tags big">{(blog.tags||[]).map(t=><span key={t}>#{t}</span>)}</div>
  </article>
  {related.length>0 && <section className="section container"><SectionHead eyebrow={pg.keepReadingEyebrow} title={pg.keepReadingHeading}/><div className="blog-grid">{related.map((b,i)=><BlogCard key={b.id} blog={b} navigate={navigate} index={i} readMore={sec.readMore}/>)}</div></section>}
  </div>;
}
function ProjectDetail({content,navigate,id}){
  const pg=content.site.pages;
  const pr=content.projects.find(x=>x.id===id&&x.status==='published');
  if(!pr) return <section className="page narrow center"><h1 className="page-title">{pg.projectNotFound}</h1><button className="btn primary" onClick={()=>navigate('/')}>{pg.notFoundButton}</button></section>;
  return <div className="page"><section className="container narrow">
    <button className="text-link back-link" onClick={()=>navigate('/')}>← {pg.backToProjects}</button>
    <p className="eyebrow reveal"><span/> {pr.category}</p><h1 className="article-title reveal">{pr.title}</h1>
    <p className="page-sub reveal">{pr.description}</p>
    <div className="article-media reveal"><Thumb image={pr.image} title={pr.title} category={pr.category}/></div>
    <div className="article-body reveal">{(pr.details||pr.description).split(/\n\s*\n/).map((x,i)=><p key={i}>{x}</p>)}</div>
    <div className="tags big">{(pr.tags||[]).map(t=><span key={t}>{t}</span>)}</div>
    {pr.link && (pr.link.startsWith('/') ? <button className="btn primary" onClick={()=>navigate(pr.link)}>{pg.openProject} <ArrowRight size={17}/></button>
      : <a className="btn primary" href={pr.link} target="_blank" rel="noreferrer">{pg.visitProject} <ArrowUpRight size={17}/></a>)}
  </section></div>;
}

function CV({content,navigate}){
  const p=content.profile, pg=content.site.pages, sec=content.site.sections;
  return <div className="page"><PageHero eyebrow={pg.cvEyebrow} title={pg.cvTitle} text={pg.cvSub}/>
    <section className="container">
      <div className="cv-actions reveal">
        {p.cvUrl && <a className="btn primary" href={p.cvUrl} download={p.cvName||'CV.pdf'} target="_blank" rel="noreferrer"><DownloadSimple size={17}/> {pg.downloadCv}</a>}
        <button className="btn ghost" onClick={()=>window.print()}><Printer size={17}/> {pg.printCv}</button>
        <Link to="/contact" navigate={navigate} className="btn ghost">{sec.ctaButton} <ArrowRight size={16}/></Link>
      </div>
      <div className="cv-sheet reveal">
        <header className="cv-head"><img src={p.photo} alt={p.name}/><div><h2>{p.name}</h2><p className="cv-role">{p.role}</p>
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
    <div className="footer-cta reveal"><h2>{pg.footerCtaHeading}</h2>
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
