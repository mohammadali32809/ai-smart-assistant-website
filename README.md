# AI Smart Assistant — Starter Website

React + Vite frontend and Cloudflare Worker backend with Gemini API. API key stays on the backend, not in the browser.

## 1. Gemini API key
Google AI Studio-তে Gemini API key তৈরি করুন: https://aistudio.google.com/app/apikey  
API usage/free limits Google-এর বর্তমান account, model ও region-এর শর্ত অনুযায়ী হতে পারে।

## 2. Deploy backend on Cloudflare Workers
1. Cloudflare account-এ Workers & Pages খুলুন, Create Worker করুন।
2. `worker/index.js` ফাইলের কোড Worker editor-এ বসিয়ে Deploy করুন।
3. Worker Settings → Variables and Secrets-এ `GEMINI_API_KEY` নামে Secret যোগ করে API key বসান।
4. `GEMINI_MODEL` variable `gemini-2.5-flash` রাখুন (প্রয়োজনে Google-এর supported model অনুযায়ী বদলান)।
5. `ALLOWED_ORIGIN` প্রথমে `*` রাখা যায়। সাইট deploy হলে নিরাপত্তার জন্য আপনার website origin দিন, যেমন `https://your-site.vercel.app`।
6. Worker URL কপি করুন।

## 3. Frontend API URL
1. Project root-এ `.env` নামে ফাইল বানান।
2. `.env.example`-এর লাইন কপি করে Worker URL বসান:
   `VITE_API_URL=https://your-worker.workers.dev`
3. Vercel-এ deploy করলে Project Settings → Environment Variables-এ একই `VITE_API_URL` যোগ করুন, তারপর redeploy করুন।

## 4. Run locally
Node.js 20+ install করে project folder-এ:
```bash
npm install
npm run dev
```
Production build:
```bash
npm run build
```

## 5. Deploy frontend on Vercel
GitHub repository-তে এই project upload করুন, Vercel-এ Import Project করুন।
Framework: Vite; Build command: `npm run build`; Output directory: `dist`.
Set `VITE_API_URL` environment variable before deploying.

## Notes
- Chat History currently keeps recent prompts in local React state only; refresh করলে history মুছে যাবে।
- Do not put Gemini API key in frontend files, GitHub, or Vercel `VITE_` variables.
- Free API quota can change and may be rate-limited. Check Google AI Studio / Gemini API docs for current model and quota.
