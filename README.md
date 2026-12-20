# SAT Tutor Bot Dashboard

The web admin panel for the [SAT Tutor Bot](https://github.com/Shamshodbek08/SAT-tutor-bot). Admins manage students and teachers from a browser, while the bot keeps running in Telegram. Both use the same Supabase database, so a change in one shows up in the other right away.

## What it does

- **Sign-in and admin accounts:** only approved admins can open the dashboard.
- **Students:** a searchable, filterable table of all students and their groups. Admins can manage each student from here.
- **Teachers:** see and manage the teaching team.
- **Add by Telegram ID:** add a person directly by their Telegram ID.
- **Telegram messages:** the dashboard can message people through the bot, for example to tell them they've been added.

## How it's built

| Part | Tool |
|---|---|
| Website | Next.js, React, TypeScript |
| Design | Tailwind CSS, shadcn/ui |
| Data and sign-in | Supabase |
| Messages | Telegram Bot API |

## Run it locally

```bash
npm install
npm run dev
```

Add your Supabase URL and keys and the Telegram bot token to `.env.local` first. Then open http://localhost:3000.
