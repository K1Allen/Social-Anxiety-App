# Social-Anxiety-Project

📚 **[API Documentation](docs/README.md)** - TypeDoc reference for the codebase, browsable in GitHub. Regenerate with `npm run docs`.

## Project Overview

Social-Anxiety-Project is a private support application that helps users reflect on relationship patterns, complete guided onboarding, and practice practical exercises for healthier interactions.

## Goals and Objectives

- Provide a structured, low-friction self-reflection experience for people managing social anxiety.
- Support relationship awareness through secure relationship tracking and health indicators.
- Personalize guidance using onboarding responses and AI-assisted exercise generation.
- Protect user data with authenticated routes, consent checkpoints, and per-user data access policies.
- Build milestone-by-milestone toward a complete support flow: onboarding, tracking, insights, and exercises.

## Recent Release Notes (Aligned to Project Plan)

### Milestone 2: Relationship Tracking and Dashboard

- Added full relationship tracker flow:
  - Create, view, update, and delete relationship entries.
  - Detail and edit pages for individual relationships.
  - Server actions now revalidate relevant pages after CRUD updates.
- Implemented dashboard relationship insights:
  - Aggregate counts and status breakdowns.
  - Recent-relationships summary panel for quick check-ins.
- Added database schema and RLS policy support for relationships:
  - `supabase/relationships.sql` defines table, indexes, and owner-only policies.

### Milestone 3: Personalized Exercises and Integrated Practice Workspace

- Implemented AI-generated exercise pipeline:
  - Questionnaire context is used to generate progressive exposure exercises.
  - Generated exercises are stored in Supabase and rendered in the exercises page.
- Unified exercises experience:
  - `app/exercises/page.tsx` now hosts both generated exercises and classic exercises in one workspace.
  - `app/classic-exercises/page.tsx` now redirects to `/exercises` to avoid split navigation.
  - Navigation now exposes a single Exercises entry.
- Added completion tracking support for generated exercises via server actions and UI progress updates.

### Cross-Milestone Platform and Security Updates

- Strengthened auth and route protection in middleware:
  - Unauthenticated users are redirected away from protected app routes.
  - Authenticated users are redirected away from auth-only screens.
  - Consent and questionnaire completion checks gate downstream app access.
- Expanded Supabase-backed user data model:
  - `profiles`, `consent_settings`, `questionnaire_responses`, `relationships`, `exercises`, and `user_settings`.
  - Added and integrated `user_settings` table with RLS for persistent settings management.
- Completed onboarding persistence flow:
  - Consent choices and questionnaire responses are saved and reused across protected pages.

## Local Supabase Setup

To sign up and sign in with your own account, create a `.env.local` file in the project root and add these values from your Supabase project settings:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Then:

1. Create a Supabase project or open the existing one.
2. Copy the project URL and anon key from the API settings.
3. Restart the Next.js dev server after saving `.env.local`.
4. Open `/register` in the app and create your account.
5. Complete consent and questionnaire onboarding with your Supabase session.

## Current Scope Notes

- This README is a progress snapshot aligned to Milestone 2/3 outcomes in the project plan.
- Remaining Milestone 3 depth (for example, richer conflict-resolution flows and deeper AI support) may still be evolving.

## Testing

This project uses three layers of automated testing:

- Vitest for unit-style checks on server actions and helpers.
- Cucumber-JS for the BDD scenarios in [consent.feature](consent.feature).
- Playwright for browser-level checks on protected routes and page navigation.

Run them with:

```bash
npm run test
npm run test:bdd
npm run test:e2e
```

Use `npm run test:watch` for local Vitest development and `npm run test:e2e:headed` when you want to watch the browser flow.

The current coverage includes:

- Consent persistence and questionnaire submission logic in the server actions.
- Consent feature scenarios for required consent, save-and-continue, and gated data collection.
- Playwright smoke coverage for the consent redirect guard plus login and registration page navigation.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase |
| Auth | Supabase Auth |

## Getting Started (For New Team Members)

1. Clone the repository:

```bash
git clone https://github.com/ashak536/social-anxiety-project.git
cd social-anxiety-project
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) and start with registration.
# Social-Anxiety-App
# Social-Anxiety-App
