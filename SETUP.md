# Setup guide (Phase 1)

You need three free accounts: GitHub, Supabase, Vercel. Nothing here has been tested against your Supabase yet. Step 7 is how you test it.

## 1. Put the code on your computer
1. Install Node.js (the "LTS" version) from nodejs.org.
2. Unzip this project. Open a terminal in the folder.
3. Run: `npm install`

## 2. Create the database (Supabase)
1. Go to supabase.com, sign in, click **New project**. Pick a name, a strong database password (save it), and the region closest to Toronto.
2. When it finishes, open **SQL Editor** > **New query**.
3. Open `supabase/migrations/0001_schema.sql`, copy everything, paste it in, click **Run**. You should see "Success".

## 3. Copy your keys
1. In Supabase: **Project Settings** > **API**.
2. Copy `cp .env.example .env.local` (Windows: copy the file and rename it `.env.local`).
3. Paste **Project URL** into `NEXT_PUBLIC_SUPABASE_URL` and the **anon public** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Never paste the `service_role` key anywhere in this project.

## 4. Configure sign-in
1. Supabase: **Authentication** > **URL Configuration**.
2. Set **Site URL** to `http://localhost:3000` for now.
3. Under **Redirect URLs** add `http://localhost:3000/**`. After deploying, add your Vercel address too, e.g. `https://your-app.vercel.app/**`.
4. Optional while testing: **Authentication** > **Providers** > **Email** > turn off "Confirm email" so sign-up logs you straight in. Turn it back on later.

## 5. Run it
`npm run dev`, then open http://localhost:3000.

## 6. Deploy
1. Create a GitHub repo and push this folder to it.
2. On vercel.com: **Add New** > **Project** > import the repo.
3. Under **Environment Variables** add the same three variables from `.env.local` (set `NEXT_PUBLIC_SITE_URL` to your Vercel address).
4. Click **Deploy**. Then add the Vercel address to Supabase Redirect URLs (step 4.3).

## 7. Test checklist (tell me the results)
- [ ] Sign up works and the dashboard shows "Welcome back, <your name>".
- [ ] In Supabase **Table Editor** > `profiles`, your row exists.
- [ ] Refresh the page: you stay signed in.
- [ ] Sign out, then visit /dashboard: you are sent to the login page.
- [ ] Forgot password email arrives and the link lets you set a new one.
- [ ] Sign in on your iPhone with the same account: dashboard loads.
- [ ] Table Editor > `quiz_answer_keys` is empty/inaccessible from the app (answers stay private).

---
# Phase 2 update
1. Supabase > SQL Editor > new query. Paste the full text of `supabase/migrations/0002_phase2.sql` and click Run. Run it once only.
2. On GitHub: Add file > Upload files. Drag in everything from this folder again (files and the app, components, lib, supabase folders). Commit changes. Vercel redeploys on its own in about a minute.
3. Open your site. Dashboard now has Continue learning, a daily goal bar and a module list. Open Curriculum > Module 1 > a lesson.
4. Test: scroll down a lesson, type a note, tap Bookmark, tap Mark lesson complete. Refresh, then open the same lesson on your phone. Everything should still be there.

---
# Phase 3 update
1. Supabase > SQL Editor > new EMPTY query. Paste supabase/migrations/0004_glossary.sql and Run once.
2. Upload everything to GitHub again (same as before). Vercel redeploys.
3. Check: Glossary page searches and bookmarks; My notes page shows your lesson notes and bookmarks.
