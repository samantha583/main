# Contract Manager

A simple, self-hosted contract management app you can run on your own computer for free — no cloud accounts, no monthly fees. It gives you:

- **Contract repository** — upload and store all your contract documents (PDF, Word, or text) in one place.
- **Date management & alerts** — a dashboard that flags contracts that are overdue, due within 7/30/90 days, so you never miss a renewal or notice deadline.
- **AI-powered organization** — upload a document and the app automatically pre-fills the title, counterparty, key dates, auto-renewal terms, notice period, and value for you to review before saving.
- **Search** — find any word or clause across every contract you've uploaded, including the full text of the documents themselves.

Everything is stored locally on your computer: contract data in a small database file, uploaded documents in a local folder.

## Requirements

You need [Node.js](https://nodejs.org/) installed (version 20 or newer). That's the only thing you need to install — everything else is handled by the app itself.

## Running it for the first time

Open a terminal in this folder and run:

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser. That's it — a local database file (`dev.db`) is created automatically the first time you run it.

Leave the terminal window open while you use the app. To stop it, press `Ctrl+C` in the terminal. To use it again later, just run `npm run dev` again from this folder.

## Using the app

- **Dashboard** — shows contracts that need attention, grouped by urgency (overdue, due within 7/30/90 days).
- **+ New Contract** — upload a contract file and the app will try to auto-fill the form for you (title, counterparty, dates, renewal terms, value). Review the pre-filled fields, adjust anything that's wrong, and save. You can also skip the upload and fill everything in by hand.
- **Contracts** — browse and filter every contract you've stored, by status or category.
- **Search** — search for any word, name, or clause across all your contracts, including the text inside uploaded documents.

## About the AI extraction

By default, the app uses a free, offline heuristic parser to guess key contract terms (dates, renewal clauses, notice periods, dollar amounts) from the text of whatever you upload — no API key or cost required.

If you want more accurate extraction, you can optionally add a Claude API key (from [console.anthropic.com](https://console.anthropic.com/)) which does cost a small amount per use. To enable it, open the `.env` file in this folder and set:

```
ANTHROPIC_API_KEY=your-key-here
```

Restart `npm run dev` after adding it. Without a key, everything still works — it just relies on the built-in parser instead.

## Where your data lives

- `dev.db` — the database file with all your contract records. Back this up if you want to keep your data safe.
- `data/uploads/` — the folder where uploaded contract documents are stored.

Both are excluded from git by default (see `.gitignore`) so they stay private to your machine.

## Tech stack

Built with Next.js, TypeScript, Prisma, and SQLite — chosen so the whole app runs as a single local process with no external services or ongoing costs.
