## Local setup (AcademicVerify)

### Prereqs
- Node.js LTS (recommended 20+)
- A Supabase project with **Auth**, **Database**, and **Storage** enabled

### 1) Install deps

```bash
npm install
```

### 2) Configure environment
Copy `.env.example` to `.env.local` and fill:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### 3) Create database schema + RLS
In Supabase SQL editor, run:
- `supabase/schema.sql`
- `supabase/policies.sql`

### 4) Create storage buckets
Create **private** buckets:
- `certificates`
- `resumes`

### 5) Configure Auth URLs (for password reset)
In Supabase dashboard → **Authentication** → **URL Configuration**:
- **Site URL**: `http://localhost:5173`
- **Redirect URLs**: add `http://localhost:5173/reset-password`

### 6) Run the app

```bash
npm run dev
```

Open the URL shown in the terminal.

