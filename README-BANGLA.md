# Md. Jaber Khan — Personal Portfolio Website (v3)

আধুনিক, রেসপন্সিভ পোর্টফোলিও ওয়েবসাইট — ফাইনাল অনুমোদিত ডিজাইনসহ (ivory + emerald + amber, floating pill header, aurora hero, rounded ছবির ফ্রেম)। এতে আছে Home, About Me, Blog Posts, CV / Resume, Contact Me এবং লুকানো Admin Dashboard (`/admin`)। ওয়েবসাইটে কোনো Login বাটন নেই।

**Vercel-এ লাইভ করতে:** পাশের `VERCEL-LIVE-BANGLA.md` ফাইলটা ধাপে ধাপে ফলো করুন।

## নিজের কম্পিউটারে চালানো (Windows)

1. ZIP ফাইলটা Extract করুন।
2. কম্পিউটারে Node.js ইনস্টল না থাকলে https://nodejs.org থেকে LTS version ইনস্টল করুন।
3. ফোল্ডারের ভেতরের `START-WINDOWS.bat` ফাইলে ডাবল ক্লিক করুন।
4. প্রথমবার প্রয়োজনীয় প্যাকেজ ইনস্টল হবে, তারপর ব্রাউজারে `http://localhost:5173` খুলুন।
5. Admin: `http://localhost:5173/admin` — প্রথম পাসওয়ার্ড `admin123`। ঢুকেই **Backup & Settings** ট্যাব থেকে পাসওয়ার্ড বদলে নিন।

## Admin থেকে কী কী বদলানো যায় (সবকিছু)

- **Header & Hero:** logo, মেনুর নাম, "Let's Talk" বাটন, ছবি, নাম, role, greeting, availability badge, ঘূর্ণায়মান focus word (যোগ/বাদ/সাজানো), বাটন, ঘূর্ণায়মান ring-এর লেখা, ভাসমান chip, stats, marquee band-এর শব্দ — সব।
- **Sections & Pages:** প্রতিটা section ও পেজের heading, লেখা, form-এর label, footer, SEO title — সব।
- **About & Skills:** About লেখা, objective, interests, highlight card, skill (drag করে সাজানো যায়)।
- **Projects / Blog Posts:** যোগ, এডিট, ছবি আপলোড (drag & drop), Draft/Published, drag করে order বদলানো।
- **CV / Resume:** CV PDF আপলোড, Education, Experience, Achievements।
- **Contact & Social:** email, phone, WhatsApp, LinkedIn, Facebook, GitHub।
- **Theme & Colors:** রঙের preset ও নিজের রঙ, light/dark default।
- **Messages:** contact form-এর মেসেজ পড়া, reply, delete।
- **Backup & Settings:** পুরো content-এর backup download/import, পাসওয়ার্ড বদল, reset।

## গুরুত্বপূর্ণ: দুই ধরনের Admin মোড

1. **Local mode (ডিফল্ট):** Firebase সেটআপ না করলে Admin-এর পরিবর্তন শুধু ওই ব্রাউজারেই সেভ হয়। অন্য ভিজিটর বা অন্য ডিভাইসে দেখা যাবে না। নিজে টেস্ট করার জন্য ঠিক আছে।
2. **Firebase mode (লাইভের জন্য দরকার):** Firebase কানেক্ট করলে Admin-এর প্রতিটা পরিবর্তন সব ভিজিটরের কাছে সাথে সাথে লাইভ দেখাবে, contact মেসেজও Admin-এ আসবে। সেটআপের ধাপ `VERCEL-LIVE-BANGLA.md`-এর Part B-তে আছে।

## ফোল্ডারের ভেতরে কী আছে

- `src/App.jsx` — পুরো ওয়েবসাইট (সব পেজ)
- `src/Admin.jsx` — Admin dashboard
- `src/data.js` — সব content-এর ডিফল্ট মান (Admin থেকে বদলানো যায়)
- `src/styles.css` — পুরো ডিজাইন সিস্টেম
- `src/firebase.js` — Firebase কানেকশন (env var থাকলে চালু হয়)
- `public/profile.jpg` — প্রোফাইল ছবি
- `vercel.json` — Vercel-এ সব পেজ ঠিকমতো খোলার সেটিং
- `firestore.rules` — Firebase-এর নিরাপত্তা নিয়ম
- `.env.example` — Firebase env var-এর নামগুলো

## নিজে কোড বদলাতে চাইলে

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build (dist ফোল্ডার)
npm run preview  # build টা টেস্ট করা
```
