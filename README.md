# Environment Check (test-web-repository)

This repository is **not** the product website.

It exists so a buyer can prepare their machine **before** receiving the real website source. It installs the **same Next.js dependency stack** and provides a local dashboard to verify:

1. `npm install` succeeds  
2. `npm run dev` serves on localhost  
3. Required API keys / env vars are present and talk to their providers  

If this project installs, `npm run dev` works, and the dashboard probes are green, your environment is ready for the real repository after purchase.

---

## What this contains

- Same `package.json` dependencies / versions as the production website stack (Next.js 14, React 18, Firebase, Stripe, Tailwind, etc.)
- A single **Environment Check** UI at `http://localhost:3000`
- Server routes that probe Firebase, Firebase Admin, Google client id, DeepSeek, Deepgram, Brevo, Stripe, and RevenueCat
- `.env.example` listing every env var name the website stack expects

## What this does **not** contain

- No product pages, designs, content, or business logic
- No real branding assets
- No secrets, real `.env`, Firebase service accounts, or API keys
- No git history from the product repository

---

## Prerequisites

1. **Node.js 20+** (LTS) — https://nodejs.org  
2. **npm** (bundled with Node)  
3. Your own API keys / Firebase project credentials (you create these accounts; do not reuse seller secrets)

---

## Setup

```bash
git clone https://github.com/andycano05/test-web-repository.git
cd test-web-repository
npm install
cp .env.example .env.local
# edit .env.local with your keys
npm run check:env
npm run dev
```

Open **http://localhost:3000**

Then click **Test all API keys** (or test each provider individually).

Restart `npm run dev` after any `.env.local` change.

---

## How to know you are ready

### 1) Host tools

```bash
npm run check:env
```

Critical items should pass.

### 2) Dev server

```bash
npm run dev
```

The Environment Check page must load in the browser without install/compile errors.

### 3) API key dashboard

- **Green / pass** on critical probes → keys work  
- **Yellow / warn** → key works but a related optional value is missing (e.g. Stripe webhook secret)  
- **Red / fail** → fix that key before expecting the real website to work  

Firebase Admin needs either:

- `FIREBASE_SERVICE_ACCOUNT_PATH` pointing to a JSON file on disk, or  
- `FIREBASE_SERVICE_ACCOUNT_JSON`, or  
- `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY` (+ project id)

---

## Scripts

| Command | Purpose |
|---|---|
| `npm install` | Install the full dependency tree |
| `npm run check:env` | Verify Node / npm / install / env file |
| `npm run dev` | Start Next.js and open the dashboard |
| `npm run build` | Production build smoke test (optional) |

---

## Note for the buyer

When you receive the **paid** website repository, use the same machine setup and the same `.env.local` variable names. You will still receive product-specific instructions at transfer time — but you will not lose days installing Node, fighting dependency installs, or discovering broken API keys after payment.
