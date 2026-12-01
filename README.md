JARVIS — GEMINI EDITION (Cloudflare Pages)

WHAT'S INCLUDED
- Open-ended Gemini chat
- Browser microphone input (where supported)
- Spoken responses (voice availability depends on browser/device)
- English, Sinhala and auto-detect language modes
- Chat history during the current page session
- Server-side API proxy; the Gemini key is NOT placed in browser code

DEPLOYMENT
1. Upload this project to a Git repository, then create a Cloudflare Pages project connected to it.
   (Pages Functions are in /functions and must be deployed with the project; a static ZIP upload may not deploy them.)
2. In Cloudflare Pages > Settings > Variables and Secrets, add:
   GEMINI_API_KEY = your Google AI Studio API key (mark as a secret).
3. Optional:
   GEMINI_MODEL = gemini-flash-latest
   If that alias is unavailable to your project, set this to a currently enabled Flash model shown in Google AI Studio.
4. Redeploy the Pages project.

IMPORTANT
- Never paste your API key into index.html, public JavaScript, GitHub, or a chat.
- Keep the key private and let a trusted adult manage API account/billing settings.
- Free-tier availability, model access, quotas and rate limits depend on Google's current project eligibility.
- Check your Google AI Studio project and rate limits before relying on free access. Do not enable billing unless you understand and approve the possible charges.
- This is a conversational demo. It does NOT automatically find verified leads, send DMs/emails, publish social posts, build/publish client sites, collect payments, or fetch real reviews. Those need separate authorised integrations and user approval.
- Speech recognition and Sinhala voices vary by browser/device. Chrome usually has broader browser speech support.
