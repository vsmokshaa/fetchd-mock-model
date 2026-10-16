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

1. In the Cloudflare dashboard, go to **Workers & Pages › Create › Pages › Connect to Git** and pick the private repo.
2. Use these build settings:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `20`. The repo also has `.nvmrc` set to 20.
   - `wrangler.toml` in the repo already sets the project name (`fetchd-prototype`) and the output directory (`dist`). Cloudflare reads it automatically.
3. Deploy. You get `https://<project>.pages.dev`. Every push to `main` redeploys it, and pull requests get preview URLs.
4. Lock it down: open the project's **Settings › General › Access policy** and choose **Enable**. This creates a Cloudflare Access application for the preview URLs (`*.<project>.pages.dev`).
5. In **Zero Trust › Access › Applications**, edit that application:
   - Add the production hostname `<project>.pages.dev` (and any custom domain) as well, so production is protected too. Check this step in the checklist below.
   - Then edit the policy:
   - Action **Allow**
   - Include **Emails ending in** `@yourcompany.com`, or list individual emails
   - Login method: **One-time PIN**, or your Google or Microsoft SSO
6. Optional: add a custom domain such as `prototype.fetchd.in` under **Custom domains**, and make sure the Access application covers it.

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
