# Vercel-এ ওয়েবসাইট লাইভ করার গাইড (ধাপে ধাপে)

এই গাইডে দুইটা অংশ আছে:

- **Part A** — GitHub + Vercel দিয়ে ওয়েবসাইট লাইভ করা (আগে এটা করুন, ১০–১৫ মিনিট)
- **Part B** — Firebase কানেক্ট করা, যাতে Admin-এর পরিবর্তন সব ভিজিটরের কাছে লাইভ দেখায় (এরপর করুন)

> Part A শেষ হলেই ওয়েবসাইট সবার জন্য লাইভ হয়ে যাবে। তবে Firebase (Part B) না করা পর্যন্ত Admin-এর পরিবর্তন শুধু নিজের ব্রাউজারেই থাকবে — তাই দুটোই করা উচিত।

---

## Part A: GitHub + Vercel দিয়ে লাইভ করা

### ধাপ ১: GitHub অ্যাকাউন্ট ও repository তৈরি

1. https://github.com -এ যান। অ্যাকাউন্ট না থাকলে **Sign up** করে অ্যাকাউন্ট খুলুন (email দিয়ে ফ্রি)।
2. লগইন করার পর উপরে ডানদিকে **+** বাটনে ক্লিক করে **New repository** সিলেক্ট করুন।
3. **Repository name**-এ লিখুন: `jaber-khan-portfolio`
4. **Public** সিলেক্ট রাখুন (Private হলেও চলবে)।
5. আর কিছুতে টিক না দিয়ে **Create repository** বাটনে ক্লিক করুন।

### ধাপ ২: প্রজেক্টের ফাইল GitHub-এ আপলোড

1. ZIP ফাইলটা কম্পিউটারে **Extract** করুন।
2. নতুন repository পেজে **uploading an existing file** লিংকে ক্লিক করুন।
3. Extract করা ফোল্ডারের **ভেতরের সব ফাইল ও ফোল্ডার** সিলেক্ট করে drag করে আপলোড বাক্সে ছেড়ে দিন।
   - ⚠️ `node_modules` আর `dist` ফোল্ডার থাকলে সেগুলো আপলোড করবেন না (দরকার নেই, Vercel নিজে বানিয়ে নেবে)।
   - ⚠️ ফোল্ডারটা নিজে না, ফোল্ডারের **ভেতরের ফাইলগুলো** আপলোড করতে হবে — যেন repository-র প্রথম পেজেই `package.json` ফাইলটা দেখা যায়।
4. নিচে **Commit changes** বাটনে ক্লিক করুন। আপলোড শেষ হওয়া পর্যন্ত অপেক্ষা করুন।

### ধাপ ৩: Vercel-এ import ও deploy

1. https://vercel.com -এ যান, **Sign Up** করে **Continue with GitHub** দিয়ে লগইন করুন।
2. Dashboard-এ **Add New…** → **Project** বাটনে ক্লিক করুন।
3. তালিকা থেকে `jaber-khan-portfolio` repository-র পাশে **Import** বাটনে ক্লিক করুন।
4. সেটিংস যা আছে তাই রাখুন (Framework: Vite নিজে থেকেই ধরা পড়বে)। কিছু বদলানোর দরকার নেই।
5. **Deploy** বাটনে ক্লিক করুন। ১–২ মিনিট অপেক্ষা করুন।
6. "Congratulations" দেখালে ওয়েবসাইট লাইভ! লিংকটা হবে এমন: `https://jaber-khan-portfolio.vercel.app`
7. লিংকে ঢুকে সব পেজ (About, Blog, CV, Contact) চেক করুন। Admin দেখতে লিংকের শেষে `/admin` যোগ করুন।

> পরে কোডে কিছু বদলালে GitHub-এ ফাইল আপলোড করলেই Vercel নিজে থেকে নতুন version deploy করে দেবে।

---

## Part B: Firebase কানেক্ট করা (Admin লাইভ আপডেটের জন্য)

এটা করলে Admin থেকে যা বদলাবেন, সব ভিজিটর সাথে সাথে সেটাই দেখবে। Contact form-এর মেসেজও Admin-এর Messages ট্যাবে আসবে। সম্পূর্ণ ফ্রি (Spark plan)।

### ধাপ ১: Firebase project তৈরি

1. https://console.firebase.google.com -এ যান, Google অ্যাকাউন্ট দিয়ে লগইন করুন।
2. **Create a project** (বা **Add project**) বাটনে ক্লিক করুন।
3. Project name লিখুন: `jaber-khan-portfolio` → **Continue**।
4. Google Analytics চাইলে বন্ধ করে দিন (দরকার নেই) → **Create project**।
5. তৈরি হলে **Continue** চাপুন।

### ধাপ ২: Web app যোগ করে config নেওয়া

1. Project-এর হোমপেজে **`</>`** (Web) আইকনে ক্লিক করুন।
2. App nickname লিখুন: `portfolio` → **Register app**।
3. স্ক্রিনে `firebaseConfig` নামে কিছু মান দেখাবে — এই ৬টা মান কপি করে কোথাও রেখে দিন:
   `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`
4. **Continue to console** চাপুন।

### ধাপ ৩: Admin লগইন চালু করা (Authentication)

1. বাম মেনু থেকে **Build → Authentication** → **Get started**।
2. **Email/Password** সিলেক্ট করে **Enable** টগল অন করুন → **Save**।
3. উপরে **Users** ট্যাবে যান → **Add user**।
4. Admin-এর email (যেমন `jaber2030tech@gmail.com`) আর একটা শক্ত পাসওয়ার্ড দিন → **Add user**।
   - এই email + পাসওয়ার্ড দিয়েই ওয়েবসাইটের `/admin`-এ লগইন হবে।

### ধাপ ৪: Database তৈরি (Firestore)

1. বাম মেনু থেকে **Build → Firestore Database** → **Create database**।
2. Location হিসেবে কাছের যেকোনো একটা (যেমন `asia-south1`) সিলেক্ট করুন → **Next**।
3. **Start in production mode** সিলেক্ট করে **Create** চাপুন।
4. তৈরি হলে উপরে **Rules** ট্যাবে যান।
5. ওখানে যা লেখা আছে সব মুছে, এই প্রজেক্টের `firestore.rules` ফাইলের পুরো লেখাটা কপি করে বসিয়ে দিন।
6. **Publish** বাটনে ক্লিক করুন।

### ধাপ ৫: Vercel-এ Firebase-এর মানগুলো বসানো

1. https://vercel.com -এ আপনার project খুলুন।
2. উপরে **Settings** ট্যাব → বাম মেনুতে **Environment Variables**।
3. ধাপ ২-তে কপি করা মানগুলো একটা একটা করে যোগ করুন (Name হুবহু এভাবে লিখতে হবে):

   | Name | Value |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | apiKey-এর মান |
   | `VITE_FIREBASE_AUTH_DOMAIN` | authDomain-এর মান |
   | `VITE_FIREBASE_PROJECT_ID` | projectId-এর মান |
   | `VITE_FIREBASE_STORAGE_BUCKET` | storageBucket-এর মান |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | messagingSenderId-এর মান |
   | `VITE_FIREBASE_APP_ID` | appId-এর মান |

   প্রতিবার **Save** চাপুন।
4. তারপর উপরে **Deployments** ট্যাবে যান → সবচেয়ে উপরের deployment-এর পাশে **⋯** মেনু → **Redeploy** → আবার **Redeploy** চাপুন।
5. Deploy শেষ হলে ওয়েবসাইটে ঢুকে `/admin`-এ যান। এবার email + পাসওয়ার্ড (ধাপ ৩-এরটা) দিয়ে লগইন করুন।
6. কিছু একটা বদলে Save হতে দিন, তারপর অন্য ব্রাউজার/ফোনে ওয়েবসাইট খুলে দেখুন — পরিবর্তনটা দেখা গেলেই Firebase ঠিকমতো কানেক্ট হয়েছে। 🎉

> প্রথমবার Admin-এ ঢুকে কিছু সেভ করলেই পুরো content Firebase-এ উঠে যাবে। এরপর থেকে সব পরিবর্তন লাইভ।

---

## (ঐচ্ছিক) নিজের ডোমেইন যোগ করা

1. Vercel project-এ **Settings → Domains**-এ যান।
2. কেনা ডোমেইনটা (যেমন `jaberkhan.com`) লিখে **Add** চাপুন।
3. Vercel যে DNS রেকর্ডগুলো দেখাবে, সেগুলো ডোমেইন যেখান থেকে কিনেছেন (যেমন Namecheap/Cloudflare) সেখানকার DNS সেটিংসে বসিয়ে দিন।
4. কিছুক্ষণ পর ডোমেইনটা লাইভ হয়ে যাবে, HTTPS-ও Vercel নিজে থেকে চালু করে দেবে।

---

## সমস্যা হলে

- **Vercel build fail:** GitHub repository-র প্রথম পেজে `package.json` আছে কিনা দেখুন। ফোল্ডারের ভেতরে আরেকটা ফোল্ডার হয়ে গেলে build fail হবে।
- **পেজ refresh করলে 404:** `vercel.json` ফাইলটা repository-তে আছে কিনা দেখুন (এই ZIP-এ দেওয়া আছে)।
- **Admin-এ email চাইছে না, শুধু পাসওয়ার্ড:** Firebase env var বসানো হয়নি বা Redeploy করা হয়নি। Part B-এর ধাপ ৫ আবার করুন।
- **Admin লগইন হচ্ছে না:** Firebase Authentication-এ user তৈরি হয়েছে কিনা আর Email/Password Enable আছে কিনা দেখুন (Part B ধাপ ৩)।
- **পরিবর্তন অন্য ডিভাইসে দেখাচ্ছে না:** Firestore Rules Publish হয়েছে কিনা দেখুন (Part B ধাপ ৪), তারপর Admin-এ লগইন করে একবার কিছু সেভ করুন।
