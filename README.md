# MyLibrary

React + Vite + Tailwind + React Router + Zustand + Axios, with Supabase as the database/backend.

## Setup (new project)
1. Make a free project at supabase.com. In Authentication > Providers > Email, turn OFF "Confirm email".
2. Open SQL Editor, paste everything from `supabase.sql`, and run it. Then run the grant lines from the chat (permissions for the website).
3. Copy `.env.example` to `.env` and fill in the Project URL and anon key (Project Settings > API).
4. `npm install` then `npm run dev`.

## Updating an existing project
Run `update.sql` once in a new SQL query (adds descriptions, covers, and the covers storage bucket).

## Forgot password
In Supabase go to Authentication > URL Configuration. Set Site URL to your Vercel link and add `https://YOUR-SITE.vercel.app/**` under Redirect URLs.

## Admin account
1. Sign up normally, then run: `update profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR_EMAIL');`
2. On the login page, tap the logo 7 times. The dark "Staff access" form appears.

## Deploy to Vercel
Push to GitHub, import the repo in Vercel, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`, then deploy.
