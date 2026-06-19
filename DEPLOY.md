# Deploy to Vercel — 5-minute manual flow

LadeStack Notes is configured for Vercel out of the box. Follow these steps.

## One-time setup

### 1. Create Vercel account
- Go to https://vercel.com/signup
- Sign up with GitHub (use `girishlade111`)
- Free tier is fine for MVP

### 2. Import the project
- Go to https://vercel.com/new
- Find `Girish-Lade/ladestack-notes` in the repo list
- Click **Import**
- Vercel auto-detects Next.js framework — keep defaults
- Click **Deploy** (don't add env vars yet — first deploy proves the build)

### 3. Add environment variables
- After first deploy, go to **Project Settings → Environment Variables**
- Add these (all 3 environments: Production, Preview, Development):

| Key | Value | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` | From Supabase dashboard |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | From Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | Server-only, never expose to client |
| `NVIDIA_NIM_API_KEY` | `nvapi-...` | From https://build.nvidia.com |
| `NVIDIA_NIM_BASE_URL` | `https://integrate.api.nvidia.com/v1` | (optional, has default) |
| `CRAWL4AI_WORKER_URL` | `http://YOUR_DROPLET_IP:8000` | (Phase 1B) |

- Click **Save** → Vercel auto-redeploys

### 4. Map custom domain `notes.ladestack.in`
- Go to **Project Settings → Domains**
- Type `notes.ladestack.in`
- Vercel shows the required DNS records:

  | Type | Name | Value |
  |---|---|---|
  | CNAME | `notes` | `cname.vercel-dns.com` |

- Add that CNAME at your DNS provider (where `ladestack.in` is registered)
- Wait 5-30 min for DNS propagation
- Vercel auto-provisions SSL certificate

### 5. Verify
- Visit https://notes.ladestack.in → should see the LadeStack Notes landing page
- Visit https://notes.ladestack.in/api/health → should see JSON status

## Continuous deployment

Once the GitHub repo is connected to Vercel, **every push to `master` auto-deploys**.
- Production URL: https://notes.ladestack.in
- Preview URLs: `https://ladestack-notes-git-<branch>-<team>.vercel.app` (per PR)

## CLI deploy (alternative)

If you prefer CLI:

```bash
# Install (one time)
npm install -g vercel

# Login (opens browser)
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

## GitHub Action (optional)

For Slack/Discord notifications on deploy failure, see `.github/workflows/deploy.yml`.

## Vercel project settings (recommended)

| Setting | Value | Why |
|---|---|---|
| Framework Preset | Next.js | Auto-detected |
| Build Command | `next build` | Default |
| Output Directory | (leave empty) | Default for Next.js |
| Install Command | `npm ci` | Faster than `npm install` in CI |
| Node Version | 20.x | Match local dev |
| Region | Mumbai (`bom1`) | Closest to India users |
| Edge Functions | Disabled | We use Node.js runtime |

## Troubleshooting

**Build fails: "Cannot find module"**
- Check `package.json` has the dependency
- Run `npm install` locally, then `npm run build`
- Commit `package-lock.json` updates

**Health check shows `ready: false`**
- Missing env vars
- Re-check Project Settings → Environment Variables

**Custom domain not resolving**
- DNS propagation takes 5-30 minutes
- Use `dig notes.ladestack.in CNAME` to check

**Vercel function timeout**
- We set `maxDuration = 60` on `/api/*` routes
- For longer jobs (PDF parsing), move to BullMQ worker on DigitalOcean (Phase 1B)