# Celebrate 2027

A cinematic New Year 2027 greeting website. Visitors create a wish in Hindi or English, pick one of five animation styles, and get a **unique link** that opens the exact greeting they made. Sharing goes through WhatsApp, the phone's share menu, or copy-link.

Static front end (HTML, CSS, vanilla JavaScript) plus a Supabase database. Designed to run on free tiers: Cloudflare Pages and Supabase Free.

## Folder structure

```
celebrate-2027/
├── index.html            Homepage: hero, creator, popular, gallery, explore 20, how it works, share, about, contact, footer
├── wish.html             The page behind every /wish/<id> link (opening sequence, reveal, share)
├── css/
│   ├── style.css         Shared theme: royal gold, neon, glassmorphism, 3D cards, modals, reduced motion
│   └── wish.css          Opening sequence: countdown, 3D gift, Happy New Year 2027, hearts, toolbar
├── js/
│   ├── config.js         PUBLIC settings only: Supabase URL, anon key, SmartLink URL
│   ├── wishes.js         22 bilingual wishes (every category in English and Hindi), each with its own colours
│   ├── animations.js     Five animation styles on one lightweight canvas engine
│   ├── audio.js          Gentle generated background music and reveal chime (starts only on a click)
│   ├── common.js         Supabase REST calls, unique IDs, input cleaning, clipboard fallback, toast, cooldown
│   ├── index.js          Homepage controller: form, live preview, saving, Share flow
│   ├── share.js          Share flow for the wish page (SmartLink interstitial + share sheet)
│   └── wish.js           Wish page controller: loads by ID, runs the opening, reveals, controls
├── supabase/
│   └── schema.sql        Table, Row Level Security, the get_wish function, and a flood guard
├── _redirects            Cloudflare Pages: /wish/* serves wish.html
├── _headers              Cloudflare Pages: security headers and Content-Security-Policy
└── README.md
```

## What is built

| Area | Status |
|---|---|
| Homepage with hero, creator, popular, gallery, explore 20, how it works, share, about, contact, footer | Built |
| Creator: receiver, sender, optional nickname and relationship, category, Hindi/English, animation choice | Built |
| Live preview of the selected animation, with a button to replay it | Built |
| Five animation styles, each with its own look (gold sparks, fireworks, 3D gift with orbiting sparkles, neon orbs, confetti and balloons) | Built |
| Final greeting card plays the chosen animation | Built |
| Unique wish link `/wish/<id>` stored in Supabase, read back by ID | Built |
| Opening sequence: 3-2-1 countdown, tap-to-open 3D gift, Happy New Year 2027, smooth reveal, Skip intro | Built |
| Sound on/off, starts only after a tap; floating hearts; fireworks and confetti buttons | Built |
| Create New Wish (clears the form) and Explore 20 Wishes | Built |
| Share Wish: sponsored SmartLink interstitial (closable), then the share sheet | Built |
| WhatsApp share with the actual wish URL, native share, copy link with clipboard fallback | Built |
| SmartLink opens only after "Continue to Share" is tapped; sharing still works if it is closed or blocked | Built |
| Reduced-motion support; mobile-first layout; security headers (Content-Security-Policy, frame denial, no-sniff, referrer policy) | Built |
| Input cleaning; every user value rendered as text, never as HTML | Built |
| Admin dashboard (visitor analytics, ad impressions and clicks, revenue, AI usage, template and category management, announcements, security monitoring, backup and restore) | **Not built** |
| Personal photo upload | **Not built** (needs a private Supabase Storage bucket and signed URLs) |
| Per-visitor rate limiting and bot protection | **Not built** (a global flood guard is in the schema; per-visitor limits need an Edge Function or Turnstile) |
| Ad impression and click tracking | **Not built** (the SmartLink provider's own reporting is the current source) |

## 1. Set up Supabase (free tier)

1. Go to https://supabase.com, create a project, and wait for it to start.
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and press **Run**.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
4. Open `js/config.js` and paste them into `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

Security notes:
- The anon key is meant for browsers. It is only safe because Row Level Security is on. Visitors can **insert** wishes and **read one wish by ID** through `get_wish`. They cannot list the table.
- **Never** put the `service_role` key, admin passwords or other secrets in any frontend file.

## 2. Deploy to Cloudflare Pages (free)

Option A, direct upload:
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project (e.g. `celebrate-2027`) and upload the whole `celebrate-2027` folder.
3. Deploy. You get a URL like `https://celebrate-2027.pages.dev`.

Option B, from GitHub:
1. Push the folder to a GitHub repository.
2. In Cloudflare Pages, choose **Connect to Git**, pick the repository.
3. Build command: *leave empty*. Build output directory: `/` (the root). Deploy.

Then:
- Add your own domain under **Custom domains**. HTTPS is automatic.
- Check that `https://yourdomain.com/wish/<some-id>` loads the wish page. `_redirects` makes this work.
- Replace `hello@yourdomain.com` in `index.html` (the Contact section) with your real address.

## 3. Environment variables

This is a static site, so there are no server secrets in the frontend. Public values live in `js/config.js`:

| Setting | Where | Secret? |
|---|---|---|
| `SUPABASE_URL` | `js/config.js` | No (public) |
| `SUPABASE_ANON_KEY` | `js/config.js` | No (public, protected by RLS) |
| `SMARTLINK_URL` | `js/config.js` | No (public) |
| `service_role` key | Never in this project | **Yes**. Keep it out of the frontend. |

If you later add Supabase Edge Functions (for example, per-visitor rate limiting), store their secrets with `supabase secrets set NAME=value`, not in the code.

## 4. SmartLink ad

The SmartLink (`https://uplcm.com/4/12442201`) is set in `js/config.js`. It is wired to follow the brief's rules:
- It is never opened automatically. It opens only when the visitor taps **Continue to Share**, in a new tab.
- The interstitial has a clear **Sponsored** label and a visible **Close and share my wish** option.
- The sponsor button is styled differently from the real Share actions.
- Sharing never depends on the ad. If the ad is closed, skipped or blocked, the share sheet still opens.

Check that the SmartLink provider's terms allow this placement before launch.

## 5. Testing report

### What was verified in this build

| Check | Result |
|---|---|
| Syntax check of all 8 JavaScript files (Node 22) | Passed |
| Logic tests: 22 wishes, one English and one Hindi per category, all personalised, unique keys and colours | Passed |
| Logic tests: name cleaning, length limits, HTML-looking input stays as text, 2,000 unique IDs, ID alphabet, `/wish/<id>` URL, no service_role key in config, SmartLink URL exact | Passed |
| Every element ID used by the JavaScript exists in `index.html` or `wish.html` | Passed |
| Browser end-to-end run in headless Chrome at 390px (phone) width, with Supabase mocked in memory: unconfigured notice; style preview; create a wish with nickname; result card and unique `/wish/<id>` link; Share gate (Sponsored panel, Skip, SmartLink opens only on Continue, share sheet carries the wish URL); Create New Wish clears the form; wish page opening (countdown, tap gift, reveal) shows the exact saved greeting; wish-page Share; hearts; music toggle; unknown ID shows not-found; no horizontal scroll; no JavaScript errors | 35 of 35 passed |
| Visual check of screenshots at phone width: form, live preview, greeting card (all five palettes reviewed for text contrast), gift opening, reveal | Reviewed; two contrast fixes and one modal layout fix applied |

### What still needs to be run on your side

These could not be tested from here, and the brief requires them before launch:

- [ ] Create two wishes with different names. Check that both show the correct names on the card.
- [ ] Select each of the five styles in the preview. Confirm they look different.
- [ ] Create a wish, copy the link, open it in a private/incognito window. Confirm the exact greeting, names, animation and opening sequence appear.
- [ ] **Test on a real Android phone (Chrome):** WhatsApp share contains the wish URL and the link is clickable; native share sheet opens; copy-link works.
- [ ] Tap **Share Wish**: the Sponsored panel appears. Close it (the X and "Close and share my wish") and confirm sharing still works. Tap **Continue to Share** and confirm the SmartLink opens in a new tab and the share sheet still appears.
- [ ] Check the layouts on a phone and on a desktop browser.
- [ ] Open the browser console on the homepage and on a wish page. Confirm there are no errors. Expected warnings: none from this code. Google Fonts may need a network connection.
- [ ] Confirm the Supabase `wishes` table shows new rows and the anon key cannot list them (try `GET /rest/v1/wishes` with the anon key; it should return nothing).

## 6. Known limits and next steps

- **Admin dashboard** is not built. It needs its own login (Supabase Auth with a hashed admin role), and it must be kept off the public pages.
- **Photos** are not supported yet. If you add them, store them in a private Storage bucket and serve them through short-lived signed URLs.
- **Rate limiting and bot protection**: the schema has a global flood guard of 500 new wishes per hour. Per-visitor limits need an Edge Function or Cloudflare Turnstile.
- **Variety**: each category has one English and one Hindi wish (22 in total). To add more, extend `js/wishes.js` with more entries in the same shape.
- **Link lifetime**: wishes are kept until you delete them. Decide on a retention policy before launch.
- **Privacy**: a wish link is private to whoever has it. Anyone with the link can read the greeting. Do not put sensitive information in wishes.
