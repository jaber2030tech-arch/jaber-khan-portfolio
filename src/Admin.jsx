import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Article, ArrowDown, ArrowLeft, ArrowUp, Briefcase, CalendarBlank, CalendarClock, ChartBar, CheckCircle, Clock, DownloadSimple, EnvelopeSimple, GearSix, GraduationCap, House, LockKey, Palette, Pencil, Plus, Save, SignOut, Sparkle, Trash, Trophy, UploadSimple, UserCircle } from './icons.js';
import { defaultContent, mergeContent, slugify, uid } from './data.js';
import { Area, DragList, Field, FileField, ImageField, Select, Toggle } from './ui.jsx';

const tabs = [
  ['overview','Overview',ChartBar],['headerHero','Header & Hero',UserCircle],['sections','Sections & Pages',Article],['about','About & Skills',Sparkle],
  ['projects','Projects',Briefcase],['blogs','Blog Posts',Article],['cv','CV / Resume',GraduationCap],
  ['contact','Contact & Social',EnvelopeSimple],['theme','Theme & Colors',Palette],['messages','Messages',EnvelopeSimple],['settings','Backup & Settings',GearSix]
];
const presets = [
  ['Emerald & Amber (final design)','#0C7A5F','#F2A93B'],['Royal Blue & Coral','#1d4ed8','#fb7185'],
  ['Violet & Lime','#6d28d9','#84cc16'],['Teal & Orange','#0e7490','#f97316'],
  ['Rose & Gold','#be123c','#d97706'],['Forest & Cream','#166534','#eab308']
];

export default function Admin({ content:savedContent, saveContent, messages, setMessages, saveState, firebaseMode, onLogout, navigate }) {
  const [tab,setTab]=useState('overview');
  const [query,setQuery]=useState('');
  const [editing,setEditing]=useState(null); // {kind:'blogs'|'projects', id, schedule:bool}
  const importRef=useRef(null);
  // In-app modal dialogs (no native confirm/alert): askDialog() resolves
  // true/false; showAlert() is a one-button notice.
  const [dialog,setDialog]=useState(null);
  const dialogResolve=useRef(null);
  const dialogTrigger=useRef(null);
  const dialogCancelRef=useRef(null);
  const dialogOkRef=useRef(null);
  const dialogTitleId=useId();
  const dialogMsgId=useId();
  const askDialog=(opts)=>new Promise(resolve=>{
    dialogTrigger.current=document.activeElement;
    dialogResolve.current=resolve;
    setDialog({cancelLabel:'Cancel',confirmLabel:'OK',...opts});
  });
  const showAlert=(title,message)=>askDialog({title,message,alertOnly:true,confirmLabel:'OK'});
  const closeDialog=(result)=>{
    const resolve=dialogResolve.current; dialogResolve.current=null;
    setDialog(null);
    const trigger=dialogTrigger.current; dialogTrigger.current=null;
    if(trigger&&trigger.isConnected&&typeof trigger.focus==='function') trigger.focus();
    if(resolve) resolve(result);
  };
  useEffect(()=>{
    if(!dialog) return;
    // Focus the safe choice first (Cancel for confirms, OK for notices).
    const target=dialog.alertOnly?dialogOkRef.current:dialogCancelRef.current;
    target?.focus();
    const prevOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{ document.body.style.overflow=prevOverflow; };
  },[dialog]);
  const onDialogKeyDown=e=>{
    if(e.key==='Escape'){ e.preventDefault(); closeDialog(false); return; }
    if(e.key!=='Tab') return;
    const buttons=[dialogCancelRef.current,dialogOkRef.current].filter(Boolean);
    if(!buttons.length) return;
    const first=buttons[0], last=buttons[buttons.length-1];
    if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
  };
  // MANUAL SAVE ONLY (v12): every edit lives in this local draft state.
  // Nothing is written to Firestore/localStorage until an explicit
  // Save / Publish / Schedule / Delete button calls saveContent().
  const [draft,setDraft]=useState(()=>structuredClone(savedContent));
  const content=draft;
  // Dirty = the user actually edited since last load/save/discard.
  // NEVER deep-compare draft vs savedContent: in Firebase mode the draft
  // is initialised from local/default content before the first Firestore
  // snapshot arrives, and saved docs carry extra fields (updatedAt
  // Timestamp, missing scheduledAt, merged defaults) — a JSON compare
  // then reports "unsaved" forever and blocks the snapshot sync below.
  const [dirty,setDirty]=useState(false);
  const dirtyRef=useRef(false); dirtyRef.current=dirty;
  const editSeq=useRef(0); // bumped on every user edit
  const markDirty=()=>{ editSeq.current+=1; setDirty(true); };
  const clearDirtyIfUnchanged=(seq)=>{ if(editSeq.current===seq) setDirty(false); };
  // Pick up fresh saved content (e.g. Firestore snapshot) only when clean,
  // so an in-progress edit is never overwritten under the user.
  useEffect(()=>{ if(!dirtyRef.current) setDraft(structuredClone(savedContent)); },[savedContent]);
  useEffect(()=>{
    const warn=e=>{ if(dirtyRef.current){ e.preventDefault(); e.returnValue=''; } };
    addEventListener('beforeunload',warn); return ()=>removeEventListener('beforeunload',warn);
  },[]);
  const setContent=(updater)=>{ markDirty(); setDraft(prev=>mergeContent(typeof updater==='function'?updater(prev):updater)); };
  const p=content.profile;
  const setProfile=(patch)=>setContent(c=>({...c,profile:{...c.profile,...patch}}));
  const setList=(key,list)=>setContent(c=>({...c,[key]:list}));
  const updateItem=(key,id,patch)=>setList(key, content[key].map(x=>x.id===id?{...x,...patch}:x));
  const setSite=(group,patch)=>setContent(c=>({...c,site:{...c.site,[group]:{...c.site[group],...patch}}}));
  const setHeroList=(key,list)=>setSite('hero',{[key]:list});
  const removeItem=async(key,id)=>{
    if(await askDialog({title:'Delete this item?',message:'Press "Save changes" afterwards to apply.',confirmLabel:'Delete',danger:true}))
      setList(key, content[key].filter(x=>x.id!==id));
  };
  const stats=useMemo(()=>({
    projects:content.projects.length, publishedProjects:content.projects.filter(x=>x.status==='published').length,
    blogs:content.blogs.length, publishedBlogs:content.blogs.filter(x=>x.status==='published').length,
    drafts:[...content.projects,...content.blogs].filter(x=>x.status==='draft').length,
    scheduled:[...content.projects,...content.blogs].filter(x=>x.status==='scheduled').length,
    unread:messages.filter(m=>!m.read).length
  }),[content,messages]);

  const guardLeave=async()=>!dirty||askDialog({title:'Unsaved changes',message:'You have unsaved changes. They will stay in the dashboard until you save or discard them. Continue?',confirmLabel:'Continue'});
  const leaveTo=async(action)=>{ if(await guardLeave()) action(); };
  const switchTab=async(id)=>{ if(id===tab) return; if(!await guardLeave()) return; setTab(id); setQuery(''); setEditing(null); };
  async function saveAll(next=draft){
    const seq=editSeq.current;
    const ok=await saveContent(next);
    if(ok) clearDirtyIfUnchanged(seq);
    return ok;
  }
  async function discard(){
    if(await askDialog({title:'Discard unsaved changes?',message:'All unsaved changes will be lost. Saved content stays as it is.',confirmLabel:'Discard',danger:true})){
      setDraft(structuredClone(savedContent)); setDirty(false); setEditing(null);
    }
  }

  // --- Blog / project list + editor helpers ---
  const uniqueSlug=(title,selfId)=>{
    const base=slugify(title)||'post'; let slug=base, n=2;
    while(content.blogs.some(b=>b.id!==selfId&&b.slug===slug)) slug=`${base}-${n++}`;
    return slug;
  };
  function newItem(kind){
    const item=kind==='blogs'
      ? {id:uid(),title:'New blog post',slug:uniqueSlug('new-blog-post',null)+'-'+uid().slice(0,4),category:'Technology',excerpt:'',body:'',image:'',date:new Date().toISOString().slice(0,10),status:'draft',scheduledAt:'',readTime:'3 min read',tags:[]}
      : {id:uid(),title:'New project',category:'Web Development',description:'',details:'',image:'',link:'',tags:[],status:'draft',scheduledAt:'',featured:false,date:new Date().toISOString().slice(0,10)};
    setList(kind,[item,...content[kind]]);
    setEditing({kind,id:item.id,schedule:false});
  }
  async function deleteItem(kind,id){
    const item=content[kind].find(x=>x.id===id);
    if(!await askDialog({title:`Delete ${kind==='blogs'?'blog post':'project'}?`,message:`"${item?.title||'this item'}" will be deleted permanently. This saves immediately.`,confirmLabel:'Delete',danger:true})) return;
    const next={...draft,[kind]:draft[kind].filter(x=>x.id!==id)};
    setDraft(next); if(editing?.id===id) setEditing(null);
    const seq=editSeq.current;
    const ok=await saveContent(next);
    if(ok) clearDirtyIfUnchanged(seq); else setDirty(true);
  }
  function moveItem(kind,id,dir){
    const list=[...content[kind]]; const i=list.findIndex(x=>x.id===id); const j=i+dir;
    if(i<0||j<0||j>=list.length) return;
    [list[i],list[j]]=[list[j],list[i]]; setList(kind,list);
  }
  async function applyStatus(kind,item,status){
    let patch={status};
    if(status==='scheduled'){
      if(!item.scheduledAt){ await showAlert('Pick a date and time','Please pick a date and time for scheduling first.'); return; }
      const when=new Date(item.scheduledAt);
      if(isNaN(when)||when.getTime()<=Date.now()){ await showAlert('Scheduled time must be in the future','Please choose a date and time that is still to come.'); return; }
      patch={status,scheduledAt:when.toISOString(),date:when.toISOString().slice(0,10)};
    }
    if(status==='published') patch={status,scheduledAt:''};
    const next={...draft,[kind]:draft[kind].map(x=>x.id===item.id?{...x,...patch}:x)};
    setDraft(next);
    const seq=editSeq.current;
    const ok=await saveContent(next);
    if(ok){ clearDirtyIfUnchanged(seq); setEditing(null); }
    else { setDirty(true); await showAlert('Save failed','Check your connection and try again. Your post is still here in the editor — nothing was lost.'); }
  }

  function exportBackup(){
    const blob=new Blob([JSON.stringify({content,messages,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='jaber-portfolio-backup.json'; a.click(); URL.revokeObjectURL(a.href);
  }
  async function importBackup(file){
    try{ const data=JSON.parse(await file.text()); if(!data.content) throw new Error(); markDirty(); setDraft(mergeContent(data.content)); if(Array.isArray(data.messages)) setMessages(data.messages); await showAlert('Backup imported','The backup is loaded in the editor. Press "Save changes" to apply it.'); }
    catch{ await showAlert('Import failed','This backup file could not be imported.'); }
  }

  return <div className="admin-shell">
    <aside className="admin-side">
      <button className="admin-brand" onClick={()=>leaveTo(()=>navigate('/'))}><span>{p.name.split(' ').map(x=>x[0]).slice(-2).join('')}</span><div><strong>{p.shortName}</strong><small>Admin Dashboard</small></div></button>
      <nav>{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>switchTab(id)}><Icon size={19}/>{label}{id==='messages'&&stats.unread>0&&<em>{stats.unread}</em>}</button>)}</nav>
      <div className="admin-side-foot">
        <button onClick={()=>leaveTo(()=>navigate('/'))}><House size={18}/> View website</button>
        <button onClick={()=>leaveTo(onLogout)}><SignOut size={18}/> Log out</button>
      </div>
    </aside>

    <main className="admin-main">
      <header className="admin-top">
        <div><p className="eyebrow"><span/> {firebaseMode?'Firebase connected':'Local mode'}</p><h1>{tabs.find(t=>t[0]===tab)[1]}</h1></div>
        <div className="save-bar">
          <div className={`save-pill ${saveState==='error'?'error':dirty?'unsaved':saveState}`}>{saveState==='saving'?'Saving…':saveState==='error'?'Save failed — check connection':dirty?'● Unsaved changes':'All changes saved'}</div>
          {dirty && <button className="mini-btn" onClick={discard}>Discard changes</button>}
          <button className="add-btn" disabled={!dirty||saveState==='saving'} onClick={()=>saveAll()}><Save size={17}/> Save changes</button>
        </div>
      </header>

      {!firebaseMode && <div className="notice"><strong>Local mode:</strong> nothing auto-saves — press Save changes / Publish and it saves in this browser. To make admin updates visible to every visitor on every device, connect Firebase using the steps in the Bangla README, then redeploy. Use Backup regularly until then.</div>}

      {tab==='overview' && <>
        <div className="stat-grid">
          {[['Projects',stats.projects,`${stats.publishedProjects} published`],['Blog posts',stats.blogs,`${stats.publishedBlogs} published`],['Drafts',stats.drafts,'not visible to visitors'],['Scheduled',stats.scheduled,'auto-publish at set time'],['Unread messages',stats.unread,'from contact form']].map(([a,b,c])=><div className="stat-card" key={a}><span>{a}</span><strong>{b}</strong><small>{c}</small></div>)}
        </div>
        <div className="admin-grid-2">
          <section className="panel"><h3>Quick actions</h3><div className="quick-grid">
            <button onClick={()=>{switchTab('blogs');}}><Plus/> Write blog post</button>
            <button onClick={()=>{switchTab('projects');}}><Plus/> Add project</button>
            <button onClick={()=>switchTab('headerHero')}><UserCircle/> Edit hero section</button>
            <button onClick={()=>switchTab('theme')}><Palette/> Change colors</button>
            <button onClick={exportBackup}><DownloadSimple/> Download backup</button>
            <button onClick={()=>leaveTo(()=>navigate('/'))}><House/> Preview website</button>
          </div></section>
          <section className="panel"><h3>Content checklist</h3><ul className="check-list">
            <li className={p.photo?'done':''}><CheckCircle/> Profile photo</li>
            <li className={content.education.length?'done':''}><CheckCircle/> Education details {content.education.length?'':'— add in CV tab'}</li>
            <li className={content.experience.length?'done':''}><CheckCircle/> Work experience {content.experience.length?'':'— add in CV tab'}</li>
            <li className={p.cvUrl?'done':''}><CheckCircle/> CV PDF {p.cvUrl?'':'— upload in CV tab'}</li>
            <li className={p.github?'done':''}><CheckCircle/> GitHub link {p.github?'':'— optional, add in Contact tab'}</li>
          </ul></section>
        </div>
        <section className="panel"><h3>How drag & drop works</h3><p className="muted">Blog Posts and Projects show a clean list — use Edit to open one item, Schedule to set a publish time, and the ↑ ↓ buttons to reorder. Nothing auto-saves: press Save changes, Save draft, Publish or Schedule to store your work. Images can be dragged directly into image boxes.</p></section>
      </>}

      {tab==='headerHero' && <>
        <section className="panel form-stack"><h3>Header</h3>
          <div className="form-grid">
            <Field label="Logo monogram" value={content.site.header.monogram} onChange={v=>setSite('header',{monogram:v})}/>
            <Field label="Short name (logo)" value={p.shortName} onChange={v=>setProfile({shortName:v})}/>
          </div>
          <div className="form-grid">
            <Field label="Menu: About" value={content.site.header.navAbout} onChange={v=>setSite('header',{navAbout:v})}/>
            <Field label="Menu: Projects" value={content.site.header.navProjects} onChange={v=>setSite('header',{navProjects:v})}/>
            <Field label="Menu: Blog" value={content.site.header.navBlog} onChange={v=>setSite('header',{navBlog:v})}/>
            <Field label="Menu: CV" value={content.site.header.navCv} onChange={v=>setSite('header',{navCv:v})}/>
            <Field label="Menu: Contact" value={content.site.header.navContact} onChange={v=>setSite('header',{navContact:v})}/>
          </div>
          <Field label="Header button" value={content.site.header.letsTalk} onChange={v=>setSite('header',{letsTalk:v})}/>
        </section>
        <section className="panel form-grid">
          <ImageField label="Profile photo" value={p.photo} onChange={v=>setProfile({photo:v})} />
          <div className="form-stack">
            <div className="form-grid"><Field label="Full name" value={p.name} onChange={v=>setProfile({name:v})}/>
            <Field label="Professional title / role" value={p.role} onChange={v=>setProfile({role:v})} placeholder="e.g. Technology Enthusiast"/></div>
            <div className="form-grid"><Field label="Hero name — first line" value={content.site.hero.nameLine1} onChange={v=>setSite('hero',{nameLine1:v})}/>
            <Field label="Hero name — accent word" value={content.site.hero.nameAccent} onChange={v=>setSite('hero',{nameAccent:v})}/></div>
            <Field label="Greeting" value={p.greeting} onChange={v=>setProfile({greeting:v})}/>
            <div className="form-grid"><Field label="Availability badge" value={p.availability} onChange={v=>setProfile({availability:v})}/>
            <Toggle label="Show availability badge" checked={content.site.hero.showBadge} onChange={v=>setSite('hero',{showBadge:v})}/></div>
            <Area label="Short introduction" rows={4} value={p.intro} onChange={v=>setProfile({intro:v})}/>
            <div className="form-grid"><Field label="Primary button" value={content.site.hero.ctaPrimary} onChange={v=>setSite('hero',{ctaPrimary:v})}/>
            <Field label="Secondary button" value={content.site.hero.ctaSecondary} onChange={v=>setSite('hero',{ctaSecondary:v})}/></div>
            <div className="form-grid"><Field label="Rotating ring text" value={content.site.hero.ringText} onChange={v=>setSite('hero',{ringText:v})}/>
            <Field label="Scroll cue label" value={content.site.hero.scrollLabel} onChange={v=>setSite('hero',{scrollLabel:v})}/></div>
            <Field label="Location" value={p.location} onChange={v=>setProfile({location:v})}/>
          </div>
        </section>
        <section className="panel"><div className="panel-head"><div><h3>Rotating focus words</h3><p className="muted">Shown after the prefix, one by one. Drag to reorder.</p></div>
          <button className="add-btn" onClick={()=>setHeroList('focusWords',[...content.site.hero.focusWords,{id:uid(),name:'New focus'}])}><Plus/> Add</button></div>
          <Field label="Focus prefix" value={content.site.hero.focusPrefix} onChange={v=>setSite('hero',{focusPrefix:v})}/>
          <DragList items={content.site.hero.focusWords} onReorder={l=>setHeroList('focusWords',l)} emptyText="No focus words yet."
            renderItem={item=><div className="form-grid"><Field label="Word / phrase" value={item.name} onChange={v=>setHeroList('focusWords',content.site.hero.focusWords.map(x=>x.id===item.id?{...x,name:v}:x))}/>
            <button className="mini-btn danger align-end" onClick={()=>setHeroList('focusWords',content.site.hero.focusWords.filter(x=>x.id!==item.id))}><Trash/> Delete</button></div>} />
        </section>
        <section className="panel"><div className="panel-head"><h3>Floating photo chips</h3>
          <button className="add-btn" onClick={()=>setHeroList('chips',[...content.site.hero.chips,{id:uid(),name:'Label',value:'Value'}])}><Plus/> Add</button></div>
          <DragList items={content.site.hero.chips} onReorder={l=>setHeroList('chips',l)} emptyText="No chips yet."
            renderItem={item=><div className="form-grid">
              <Field label="Small label" value={item.name} onChange={v=>setHeroList('chips',content.site.hero.chips.map(x=>x.id===item.id?{...x,name:v}:x))}/>
              <Field label="Value" value={item.value} onChange={v=>setHeroList('chips',content.site.hero.chips.map(x=>x.id===item.id?{...x,value:v}:x))}/>
              <button className="mini-btn danger align-end" onClick={()=>setHeroList('chips',content.site.hero.chips.filter(x=>x.id!==item.id))}><Trash/> Delete</button></div>} />
        </section>
        <section className="panel"><div className="panel-head"><h3>Hero stats</h3>
          <button className="add-btn" onClick={()=>setHeroList('stats',[...content.site.hero.stats,{id:uid(),name:'New stat',value:'0',suffix:'+'}])}><Plus/> Add</button></div>
          <DragList items={content.site.hero.stats} onReorder={l=>setHeroList('stats',l)} emptyText="No stats yet."
            renderItem={item=><div className="form-grid">
              <Field label="Number" value={item.value} onChange={v=>setHeroList('stats',content.site.hero.stats.map(x=>x.id===item.id?{...x,value:v}:x))}/>
              <Field label="Suffix (+, %, …)" value={item.suffix} onChange={v=>setHeroList('stats',content.site.hero.stats.map(x=>x.id===item.id?{...x,suffix:v}:x))}/>
              <Field label="Label" value={item.name} onChange={v=>setHeroList('stats',content.site.hero.stats.map(x=>x.id===item.id?{...x,name:v}:x))}/>
              <button className="mini-btn danger align-end" onClick={()=>setHeroList('stats',content.site.hero.stats.filter(x=>x.id!==item.id))}><Trash/> Delete</button></div>} />
        </section>
        <section className="panel"><div className="panel-head"><h3>Marquee band words</h3>
          <button className="add-btn" onClick={()=>setSite('marquee',[...content.site.marquee,{id:uid(),name:'New word'}])}><Plus/> Add</button></div>
          <DragList items={content.site.marquee} onReorder={l=>setSite('marquee',l)} emptyText="No marquee words yet."
            renderItem={item=><div className="form-grid"><Field label="Word / phrase" value={item.name} onChange={v=>setSite('marquee',content.site.marquee.map(x=>x.id===item.id?{...x,name:v}:x))}/>
            <button className="mini-btn danger align-end" onClick={()=>setSite('marquee',content.site.marquee.filter(x=>x.id!==item.id))}><Trash/> Delete</button></div>} />
        </section>
      </>}

      {tab==='sections' && <>
        <TextGroup title="Homepage sections" values={content.site.sections} onChange={patch=>setSite('sections',patch)} fields={[
          ['aboutEyebrow','About eyebrow'],['aboutLink','About link'],['tagline','Tagline (word reveal)','area'],
          ['projectsEyebrow','Projects eyebrow'],['projectsHeading','Projects heading'],['projectsText','Projects text','area'],['projectsEmpty','Projects empty text'],['projectsLink','All projects link'],
          ['skillsEyebrow','Skills eyebrow'],['skillsHeading','Skills heading'],['skillsText','Skills text','area'],
          ['experienceEyebrow','Experience eyebrow'],['experienceHeading','Experience heading'],['experienceText','Experience text','area'],['experienceEmpty','Experience empty text'],
          ['blogEyebrow','Blog eyebrow'],['blogHeading','Blog heading'],['blogText','Blog text','area'],['blogLink','Blog link'],['blogEmpty','Blog empty text'],
          ['readMore','Read more label'],['ctaHeading','CTA heading'],['ctaText','CTA text'],['ctaButton','CTA button']
        ]}/>
        <TextGroup title="Pages, form & footer" values={content.site.pages} onChange={patch=>setSite('pages',patch)} fields={[
          ['aboutEyebrow','About page eyebrow'],['introHeading','Introduction heading'],['objectiveHeading','Objective heading'],['interestsHeading','Interests heading'],
          ['educationHeading','Education heading'],['educationEmpty','Education empty text'],['achievementsEyebrow','Achievements eyebrow'],['achievementsHeading','Achievements heading'],
          ['blogEyebrow','Blog page eyebrow'],['blogTitle','Blog page title'],['blogSub','Blog page subtitle','area'],['searchPlaceholder','Search placeholder'],['articlesLabel','Articles count label'],['blogNoResults','No results text'],
          ['projectsEyebrow','Projects page eyebrow'],['projectsTitle','Projects page title'],['projectsSub','Projects page subtitle','area'],['projectsSearchPlaceholder','Projects search placeholder'],['projectsLabel','Projects count label'],['projectsNoResults','Projects no results text'],
          ['shareLabel','Share label'],['shareCopy','Copy link label'],['shareCopied','Copied label'],['shareNative','Native share label'],
          ['backToBlog','Back to blog label'],['byLabel','By label'],['keepReadingEyebrow','Keep reading eyebrow'],['keepReadingHeading','Keep reading heading'],['articleNotFound','Article not found'],
          ['backToProjects','Back to projects label'],['projectNotFound','Project not found'],['openProject','Open project label'],['visitProject','Visit project label'],
          ['cvEyebrow','CV eyebrow'],['cvTitle','CV title'],['cvSub','CV subtitle','area'],['downloadCv','Download CV label'],['printCv','Print CV label'],
          ['summaryHeading','Summary heading'],['objectiveLabel','Objective label'],['experienceHeading','CV experience heading'],['skillsHeading','CV skills heading'],['interestsHeadingCv','CV interests heading'],
          ['contactEyebrow','Contact eyebrow'],['contactTitle','Contact title'],['contactSub','Contact subtitle','area'],['contactInfoHeading','Contact info heading'],
          ['contactCompactHeading','Homepage contact heading'],['contactEyebrowSmall','Contact small eyebrow'],['contactText','Contact text','area'],
          ['formHeading','Form heading'],['nameLabel','Name label'],['namePlaceholder','Name placeholder'],['emailLabel','Email label'],['emailPlaceholder','Email placeholder'],
          ['subjectLabel','Subject label'],['subjectPlaceholder','Subject placeholder'],['messageLabel','Message label'],['messagePlaceholder','Message placeholder'],
          ['sendButton','Send button'],['sendingButton','Sending button'],['successText','Success message','area'],['errorText','Validation error','area'],['sendErrorText','Send error','area'],
          ['linkedinLabel','LinkedIn label'],['facebookLabel','Facebook label'],
          ['notFoundEyebrow','404 eyebrow'],['notFoundTitle','404 title'],['notFoundText','404 text'],['notFoundButton','404 button'],
          ['footerCtaHeading','Footer CTA heading'],['footerCtaButton','Footer CTA button'],['footerExplore','Footer explore heading'],['footerContact','Footer contact heading'],
          ['copyright','Copyright text'],['builtWith','Footer credit'],['seoTitle','Browser / SEO title'],['seoDescription','SEO description','area']
        ]}/>
      </>}

      {tab==='about' && <>
        <section className="panel form-stack">
          <Field label="About heading" value={p.aboutTitle} onChange={v=>setProfile({aboutTitle:v})}/>
          <Area label="About me (detailed)" rows={6} value={p.aboutText} onChange={v=>setProfile({aboutText:v})}/>
          <Area label="Career objective" rows={3} value={p.objective} onChange={v=>setProfile({objective:v})}/>
          <Field label="Interests (comma separated)" value={p.interests.join(', ')} onChange={v=>setProfile({interests:v.split(',').map(x=>x.trim()).filter(Boolean)})}/>
        </section>
        <section className="panel"><div className="panel-head"><h3>Highlight cards</h3><button className="add-btn" onClick={()=>setList('highlights',[...content.highlights,{id:uid(),title:'New highlight',text:''}])}><Plus/> Add</button></div>
          <DragList items={content.highlights} onReorder={l=>setList('highlights',l)} emptyText="No highlight cards yet." renderItem={item=><div className="form-stack">
            <Field label="Title" value={item.title} onChange={v=>updateItem('highlights',item.id,{title:v})}/>
            <Area label="Text" rows={2} value={item.text} onChange={v=>updateItem('highlights',item.id,{text:v})}/>
            <button className="mini-btn danger align-end" onClick={()=>removeItem('highlights',item.id)}><Trash/> Delete</button></div>} /></section>
        <section className="panel"><div className="panel-head"><h3>Skills & expertise</h3><button className="add-btn" onClick={()=>setList('skills',[...content.skills,{id:uid(),name:'New skill',level:70,category:'Core'}])}><Plus/> Add skill</button></div>
          <DragList items={content.skills} onReorder={l=>setList('skills',l)} emptyText="No skills yet." renderItem={item=><div className="form-grid">
            <Field label="Skill name" value={item.name} onChange={v=>updateItem('skills',item.id,{name:v})}/>
            <Field label="Category" value={item.category} onChange={v=>updateItem('skills',item.id,{category:v})}/>
            <label className="field"><span>Level — {item.level}%</span><input type="range" min="0" max="100" value={item.level} onChange={e=>updateItem('skills',item.id,{level:+e.target.value})}/></label>
            <button className="mini-btn danger align-end" onClick={()=>removeItem('skills',item.id)}><Trash/> Delete</button></div>} /></section>
      </>}

      {tab==='projects' && <ContentManager kind="projects" items={content.projects} savedIds={new Set(savedContent.projects.map(x=>x.id))}
        query={query} setQuery={setQuery} editing={editing} setEditing={setEditing}
        onNew={newItem} onDelete={deleteItem} onMove={moveItem} updateItem={updateItem} applyStatus={applyStatus} uniqueSlug={uniqueSlug}/>}

      {tab==='blogs' && <ContentManager kind="blogs" items={content.blogs} savedIds={new Set(savedContent.blogs.map(x=>x.id))}
        query={query} setQuery={setQuery} editing={editing} setEditing={setEditing}
        onNew={newItem} onDelete={deleteItem} onMove={moveItem} updateItem={updateItem} applyStatus={applyStatus} uniqueSlug={uniqueSlug}/>}

      {tab==='cv' && <>
        <section className="panel form-stack"><h3>CV file</h3>
          <FileField label="Downloadable CV (PDF)" value={p.cvUrl} name={p.cvName} onChange={(v,name)=>setProfile({cvUrl:v,cvName:name||p.cvName})}/>
          <p className="muted">Visitors can also print / save the online CV as PDF from the CV page, even without an uploaded file.</p></section>
        <ListSection title="Education" items={content.education} onReorder={l=>setList('education',l)}
          onAdd={()=>setList('education',[...content.education,{id:uid(),institution:'Institution name',degree:'',period:'',description:''}])}
          render={item=><div className="form-stack"><div className="form-grid">
            <Field label="Institution" value={item.institution} onChange={v=>updateItem('education',item.id,{institution:v})}/>
            <Field label="Degree / qualification" value={item.degree} onChange={v=>updateItem('education',item.id,{degree:v})}/></div>
            <Field label="Period" value={item.period} onChange={v=>updateItem('education',item.id,{period:v})} placeholder="e.g. 2020 — 2024"/>
            <Area label="Details" rows={2} value={item.description} onChange={v=>updateItem('education',item.id,{description:v})}/>
            <button className="mini-btn danger align-end" onClick={()=>removeItem('education',item.id)}><Trash/> Delete</button></div>} />
        <ListSection title="Professional experience" items={content.experience} onReorder={l=>setList('experience',l)}
          onAdd={()=>setList('experience',[...content.experience,{id:uid(),organization:'Organization name',role:'',period:'',description:''}])}
          render={item=><div className="form-stack"><div className="form-grid">
            <Field label="Organization" value={item.organization} onChange={v=>updateItem('experience',item.id,{organization:v})}/>
            <Field label="Role / position" value={item.role} onChange={v=>updateItem('experience',item.id,{role:v})}/></div>
            <Field label="Period" value={item.period} onChange={v=>updateItem('experience',item.id,{period:v})} placeholder="e.g. Jan 2023 — Present"/>
            <Area label="Responsibilities & achievements" rows={3} value={item.description} onChange={v=>updateItem('experience',item.id,{description:v})}/>
            <button className="mini-btn danger align-end" onClick={()=>removeItem('experience',item.id)}><Trash/> Delete</button></div>} />
        <ListSection title="Achievements" items={content.achievements} onReorder={l=>setList('achievements',l)}
          onAdd={()=>setList('achievements',[...content.achievements,{id:uid(),title:'Achievement title',date:'',description:''}])}
          render={item=><div className="form-stack"><div className="form-grid">
            <Field label="Title" value={item.title} onChange={v=>updateItem('achievements',item.id,{title:v})}/>
            <Field label="Date / year" value={item.date} onChange={v=>updateItem('achievements',item.id,{date:v})}/></div>
            <Area label="Details" rows={2} value={item.description} onChange={v=>updateItem('achievements',item.id,{description:v})}/>
            <button className="mini-btn danger align-end" onClick={()=>removeItem('achievements',item.id)}><Trash/> Delete</button></div>} />
      </>}

      {tab==='contact' && <section className="panel form-stack">
        <div className="form-grid"><Field label="Email" type="email" value={p.email} onChange={v=>setProfile({email:v})}/>
        <Field label="Phone" value={p.phone} onChange={v=>setProfile({phone:v})}/></div>
        <Field label="WhatsApp number (with country code, digits only)" value={p.whatsapp} onChange={v=>setProfile({whatsapp:v.replace(/\D/g,'')})} hint="Example: 8801829795816"/>
        <Field label="LinkedIn URL" value={p.linkedin} onChange={v=>setProfile({linkedin:v})}/>
        <Field label="Facebook URL" value={p.facebook} onChange={v=>setProfile({facebook:v})}/>
        <div className="form-grid"><Field label="GitHub URL (optional)" value={p.github} onChange={v=>setProfile({github:v})}/>
        <Field label="Other website (optional)" value={p.website} onChange={v=>setProfile({website:v})}/></div>
      </section>}

      {tab==='theme' && <section className="panel form-stack">
        <h3>Color presets</h3>
        <div className="preset-grid">{presets.map(([name,a,b])=><button key={name} className="preset" onClick={()=>setContent(c=>({...c,theme:{...c.theme,accent:a,secondary:b}}))}>
          <span style={{background:a}}/><span style={{background:b}}/><strong>{name}</strong></button>)}</div>
        <div className="form-grid">
          <label className="field"><span>Main accent color</span><div className="color-row"><input type="color" value={content.theme.accent} onChange={e=>setContent(c=>({...c,theme:{...c.theme,accent:e.target.value}}))}/><code>{content.theme.accent}</code></div></label>
          <label className="field"><span>Secondary color</span><div className="color-row"><input type="color" value={content.theme.secondary} onChange={e=>setContent(c=>({...c,theme:{...c.theme,secondary:e.target.value}}))}/><code>{content.theme.secondary}</code></div></label>
        </div>
        <Select label="Default appearance" value={content.theme.mode} onChange={v=>setContent(c=>({...c,theme:{...c.theme,mode:v}}))} options={[{value:'light',label:'Light'},{value:'dark',label:'Dark'}]}/>
        <p className="muted">Visitors can also switch light / dark themselves from the top menu. Your choice here is the default for new visitors.</p>
        <div className="theme-preview"><span className="btn primary">Primary button</span><span className="btn ghost">Secondary</span><span className="chip">Accent chip</span></div>
      </section>}

      {tab==='messages' && <section className="panel">
        <div className="panel-head"><h3>Contact messages</h3><span className="muted">{stats.unread} unread</span></div>
        {!messages.length && <div className="empty-box">No messages yet. Messages sent from the contact form will appear here.</div>}
        <div className="message-list">{messages.map(m=><article key={m.id} className={m.read?'':'unread'}>
          <div className="inline-row"><strong>{m.name}</strong><span className="muted">{m.email}</span><span className="spacer"/><small>{m.createdAt?new Date(m.createdAt).toLocaleString():''}</small></div>
          {m.subject && <p><strong>{m.subject}</strong></p>}<p>{m.message}</p>
          <div className="inline-row">
            <a className="mini-btn" href={`mailto:${m.email}`}>Reply by email</a>
            <button className="mini-btn" onClick={()=>setMessages(messages.map(x=>x.id===m.id?{...x,read:!x.read}:x))}>{m.read?'Mark unread':'Mark read'}</button>
            <button className="mini-btn danger" onClick={async()=>{if(await askDialog({title:'Delete this message?',message:'This message will be deleted permanently.',confirmLabel:'Delete',danger:true}))setMessages(messages.filter(x=>x.id!==m.id));}}><Trash/> Delete</button>
          </div></article>)}</div>
      </section>}

      {tab==='settings' && <section className="panel form-stack">
        <h3>Backup & restore</h3>
        <p className="muted">Download a full backup of all content and messages. Import it anytime to restore or move to another computer.</p>
        <div className="inline-row wrap">
          <button className="btn primary small" onClick={exportBackup}><DownloadSimple/> Download backup</button>
          <button className="btn ghost small" onClick={()=>importRef.current?.click()}><UploadSimple/> Import backup</button>
          <input ref={importRef} type="file" accept="application/json" hidden onChange={e=>importBackup(e.target.files[0])}/>
        </div>
        <hr/>
        <h3>Admin password</h3>
        {firebaseMode ? <p className="muted">Firebase mode is on. Change the password from Firebase Console → Authentication → Users.</p>
        : <PasswordChange/>}
        <hr/>
        <h3>Reset website</h3>
        <p className="muted">Restore the original starter content. Download a backup first.</p>
        <button className="btn danger-btn small align-start" onClick={async()=>{if(await askDialog({title:'Reset all content?',message:'Content will return to the starter version. It applies only after you press Save changes.',confirmLabel:'Reset',danger:true})){markDirty();setDraft(structuredClone(defaultContent));}}}><Trash/> Reset to starter content</button>
      </section>}
    </main>
    {dialog && <div className="admin-dialog-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)closeDialog(false);}}>
      <div className="admin-dialog" role={dialog.alertOnly?'alertdialog':'dialog'} aria-modal="true"
        aria-labelledby={dialogTitleId} aria-describedby={dialogMsgId} onKeyDown={onDialogKeyDown}>
        <h2 id={dialogTitleId}>{dialog.title}</h2>
        <p id={dialogMsgId}>{dialog.message}</p>
        <div className="admin-dialog-actions">
          {!dialog.alertOnly && <button type="button" ref={dialogCancelRef} className="btn ghost small" onClick={()=>closeDialog(false)}>{dialog.cancelLabel}</button>}
          <button type="button" ref={dialogOkRef} className={`btn small ${dialog.danger?'danger-btn':'primary'}`} onClick={()=>closeDialog(true)}>{dialog.confirmLabel}</button>
        </div>
      </div>
    </div>}
  </div>;
}

function statusBadge(item){
  if(item.status==='scheduled'&&item.scheduledAt&&new Date(item.scheduledAt).getTime()>Date.now())
    return <span className="status-badge scheduled"><CalendarClock size={13}/> Scheduled · {new Date(item.scheduledAt).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}</span>;
  if(item.status==='published'||item.status==='scheduled') return <span className="status-badge published">Published</span>;
  return <span className="status-badge draft">Draft</span>;
}
const toLocalInput=iso=>{ if(!iso) return ''; const d=new Date(iso); if(isNaN(d)) return '';
  const pad=n=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const initialsOf=t=>(t||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');

function ContentManager({kind,items,savedIds,query,setQuery,editing,setEditing,onNew,onDelete,onMove,updateItem,applyStatus,uniqueSlug}){
  const isBlog=kind==='blogs';
  const label=isBlog?'Blog posts':'Projects';
  const editItem=editing?.kind===kind?items.find(x=>x.id===editing.id):null;
  const filtered=items.filter(x=>(x.title+' '+(x.category||'')).toLowerCase().includes(query.toLowerCase()));

  if(editItem){
    const item=editItem;
    const setTitle=v=>{
      // Slug stays stable for an already-saved post (no collision/overwrite);
      // a brand-new post gets a unique slug from its title.
      const patch=savedIds.has(item.id)?{title:v}:{title:v,slug:uniqueSlug(v,item.id)};
      updateItem(kind,item.id,patch);
    };
    return <section className="panel">
      <div className="panel-head">
        <button className="mini-btn" onClick={()=>setEditing(null)}><ArrowLeft size={16}/> Back to list</button>
        {statusBadge(item)}
      </div>
      <h3 className="editor-title">{savedIds.has(item.id)?'Edit':'New'} {isBlog?'blog post':'project'}</h3>
      <div className="form-grid">
        <ImageField label={isBlog?'Thumbnail image':'Project image'} value={item.image} onChange={v=>updateItem(kind,item.id,{image:v})}/>
        <div className="form-stack">
          <Field label="Title" value={item.title} onChange={setTitle}/>
          <div className="form-grid"><Field label="Category" value={item.category} onChange={v=>updateItem(kind,item.id,{category:v})}/>
          {isBlog
            ? <Field label="Publish date" type="date" value={item.date} onChange={v=>updateItem(kind,item.id,{date:v})}/>
            : <Field label="Date" type="date" value={item.date||''} onChange={v=>updateItem(kind,item.id,{date:v})}/>}</div>
          {isBlog && <Field label="Read time" value={item.readTime} onChange={v=>updateItem(kind,item.id,{readTime:v})}/>}
          <Area label="Short description" rows={2} value={isBlog?item.excerpt:item.description}
            onChange={v=>updateItem(kind,item.id,isBlog?{excerpt:v}:{description:v})}/>
          <Area label={isBlog?'Full article':'Full details'} rows={9} value={isBlog?item.body:item.details}
            onChange={v=>updateItem(kind,item.id,isBlog?{body:v}:{details:v})}
            hint={isBlog?'Blank line = new paragraph. Start a line with ## for a heading.':undefined}/>
          {!isBlog && <Field label="Project link" value={item.link} onChange={v=>updateItem(kind,item.id,{link:v})} placeholder="https://…"/>}
          <Field label="Tags (comma separated)" value={(item.tags||[]).join(', ')} onChange={v=>updateItem(kind,item.id,{tags:v.split(',').map(x=>x.trim()).filter(Boolean)})}/>
          {!isBlog && <Toggle label="Featured on homepage" checked={item.featured} onChange={v=>updateItem(kind,item.id,{featured:v})}/>}
        </div>
      </div>
      <div className={`schedule-box ${editing.schedule?'highlight':''}`}>
        <label className="field"><span><CalendarClock size={15}/> Schedule publish date &amp; time</span>
          <input type="datetime-local" autoFocus={editing.schedule} value={toLocalInput(item.scheduledAt)}
            onChange={e=>updateItem(kind,item.id,{scheduledAt:e.target.value?new Date(e.target.value).toISOString():''})}/></label>
        <p className="muted">Scheduled {isBlog?'posts':'projects'} stay hidden until this time, then appear on the website automatically.</p>
      </div>
      <div className="editor-actions">
        <button className="btn ghost small" onClick={()=>applyStatus(kind,item,'draft')}>Save draft</button>
        <button className="btn ghost small" onClick={()=>applyStatus(kind,item,'scheduled')}><CalendarClock size={16}/> Schedule</button>
        <span className="spacer"/>
        <button className="mini-btn danger" onClick={()=>onDelete(kind,item.id)}><Trash/> Delete</button>
        <button className="btn primary small" onClick={()=>applyStatus(kind,item,'published')}>{isBlog?'Publish post':'Publish project'}</button>
      </div>
      <p className="muted editor-note">Nothing auto-saves. Your {isBlog?'post':'project'} is stored only when you press Save draft, Schedule or Publish — and it stays saved after reload.</p>
    </section>;
  }

  return <section className="panel">
    <div className="panel-head"><div><h3>{label}</h3>
      <p className="muted">{items.length} total · {items.filter(x=>x.status==='published').length} published · {items.filter(x=>x.status==='draft').length} draft · {items.filter(x=>x.status==='scheduled').length} scheduled</p></div>
      <button className="add-btn" onClick={()=>onNew(kind)}><Plus/> {isBlog?'New post':'Add project'}</button></div>
    <input className="search-input" placeholder={`Search ${label.toLowerCase()}…`} value={query} onChange={e=>setQuery(e.target.value)}/>
    {!filtered.length && <div className="empty-box">No {label.toLowerCase()} found.</div>}
    <div className="content-list">{filtered.map(item=>{
      const idx=items.findIndex(x=>x.id===item.id);
      return <article className="content-row" key={item.id}>
        {item.image
          ? <img className="content-thumb" src={item.image} alt=""/>
          : <span className="content-thumb initials">{initialsOf(item.title)}</span>}
        <div className="content-row-main">
          <strong>{item.title||'Untitled'}</strong>
          <small>{item.category||'—'}{item.date?` · ${item.date}`:''}</small>
          {statusBadge(item)}
        </div>
        <div className="content-row-actions">
          <button className="icon-btn" title="Move up" aria-label="Move up" disabled={idx===0} onClick={()=>onMove(kind,item.id,-1)}><ArrowUp size={15}/></button>
          <button className="icon-btn" title="Move down" aria-label="Move down" disabled={idx===items.length-1} onClick={()=>onMove(kind,item.id,1)}><ArrowDown size={15}/></button>
          <button className="mini-btn" onClick={()=>setEditing({kind,id:item.id,schedule:false})}><Pencil size={15}/> Edit</button>
          <button className="mini-btn" onClick={()=>setEditing({kind,id:item.id,schedule:true})}><CalendarClock size={15}/> Schedule</button>
          <button className="mini-btn danger" onClick={()=>onDelete(kind,item.id)}><Trash size={15}/> Delete</button>
        </div>
      </article>;
    })}</div>
  </section>;
}

function TextGroup({ title, values, onChange, fields }) {
  return <section className="panel form-stack"><h3>{title}</h3><div className="form-grid">
    {fields.map(([key,label,type])=> type==='area'
      ? <Area key={key} label={label} rows={2} value={values[key]} onChange={v=>onChange({[key]:v})}/>
      : <Field key={key} label={label} value={values[key]} onChange={v=>onChange({[key]:v})}/>)}
  </div></section>;
}
function ListSection({ title, items, onReorder, onAdd, render }) {
  return <section className="panel"><div className="panel-head"><h3>{title}</h3><button className="add-btn" onClick={onAdd}><Plus/> Add</button></div>
    <DragList items={items} onReorder={onReorder} emptyText={`No ${title.toLowerCase()} added yet. Click Add to create the first entry.`} renderItem={render}/></section>;
}
function PasswordChange(){
  const [next,setNext]=useState(''); const [done,setDone]=useState(false);
  return <div className="form-stack">
    <p className="muted"><LockKey size={15}/> Local mode password protects this browser's admin only. For real online security, connect Firebase Authentication.</p>
    <div className="inline-row wrap"><input className="url-input" type="password" placeholder="New admin password" value={next} onChange={e=>setNext(e.target.value)}/>
    <button className="btn primary small" disabled={next.length<6} onClick={()=>{localStorage.setItem('jaber-admin-password',next);setNext('');setDone(true);}}>Change password</button></div>
    {done && <small className="success-text">Password changed. Use it next time you log in.</small>}
  </div>;
}
