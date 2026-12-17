export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const slugify = (s='') => s.toLowerCase().trim().replace(/[^a-z0-9\u0980-\u09FF]+/g,'-').replace(/^-+|-+$/g,'') || uid();

export const defaultContent = {
  seededDemo: true,
  profile: {
    name: 'Md. Jaber Khan',
    shortName: 'Jaber Khan',
    role: 'Technology Enthusiast',
    greeting: 'Assalamu Alaikum, I am',
    headline: 'I build ideas into useful digital experiences.',
    intro: 'Welcome to my personal portfolio. Here I share my projects, learning, writing and professional journey — with a focus on technology, creativity and work that benefits people.',
    photo: '/profile.jpg',
    location: 'Bangladesh',
    availability: 'Open to meaningful opportunities',
    aboutTitle: 'Curious about technology. Serious about useful work.',
    aboutText: 'I am Md. Jaber Khan. I enjoy learning how technology can solve real problems, communicate ideas clearly and create better experiences for people. This website is my living portfolio — my projects, blog, CV and contact information will keep growing here over time.',
    objective: 'To keep learning, build practical digital products and contribute to work that creates real value for people and organizations.',
    interests: ['Technology', 'Web Development', 'Digital Products', 'Content Writing', 'Learning & Growth'],
    email: 'jaber2030tech@gmail.com',
    phone: '01829795816',
    whatsapp: '8801829795816',
    linkedin: 'https://www.linkedin.com/in/md-jaber-khan-87420b226',
    facebook: 'https://www.facebook.com/share/1N2sMPcAgB/',
    github: '',
    website: '',
    cvUrl: '',
    cvName: 'Md-Jaber-Khan-CV.pdf'
  },
  // Every visible word on the public site lives here (or in profile) so the
  // whole website can be edited from the Admin panel without touching code.
  site: {
    header: {
      monogram: 'JK',
      navAbout: 'About Me',
      navProjects: 'Projects',
      navBlog: 'Blog Posts',
      navCv: 'CV / Resume',
      navContact: 'Contact Me',
      letsTalk: "Let's Talk"
    },
    hero: {
      showBadge: true,
      nameLine1: 'Md. Jaber',
      nameAccent: 'Khan',
      focusPrefix: 'Focused on',
      focusWords: [
        { id:'fw1', name:'Digital Products' },
        { id:'fw2', name:'Content Writing' },
        { id:'fw3', name:'Web Experiences' },
        { id:'fw4', name:'Continuous Learning' }
      ],
      ctaPrimary: 'Explore My Work',
      ctaSecondary: 'View CV',
      ringText: 'PORTFOLIO • MD. JABER KHAN • ',
      chips: [
        { id:'chip1', name:'Based in', value:'Bangladesh' },
        { id:'chip2', name:'Focus', value:'Technology & Digital' }
      ],
      stats: [
        { id:'st1', name:'Projects showcased', value:'3', suffix:'+' },
        { id:'st2', name:'Blog posts published', value:'3', suffix:'+' },
        { id:'st3', name:'Skills & expertise', value:'6', suffix:'' },
        { id:'st4', name:'Editable from admin', value:'100', suffix:'%' }
      ],
      scrollLabel: 'Scroll to explore'
    },
    marquee: [
      { id:'mq1', name:'Technology' },
      { id:'mq2', name:'Web Development' },
      { id:'mq3', name:'Digital Products' },
      { id:'mq4', name:'Content Writing' },
      { id:'mq5', name:'Learning & Growth' },
      { id:'mq6', name:'Clear Communication' }
    ],
    sections: {
      aboutEyebrow: 'About Me',
      aboutLink: 'More about me',
      tagline: 'Good work is clear, useful and honest. I am building my journey one project, one article and one lesson at a time.',
      projectsEyebrow: 'Project Showcase',
      projectsHeading: 'Projects & initiatives',
      projectsText: 'A growing collection of work, ideas and digital experiences. Drag to explore, open any project to see the full story.',
      projectsEmpty: 'Projects will appear here soon.',
      projectsLink: 'All projects',
      skillsEyebrow: 'Skills & Expertise',
      skillsHeading: 'What I bring to the table',
      skillsText: 'Tap any skill to see the details. These levels grow with every project.',
      experienceEyebrow: 'Experience',
      experienceHeading: 'Professional journey',
      experienceText: 'Roles and responsibilities will be listed here as the journey grows.',
      experienceEmpty: 'Experience details will be added here soon.',
      blogEyebrow: 'Latest Writing',
      blogHeading: 'From the blog',
      blogText: 'Notes on technology, learning, design and professional growth.',
      blogLink: 'All blog posts',
      blogEmpty: 'Blog posts will appear here soon.',
      readMore: 'Read more',
      ctaHeading: 'Want to work together or just say hello?',
      ctaText: 'I would be glad to hear from you.',
      ctaButton: 'Contact Me'
    },
    pages: {
      aboutEyebrow: 'About Me',
      introHeading: 'Personal introduction',
      objectiveHeading: 'Career objective',
      interestsHeading: 'Interests',
      educationHeading: 'Education',
      educationEmpty: 'Education details will be added here soon.',
      achievementsEyebrow: 'Achievements',
      achievementsHeading: 'Milestones worth remembering',
      blogEyebrow: 'Blog Posts',
      blogTitle: 'Ideas, learning & useful notes.',
      blogSub: 'Writing helps me think clearly and share what I learn with others.',
      searchPlaceholder: 'Search articles…',
      articlesLabel: 'articles',
      blogNoResults: 'No articles match your search yet.',
      projectsEyebrow: 'Projects',
      projectsTitle: 'Work, ideas & digital experiences.',
      projectsSub: 'A growing collection of projects and initiatives — open any project to see the full story.',
      projectsSearchPlaceholder: 'Search projects…',
      projectsLabel: 'projects',
      projectsNoResults: 'No projects match your search yet.',
      shareLabel: 'Share',
      shareCopy: 'Copy link',
      shareCopied: 'Copied!',
      shareNative: 'Share…',
      backToBlog: 'All blog posts',
      byLabel: 'By',
      keepReadingEyebrow: 'Keep Reading',
      keepReadingHeading: 'More articles',
      articleNotFound: 'Article not found.',
      backToProjects: 'Back to projects',
      projectNotFound: 'Project not found.',
      openProject: 'Open project',
      visitProject: 'Visit project',
      cvEyebrow: 'CV / Resume',
      cvTitle: 'My professional profile.',
      cvSub: 'View the online CV below, print it, save it as PDF, or download the ready-made PDF when available.',
      downloadCv: 'Download CV (PDF)',
      printCv: 'Print / Save as PDF',
      summaryHeading: 'Professional summary',
      objectiveLabel: 'Objective:',
      experienceHeading: 'Professional experience',
      skillsHeading: 'Skills & expertise',
      achievementsHeading: 'Achievements',
      interestsHeadingCv: 'Interests',
      contactEyebrow: 'Contact Me',
      contactTitle: "Let's start a conversation.",
      contactSub: 'For opportunities, collaboration, questions or a friendly hello — send a message and I will get back to you.',
      contactInfoHeading: 'Contact information',
      contactCompactHeading: 'Have something in mind?',
      contactEyebrowSmall: 'Contact',
      contactText: 'Prefer a direct channel? Reach me through any of these.',
      formHeading: 'Send a message',
      nameLabel: 'Your name *',
      namePlaceholder: 'Your full name',
      emailLabel: 'Your email *',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'What is this about?',
      messageLabel: 'Message *',
      messagePlaceholder: 'Write your message…',
      sendButton: 'Send Message',
      sendingButton: 'Sending…',
      successText: 'Thank you. Your message has been sent successfully.',
      errorText: 'Please add your name, a valid email and a short message.',
      sendErrorText: 'Message could not be sent. Please try WhatsApp or email instead.',
      linkedinLabel: 'Connect with me',
      facebookLabel: 'Follow / message',
      notFoundEyebrow: '404',
      notFoundTitle: 'This page could not be found.',
      notFoundText: 'The link may be old, or the page has moved.',
      notFoundButton: 'Back to homepage',
      footerCtaHeading: "Let's build something meaningful together.",
      footerCtaButton: "Let's Talk",
      footerExplore: 'Explore',
      footerContact: 'Contact',
      copyright: 'All rights reserved.',
      builtWith: 'Built with care in Bangladesh.',
      seoTitle: 'Md. Jaber Khan — Portfolio',
      seoDescription: 'Md. Jaber Khan — personal portfolio, projects, blog, CV and contact information.'
    }
  },
  theme: { accent: '#0C7A5F', secondary: '#F2A93B', mode: 'light' },
  highlights: [
    { id:'h1', title:'Technology Mindset', text:'I explore modern tools and ideas, then focus on what is practical, useful and sustainable.' },
    { id:'h2', title:'Clear Communication', text:'Good work needs clear thinking. I value simple language, honest presentation and organized delivery.' },
    { id:'h3', title:'Continuous Learning', text:'Every project is a chance to learn something new and improve the next version.' }
  ],
  projects: [
    { id:'p1', title:'Personal Portfolio Website', category:'Web Development', description:'A modern personal portfolio with projects, blog, CV, contact and a hidden admin dashboard for updating everything without editing code.', details:'This website was designed as a living digital identity. It includes smooth page transitions, scroll and mouse animation, a blog system, downloadable CV area, contact inbox and drag-and-drop content management from the admin panel.', image:'', link:'', tags:['React','Admin Panel','Responsive'], status:'published', featured:true, date:'2026-12-16' },
    { id:'p2', title:'Blog & Knowledge Hub', category:'Content', description:'A clean publishing space for sharing learning, technology notes, ideas and useful experiences with readers.', details:'The blog supports categories, search, drafts, featured images and full article pages. New posts can be written and published directly from the admin dashboard.', image:'', link:'/blog', tags:['Blog','Writing','CMS'], status:'published', featured:true, date:'2026-12-16' },
    { id:'p3', title:'Digital CV Experience', category:'Professional Profile', description:'An online CV that presents education, experience, skills and achievements in a clear, printable format.', details:'The CV page can be updated from the admin panel and printed or saved as PDF. A ready-made PDF can also be uploaded and offered as a direct download.', image:'', link:'/cv', tags:['CV','Resume','Career'], status:'published', featured:false, date:'2026-12-16' }
  ],
  blogs: [
    { id:'b1', title:'Why Every Professional Needs a Personal Website', slug:'why-every-professional-needs-a-personal-website', category:'Technology', excerpt:'A personal website is more than an online CV. It is a place you control, where your work, ideas and journey can grow over time.', body:'A social media profile is useful, but it is not fully yours. Algorithms change, accounts can be restricted and important work gets buried under new posts.\n\n## A place you control\n\nA personal website gives you one stable address for your projects, writing, CV and contact information. You decide how your story is presented.\n\n## Proof of work\n\nEmployers, clients and collaborators trust visible work. A portfolio lets people see what you have built, what you are learning and how you think.\n\n## It grows with you\n\nStart small. Add one project, one article and one clear introduction. Then improve it step by step. A living portfolio becomes more valuable every year.', image:'', date:'2026-12-16', status:'published', readTime:'4 min read', tags:['Portfolio','Career','Technology'] },
    { id:'b2', title:'Learning Technology Without Getting Lost', slug:'learning-technology-without-getting-lost', category:'Learning', excerpt:'New tools appear every week. The skill is not learning everything — it is choosing the right thing, building with it and finishing.', body:'Technology changes quickly, and it is easy to feel behind. A better approach is to learn in cycles.\n\n## Pick one clear goal\n\nDo not learn a tool just because it is trending. Ask what you want to build or solve first.\n\n## Build something small\n\nA finished small project teaches more than ten unfinished tutorials. Build, break, fix and write down what you learned.\n\n## Review and repeat\n\nAfter finishing, ask what worked, what was difficult and what you would improve next time. That reflection turns practice into real skill.', image:'', date:'2026-12-15', status:'published', readTime:'3 min read', tags:['Learning','Productivity'] },
    { id:'b3', title:'Simple Design, Clear Message', slug:'simple-design-clear-message', category:'Design', excerpt:'Good design is not decoration. It helps people understand faster, trust sooner and take the next step with confidence.', body:'People do not read every word on a website. They scan, compare and decide quickly.\n\n## Clarity first\n\nA clear headline, enough empty space and one obvious next step will outperform a crowded page full of effects.\n\n## Consistency builds trust\n\nWhen colors, spacing and typography follow a system, the whole experience feels professional.\n\n## Animation with purpose\n\nMotion should guide attention and make interaction feel natural. If an animation does not help the visitor, it is only noise.', image:'', date:'2026-12-14', status:'published', readTime:'3 min read', tags:['Design','UX','Communication'] }
  ],
  skills: [
    { id:'s1', name:'Technology & Digital Tools', level:85, category:'Core' },
    { id:'s2', name:'Web & Online Platforms', level:80, category:'Core' },
    { id:'s3', name:'Content Writing', level:78, category:'Communication' },
    { id:'s4', name:'Communication', level:86, category:'Communication' },
    { id:'s5', name:'Problem Solving', level:84, category:'Core' },
    { id:'s6', name:'Continuous Learning', level:92, category:'Growth' }
  ],
  education: [
    { id:'edu1', institution:'Your Institution (demo — edit in Admin)', degree:'Your Degree / Qualification', period:'2020 — 2024', description:'Demo entry so the About and CV pages are not blank. Edit or delete this in Admin → CV / Resume.' },
    { id:'edu2', institution:'Training Institute (demo)', degree:'Professional Course / Certificate', period:'2024', description:'Replace this demo training entry with your real course, certificate or workshop.' }
  ],
  experience: [
    { id:'exp1', organization:'Your Organization (demo — edit in Admin)', role:'Your Role / Position', period:'2023 — Present', description:'Demo entry so the Experience section is not blank. Describe your responsibilities and achievements here, or delete it in Admin → CV / Resume.' },
    { id:'exp2', organization:'Previous Organization (demo)', role:'Previous Role', period:'2021 — 2023', description:'Replace this demo entry with a real previous role, internship or freelance work.' }
  ],
  achievements: [
    { id:'ach1', title:'Achievement Title (demo — edit in Admin)', date:'2025', description:'Demo achievement entry. Replace it with a real award, milestone or recognition, or delete it in Admin.' },
    { id:'ach2', title:'Portfolio Launched', date:'2026', description:'Launched this personal portfolio website with projects, blog, CV and an admin dashboard.' }
  ]
};

const arr = (v, fallback) => Array.isArray(v) ? v : fallback;
// First-run safety: a saved/Firestore document that was never seeded
// (no seededDemo flag) may contain empty arrays / blank strings that would
// blank the whole site. Until the admin saves once (which writes
// seededDemo:true), empty values fall back to the demo defaults. After
// seeding, intentional deletions/blanks by the admin are respected.
const arrSeed = (v, fallback, seeded) =>
  Array.isArray(v) && (seeded || v.length > 0) ? v : fallback;
function fillBlanks(target, defaults, seeded) {
  if (seeded) return target;
  for (const k of Object.keys(defaults)) {
    const d = defaults[k], v = target[k];
    if (typeof d === 'string' && d && (typeof v !== 'string' || !v.trim())) target[k] = d;
    else if (d && typeof d === 'object' && !Array.isArray(d) && v && typeof v === 'object') fillBlanks(v, d, seeded);
  }
  return target;
}

export function mergeContent(saved) {
  if (!saved || typeof saved !== 'object') return structuredClone(defaultContent);
  const base = structuredClone(defaultContent);
  const seeded = saved.seededDemo === true;
  const s = saved.site || {};
  const merged = {
    ...base, ...saved,
    seededDemo: true,
    profile: { ...base.profile, ...(saved.profile || {}) },
    theme: { ...base.theme, ...(saved.theme || {}) },
    site: {
      header: { ...base.site.header, ...(s.header || {}) },
      hero: {
        ...base.site.hero, ...(s.hero || {}),
        focusWords: arrSeed(s.hero?.focusWords, base.site.hero.focusWords, seeded),
        chips: arrSeed(s.hero?.chips, base.site.hero.chips, seeded),
        stats: arrSeed(s.hero?.stats, base.site.hero.stats, seeded)
      },
      marquee: arrSeed(s.marquee, base.site.marquee, seeded),
      sections: { ...base.site.sections, ...(s.sections || {}) },
      pages: { ...base.site.pages, ...(s.pages || {}) }
    },
    highlights: arrSeed(saved.highlights, base.highlights, seeded),
    projects: arrSeed(saved.projects, base.projects, seeded),
    blogs: arrSeed(saved.blogs, base.blogs, seeded),
    skills: arrSeed(saved.skills, base.skills, seeded),
    education: arrSeed(saved.education, base.education, seeded),
    experience: arrSeed(saved.experience, base.experience, seeded),
    achievements: arrSeed(saved.achievements, base.achievements, seeded)
  };
  if (!seeded) {
    fillBlanks(merged.profile, base.profile, seeded);
    fillBlanks(merged.site, base.site, seeded);
    if (!Array.isArray(merged.profile.interests) || !merged.profile.interests.length)
      merged.profile.interests = base.profile.interests;
  }
  return merged;
}
