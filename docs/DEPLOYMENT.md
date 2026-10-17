# Publishing the prototype for the team

The site is static: one `dist/index.html`, plus `_headers`, `robots.txt` and `.nojekyll`. It needs no server code, database or secrets. Any static host works. What matters is **who can open the URL**.

> **Status:** not deployed yet. It is not live until someone has opened the URL from outside the network and run the verification checklist at the end of this page.

## 1. Put the source on GitHub (private)

The repository is `https://github.com/vsmokshaa/fetchd-mock-model`, and it is already set as `origin` in the local repo.

**Check its visibility before the first push.** A public repository publishes the whole prototype source to anyone on the internet, even if the hosted site is behind a login. That includes every screen, spec, decision, sample business number and open question. To make it private, go to **Settings › General › Danger Zone › Change repository visibility › Make private**. Cloudflare Pages, Netlify and Vercel all build from private repositories.

Then push:

```bash
git push -u origin main
```

- `dist/` is not committed. The host builds it with `npm run build`.
- CI (`.github/workflows/ci.yml`) builds and runs `npm run check` on every push and pull request. It uploads the built site as an artifact. On a public repository, anyone signed in to GitHub can download that artifact.
- Team members who will edit the source: add them under **Settings › Collaborators**. People who only view the site don't need GitHub access.

## 2. Pick a host

| Option | Who can open it | Cost | Recommended? |
|---|---|---|---|
| **Cloudflare Pages + Cloudflare Access** | Only people you allow, such as `@yourcompany.com` emails or a list of addresses, after a one-time email code or SSO | Free for up to 50 users | **Yes** |
| Netlify with password or team login | A shared password, or Netlify team members | Needs a paid plan for protection | OK |
| Vercel with Deployment Protection | Vercel team members, or a password on paid plans | Free for team-only access | OK |
| GitHub Pages | **Anyone with the URL.** Pages sites are public even from a private repo, unless the org is on GitHub Enterprise Cloud with private Pages | Free | Only if the prototype may be public |

`noindex` and `robots.txt` stop search engines from listing the site. They are not access control.

## 3. Cloudflare Pages + Access (recommended)

Connecting a repo deploys it straight away, before any login exists. So the **first** deploy publishes only a one-line placeholder page. The real build is switched on after Access is protecting the URL.

**A2. Or deploy from your own computer (Direct Upload)**

Use this instead of A if you'd rather deploy with Cloudflare's `wrangler` tool from your computer than let Cloudflare build from GitHub. A Direct Upload project can't be connected to Git later. Each deploy is a command you run.

```bash
npm run cf:login
npm run cf:create
npm run deploy:placeholder
```

- `cf:login` opens your browser to authorise wrangler on your Cloudflare account.
- `cf:create` creates the Pages project `fetchd-prototype` and prints its `*.pages.dev` URL.
- `deploy:placeholder` uploads only `deploy/placeholder/`: one sentence, with no prototype content.

Then do steps B and C.1 below. Once signed-out visitors are blocked, deploy the real build:

```bash
npm run deploy -- https://fetchd-prototype.pages.dev
```

`scripts/deploy.mjs` first requests the URL signed out. **It refuses to deploy unless Cloudflare redirects to the `<team>.cloudflareaccess.com` login.** It then runs the build and the checks, and uploads `dist/`. Use the exact URL that `cf:create` printed.

**A. Create the Pages project with a placeholder build**

1. In the Cloudflare dashboard, go to **Workers & Pages › Create**. Use the **Pages** tab, or the "Looking to deploy Pages? Get started" link at the bottom, then choose **Import an existing Git repository**.

   > **Not the Workers form.** If the setup page has a **Deploy command** field (`npx wrangler deploy`), it is creating a *Worker*, not a Pages site. That fails with "Missing entry-point to Worker script or to assets directory", because `wrangler.toml` is Pages config. Don't fix it by adding `[assets]` to `wrangler.toml`. That would publish the site on `*.workers.dev`, outside the Access setup below. Delete that Worker under **Workers & Pages › (worker) › Settings › Delete** and start again from the Pages tab. Pages projects have no deploy command, and their URLs end in `.pages.dev`.
2. Connect GitHub and give the Cloudflare app access to **only** `vsmokshaa/fetchd-mock-model`. Then pick that repo.
3. Use these settings:
   - Project name: `fetchd-prototype`. It must match `name` in `wrangler.toml`.
   - Production branch: `main`
   - Framework preset: **None**
   - Build command (placeholder): `mkdir -p dist && echo "Fetchd prototype: access not configured yet" > dist/index.html`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`. The repo also has `.nvmrc` set to 22.
4. Save and deploy. Note the URL: `https://fetchd-prototype.pages.dev`, or with a suffix if that name is taken.

**B. Lock it with Cloudflare Access**

1. Open **Zero Trust** from the dashboard sidebar.
   - The first time, pick a team name; it becomes `<team>.cloudflareaccess.com`.
   - Choose the **Free** plan. Cloudflare may ask for a payment method even for the $0 plan.
2. Go to **Access › Applications › Add an application › Self-hosted**. Fill in:
   - Name: `Fetchd prototype`
   - Session duration: `24 hours`
   - Public hostnames (add both):
     - `fetchd-prototype.pages.dev`, the production site
     - `*.fetchd-prototype.pages.dev`, for preview and branch deployments
   - Policy: name it `Fetchd team` and set Action to **Allow**. Under Include, use **Emails** with each teammate's address, or **Emails ending in** `@yourcompany.com`.
   - Login methods: **One-time PIN** (it emails a code), plus Google or Microsoft if you connect one.
3. Save, then open the Pages project's **Settings › General › Access policy** and check it shows as enabled.

**C. Verify that signed-out visitors are blocked, then switch to the real build**

1. Signed out (in a private window, or with `curl -sI https://fetchd-prototype.pages.dev/`), the site redirects to `<team>.cloudflareaccess.com`. Check a preview URL too, such as `https://<hash>.fetchd-prototype.pages.dev`. **Don't continue until both are blocked.**
2. Go to **Settings › Build** and change the build command to `npm run build`. The output directory stays `dist`.
3. Go to **Deployments › Retry deployment** (or push a commit). The real prototype replaces the placeholder behind the same login.

**Optional:** add a custom domain such as `prototype.fetchd.in` under **Custom domains**, then add that hostname to the Access application **before** sharing it.

The `public/_headers` file is applied automatically and sets:
- a strict Content Security Policy: no outgoing connections, only Google Fonts allowed
- `X-Frame-Options: DENY`
- `noindex`
- `Referrer-Policy: no-referrer`

`npm run serve` sends the same headers locally, so a policy problem shows up before you deploy.

## 4. Netlify or Vercel (alternatives)

- **Netlify:**
  - Import the repo with build command `npm run build` and publish directory `dist`.
  - `_headers` is supported as is.
  - Turn on **Site configuration › Access control › Password protection**.
- **Vercel:**
  - Import the repo with Framework **Other**, build command `npm run build` and output `dist`.
  - Vercel ignores `_headers`. Copy the headers into a `vercel.json` `headers` block if you need them.
  - Turn on **Settings › Deployment Protection**.

## 5. Verification checklist (do this before sharing the link)

Open the live URL in a **private or incognito window**, then check each item:

- [ ] You are asked to sign in (Access, password or team login). Without signing in, nothing loads.
- [ ] After signing in, `…/#/welcome` shows the phone with the Welcome screen.
- [ ] A deep link opens directly, such as `…/#/p-review`, `…/#/a-disputes` or `…/#/ref-screens`.
- [ ] The spec panel shows the *Navigation*, *States* and *Implementation status* sections.
- [ ] Tap through Welcome › Continue with phone › enter any 10-digit number and tick consent › Send OTP › `123456` to reach Profile.
- [ ] Browser Back returns to the previous screen.
- [ ] *Copy link* copies the full URL with the `#/id`.
- [ ] Icons show as icons, not dots. If they show as dots, the font CSP or network is blocked.
- [ ] In DevTools › Console there are no Content Security Policy errors.
- [ ] `curl -sI https://<url>/` (signed out) does **not** return the page. With Access, it redirects to the Cloudflare login.

Record the live URL, the date and who checked it in the README.

## Security notes

- The prototype holds only sample data. It sends nothing, and it stores nothing outside the open tab.
- Keep `docs/` free of real customer data, credentials and API keys. `.gitignore` excludes `.env*`.
- The GigLoop PDFs in `D:\Fetchd\pdf` are deliberately **not** in this repo. Add them only if everyone with repo access may read them.
- To revoke someone's access, remove them from the Access policy. Their session ends when it expires (24 hours by default, which you can change).
