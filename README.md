# Contract Manager

A simple contract management app you can put on the web for free, with no monthly cost and — once it's deployed — no terminal or coding required to use it. It gives you:

- **Contract repository** — upload and store all your contract documents (PDF, Word, or text) in one place.
- **Date management & alerts** — a dashboard that flags contracts that are overdue, due within 7/30/90 days, so you never miss a renewal or notice deadline.
- **AI-powered organization** — upload a document and the app automatically pre-fills the title, counterparty, key dates, auto-renewal terms, notice period, and value for you to review before saving.
- **Search** — find any word or clause across every contract you've uploaded, including the full text of the documents themselves.
- **Password protection** — since the app lives at a public web address, it's locked behind a single password you choose.

## Setting it up (one time, no terminal — just clicking through a couple of free sign-ups)

This app needs three things to run: a place to host it, a database, and a place to store uploaded files. [Vercel](https://vercel.com) provides free versions of all three under one account, and can build and deploy this app automatically every time it changes.

1. **Create a free Vercel account** at [vercel.com/signup](https://vercel.com/signup) — sign up with your GitHub account (easiest) or email.
2. **Import this repository**: from your Vercel dashboard, click **Add New → Project**, choose **Import Git Repository**, and select this repo (`samantha583/main`) and this branch.
3. Before clicking Deploy, open the **Environment Variables** section on that same setup screen and add:
   - `APP_PASSWORD` — set this to any password you want to use to log in. Pick something only you know.
4. Click **Deploy**. Vercel will fail the very first deploy — that's expected, because the database and file storage don't exist yet. That's fine, continue to the next step.
5. Go to your new project's **Storage** tab:
   - Click **Create Database**, choose **Postgres** (powered by Neon), accept the defaults, and connect it to this project. This automatically creates the `DATABASE_URL` your app needs.
   - Click **Create Database** again, choose **Blob**, and connect it to this project. This automatically creates the `BLOB_READ_WRITE_TOKEN` your app needs to store uploaded files.
6. Go to the **Deployments** tab and re-deploy the latest deployment (or just push any change — Vercel redeploys automatically from then on). This time the build will succeed.
7. Open the URL Vercel gives you (something like `https://your-project.vercel.app`). You'll be asked for the password you set in step 3 — enter it, and you're in.

Bookmark that URL — that's your permanent link to the app from now on. There's nothing further to install or run; the app stays live on Vercel's free tier.

## Using the app

- **Dashboard** — shows contracts that need attention, grouped by urgency (overdue, due within 7/30/90 days).
- **+ New Contract** — upload a contract file and the app will try to auto-fill the form for you (title, counterparty, dates, renewal terms, value). Review the pre-filled fields, adjust anything that's wrong, and save. You can also skip the upload and fill everything in by hand.
- **Contracts** — browse and filter every contract you've stored, by status or category.
- **Search** — search for any word, name, or clause across all your contracts, including the text inside uploaded documents.
- **Log out** — click "Log out" in the top bar any time; you'll need the password again to get back in.

## About the AI extraction

By default, the app uses a free, offline heuristic parser to guess key contract terms (dates, renewal clauses, notice periods, dollar amounts) from the text of whatever you upload — no API key or cost required.

If you want more accurate extraction, you can optionally add a Claude API key (from [console.anthropic.com](https://console.anthropic.com/)), which does cost a small amount per use. In your Vercel project's **Settings → Environment Variables**, add:

```
ANTHROPIC_API_KEY=your-key-here
```

Redeploy after adding it. Without a key, everything still works — it just relies on the built-in parser instead.

## Where your data lives

- Contract records live in the Postgres database connected under your Vercel project's Storage tab.
- Uploaded documents live in the Blob store connected under the same tab.

Both are private to your Vercel account — nobody else can reach them, and the app itself is locked behind your `APP_PASSWORD`.

## Running it on your own computer instead (optional, requires a terminal)

If you'd rather run this locally instead of hosting it on the web, you'll need [Node.js](https://nodejs.org/) and a local Postgres database. Set `DATABASE_URL` in a `.env` file to point at it, then:

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Leave `APP_PASSWORD` unset in `.env` for local use — the password gate only activates when it's set, so there's no login screen to deal with on your own machine. File uploads will be stored in a local `data/uploads/` folder instead of Vercel Blob whenever `BLOB_READ_WRITE_TOKEN` isn't set.

## Tech stack

Built with Next.js, TypeScript, Prisma, and Postgres, with file storage on Vercel Blob — chosen so the whole app can be hosted for free with no server for you to maintain.
