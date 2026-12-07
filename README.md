# Management Tool - Kanban Board

A web-based Kanban task manager built with **React**, **TypeScript**, and **Supabase**. Create boards, organize work into columns, and manage tasks with drag and drop. Each account's boards are stored in the cloud and protected with Supabase Row Level Security (RLS).

## Features

- **Boards** — Create, rename, and delete boards.
- **Columns** — Create, rename, and delete columns; reorder them with drag and drop or move a column, including its tasks, to another board.
- **Tasks (todos)** — Add, edit, and delete tasks; mark them complete; reorder them or move them between columns with drag and drop. Task details include creation, modification, and completion times where applicable.
- **Workspace search** — Search board, column, and task names across all your boards. Opened results are kept in a recent-search list in the browser, which you can remove from or clear.
- **Account and profile** — Register and sign in with email and password, confirm your email when confirmation is enabled, view account details, change your email or password, reset a forgotten password, and sign out. Email changes are confirmed through emailed links; password changes require a confirmation code sent to the verified email.
- **Themes** — Choose from five backgrounds (Black, Dither, Liquid Ether, Aurora, and Squares); the selection is saved in the browser.
- **Responsive interface** — Use the app on desktop and mobile.

Boards are stored per signed-in user in Supabase. Columns and tasks are stored as part of each board. Search history, selected theme, and a few interface preferences are stored locally in the browser.

## Tech Stack

- **Vite**, **React**, and **TypeScript**
- **Tailwind CSS** for styling
- **shadcn/ui** for reusable UI components
- **Supabase** for PostgreSQL storage, authentication, and row-level access policies
- **React Context** for shared app and board state; **Zustand** for theme state
- **@hello-pangea/dnd** for drag and drop
- **Framer Motion** and **GSAP** for animations
- **Material UI** and **Lucide** for icons
- **ESLint** for linting

## Project Structure

```text
src/
  app/                 App routes, home page, and navigation
  backgrounds/         Animated background components
  features/
    auth/              Sign-in, registration, and password recovery
    boardContent/      Boards, columns, tasks, and Supabase persistence
    profile/           Account details and email/password updates
    search/            Workspace search and recent searches
    themes/            Theme selection and state
  shared/
    components/ui/     Shared UI components
    context/           Shared app state and provider
    lib/               Supabase client and utilities
  main.tsx             Application entry point
supabase/
  migrations/          Database schema and RLS policies
```

Feature-specific components and models live together under `src/features/`. Shared UI, application state, and utilities live under `src/shared/`.

## Quick Start

### Prerequisites

- Node.js 18.18 or newer
- npm
- A Supabase project

### Configure Supabase

1. Create a Supabase project and enable email/password authentication. Set the site's URL and add the local and production app URLs to the allowed redirect URLs. The app uses `/reset-password` for password recovery and `/profile` to confirm email changes.
2. Run [`supabase/migrations/20261029000000_create_boards.sql`](./supabase/migrations/20261029000000_create_boards.sql) in the Supabase SQL Editor. It creates the boards table and RLS policies so authenticated users can only access their own boards.
3. Copy `.env.example` to `.env.local` and set the project URL and publishable/anon key:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

   These `VITE_` variables are available to the browser. The anon key is intended for client apps; RLS policies enforce data access. Never put a `service_role` key in a `VITE_` variable.

4. Configure Supabase email templates and confirmation settings for your desired account confirmation flow. Users may need to confirm their email before signing in or changing account details.

For production, set the same public environment variables in your hosting platform and add the production URL and required redirect URLs in Supabase.

### Install and run

```bash
git clone https://github.com/raul00100/Trello-analog.git management-tool
cd management-tool
npm install
cp .env.example .env.local
# Add your Supabase values to .env.local
npm run dev
```

### Production build

```bash
npm run build
```

Run ESLint with:

```bash
npm run lint
```

## Repository

[github.com/raul00100/Trello-analog](https://github.com/raul00100/Trello-analog)
