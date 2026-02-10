# BrandVault

**A creative agency platform for managing client assets and collecting feedback — no more email chaos.**

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-blue?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-7-purple?logo=vite)

---

## So, What Is This?

If you've ever worked at (or with) a creative agency, you already know the struggle. Design files get buried in email threads, client feedback disappears into random WhatsApp messages, and nobody can tell you which version of the logo was actually approved.

That's basically why I built BrandVault.

It lets your agency team:

- Organize client assets (logos, banners, videos, docs) into **workspaces**
- Upload new file versions and keep a full **version history** — no more "final_v3_REAL_final.png"
- Send clients a **review link** so they can view assets and leave feedback directly in the browser. They don't even need to make an account.
- See what's been approved, what still needs work, and what's just sitting in draft

Honestly, think of it like a simpler Figma-meets-Dropbox that's purpose-built for the review-and-approve workflow agencies actually go through every day.

---

## Why Not Just Use Google Drive / Dropbox / Email?

Good question. Here's the honest comparison:

| The usual pain | What BrandVault does instead |
|---|---|
| Clients have to create accounts just to leave feedback | **Public review links** — they click a link, type their name, done. No signup. |
| Feedback ends up scattered across email, Slack, WhatsApp | **Comments and approvals live right on the asset** — everything in one place |
| "Wait, which version did we send them?" | **Auto version tracking** — every upload bumps the version. You can download any of them. |
| No idea how a project is going at a glance | **Dashboard** — see approved, in review, and draft counts instantly |
| Most tools are either way too simple or way too enterprise | **Built for agencies** — not a file manager, not a DAM. Just the workflow you actually need. |
| Everyone can do everything, no permission boundaries | **Roles** — Admins, Managers, Designers each get the right level of access |

---

## What's Under the Hood

| | Tech | Notes |
|---|---|---|
| **Frontend** | React 19 + TypeScript 5.9 | Latest React, full type safety |
| **Build** | Vite 7 | Super fast dev server |
| **Styling** | Tailwind CSS 4 + shadcn/ui | Modern utility CSS + accessible UI components |
| **Routing** | React Router 7 | Nested layouts, protected routes |
| **HTTP** | Axios | JWT interceptors with auto token refresh |
| **Real-time** | SignalR | Live updates when clients leave feedback |
| **Toasts** | Sonner | Clean notification popups |
| **Icons** | Lucide React | Consistent icon set throughout |
| **Backend** | ASP.NET Core (.NET 10) + EF Core + PostgreSQL | [Separate repo here](https://github.com/hadiAlrahmani/BrandVault-API-backend-.git) |

---

## Features at a Glance

**Client Management** — Create, edit, delete clients. Store their company, email, phone, industry. Search by name or company.

**Workspaces** — Group assets by project/campaign. Set deadlines, track status (Active / In Review / Completed / Archived). Assign team members.

**Asset Versioning** — Upload anything (images, PDFs, videos). Every upload auto-increments the version. Download any past version. Images get inline previews.

**Comments & Approvals** — Anyone (agency or client) can comment on assets. Approve or request revisions — the asset status updates automatically.

**Public Reviews** — Generate a shareable link for any workspace. Clients open it, see assets, leave feedback. No login needed. Links expire when you want them to.

**Dashboard** — Quick stats: total clients, workspaces, assets, active links. Asset breakdown by status. Comment and approval counts.

**Auth** — JWT with auto-refresh, sessions survive page reloads, role-based access (Admin > Manager > Designer).

---

## The Actual Workflow

Here's how you'd use it day to day:

```
1. Sign up → you're the first user, so you're Admin

2. Add a client → fill in company details

3. Create a workspace → "Q1 Rebrand", set deadline for end of month

4. Assign your team → add the designer working on it

5. Upload assets → drag in the logo, it's v1. Client wants changes?
   Upload the updated file → now it's v2 automatically

6. Send for review → create a review link, set it to expire in 7 days,
   copy the URL and send it over

7. Client opens the link → no signup, no password. They see the assets,
   leave comments, hit Approve or Request Revision

8. Check the dashboard → see what got approved, what needs more work.
   Open the asset to read all their feedback in one place
```

---

## All the Pages

| Page | URL | What You'll Find |
|---|---|---|
| Login | `/login` | Email + password, eye toggle to show/hide |
| Register | `/register` | Name, email, password |
| Dashboard | `/dashboard` | Stats cards, asset status breakdown, activity counters |
| Clients | `/clients` | Searchable table, create/edit/delete |
| Client Detail | `/clients/:id` | Client info + workspace grid |
| Workspace | `/workspaces/:id` | Three tabs: Assets, Team, Review Links |
| Asset | `/assets/:id` | Three tabs: Versions, Comments, Approvals |
| Public Review | `/review/:token` | What your client sees (no login needed) |

---

## Who Can Do What

Three roles, each with different access:

| | Admin | Manager | Designer |
|---|:---:|:---:|:---:|
| See everything | Yes | Yes | Yes |
| Create/edit clients & workspaces | — | Yes | — |
| Delete stuff | Yes | — | — |
| Upload assets & versions | — | Yes | — |
| Edit/delete assets | Yes | Yes | — |
| Manage team & review links | — | Yes | — |
| Comment & approve | Yes | Yes | Yes |

TL;DR — **Designer** can view and comment. **Manager** handles the day-to-day. **Admin** has full control including deletes.

---

## The Public Review System (The Cool Part)

This is what makes BrandVault actually useful. Instead of emailing PNGs back and forth:

```
YOUR SIDE                              CLIENT'S SIDE
─────────                              ─────────────
Create a review link                   Gets a URL
for a workspace                            │
    │                                      ▼
Set how long it's valid                Opens it in any browser
(1-365 days)                           — no login, no account
    │                                      │
    │                                      ▼
Can turn it off anytime                Sees all the assets
                                       (images show previews)
    │                                      │
    │                                      ▼
You see their feedback                 Types their name,
in real-time via SignalR  ◄────────    leaves comments,
                                       approves or asks
                                       for changes
```

Some things worth knowing:
- Tokens are cryptographically random — you can't guess them
- Expired links show a friendly message, not a broken page
- The client's name gets saved in their browser so they don't retype it every time
- Image files show actual previews, other files show type icons
- Everything the client submits is tagged as "Client" so you know who said what

---

## Running It Locally

### You'll Need
- **Node.js** 20.19+ (or 22.12+)
- **npm**
- The **backend API** running at `http://localhost:5248` — [backend repo and setup](https://github.com/hadiAlrahmani/BrandVault-API-backend-.git)

### Setup

```bash
git clone https://github.com/hadiAlrahmani/BrandVault-Client-frontend-.git
cd BrandVault-Client-frontend-
npm install
npm run dev
```

Open **http://localhost:5173** and you're good.

### Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type check + production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint checks |

### Changing the API URL

It's in `src/api/axios.ts` — just update `baseURL`. Defaults to `http://localhost:5248/api`.

---

## Project Structure

```
src/
├── api/                         # Every backend call lives here
│   ├── axios.ts                 # Axios setup, JWT interceptor, auto-refresh
│   ├── auth.ts                  # Login, register, refresh, me, logout
│   ├── clients.ts               # Client CRUD
│   ├── workspaces.ts            # Workspace CRUD + assignments
│   ├── assets.ts                # Assets, versions, comments, approvals
│   ├── reviews.ts               # Review links + public review API
│   └── dashboard.ts             # Dashboard stats
│
├── components/
│   ├── ui/                      # shadcn/ui primitives (Button, Card, Dialog…)
│   ├── shared/                  # StatusBadge
│   ├── clients/                 # ClientFormDialog, DeleteClientDialog
│   ├── workspaces/              # WorkspaceFormDialog, AssignUserDialog
│   ├── assets/                  # AssetUploadDialog
│   ├── reviews/                 # ReviewLinkCreateDialog
│   ├── AppLayout.tsx            # Dark sidebar + main content
│   ├── AuthLayout.tsx           # Gradient bg + centered card
│   └── ProtectedRoute.tsx       # Redirect to login if not authed
│
├── context/
│   └── AuthContext.tsx           # User state, tokens, login/logout
│
├── lib/
│   ├── utils.ts                 # cn() for merging Tailwind classes
│   ├── permissions.ts           # hasRole() check
│   └── format.ts                # DD-MM-YYYY dates, file sizes
│
├── pages/                       # One file per route
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── ClientsPage.tsx
│   ├── ClientDetailPage.tsx
│   ├── WorkspaceDetailPage.tsx
│   ├── AssetDetailPage.tsx
│   └── PublicReviewPage.tsx
│
├── types/                       # TS interfaces matching backend DTOs
│   ├── auth.ts
│   ├── client.ts
│   ├── workspace.ts
│   ├── asset.ts
│   ├── review.ts
│   ├── dashboard.ts
│   ├── enums.ts
│   └── index.ts
│
├── index.css                    # Tailwind v4 theme (Violet scheme)
├── App.tsx                      # Routes + providers
└── main.tsx                     # Entry point
```

---

## Every API Endpoint the Frontend Hits

39 endpoints total + 1 SignalR hub. Here's the full list:

### Auth
| Method | Path | What |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Sign in |
| POST | `/auth/refresh-token` | Refresh JWT |
| GET | `/auth/me` | Current user info |
| POST | `/auth/logout` | Sign out |

### Clients
| Method | Path | What |
|---|---|---|
| GET | `/clients` | All clients |
| GET | `/clients/:id` | One client |
| POST | `/clients` | Create |
| PUT | `/clients/:id` | Update |
| DELETE | `/clients/:id` | Delete |

### Workspaces
| Method | Path | What |
|---|---|---|
| GET | `/workspaces?clientId=` | List by client |
| GET | `/workspaces/:id` | Details |
| POST | `/workspaces` | Create |
| PUT | `/workspaces/:id` | Update |
| DELETE | `/workspaces/:id` | Delete |
| GET | `/workspaces/:id/assignments` | Team list |
| POST | `/workspaces/:id/assignments` | Add member |
| DELETE | `/workspaces/:id/assignments/:userId` | Remove member |

### Assets
| Method | Path | What |
|---|---|---|
| GET | `/assets?workspaceId=` | List by workspace |
| GET | `/assets/:id` | Detail + versions |
| POST | `/assets` | Upload (multipart) |
| PUT | `/assets/:id` | Update name/status |
| DELETE | `/assets/:id` | Delete |
| POST | `/assets/:id/versions` | New version (multipart) |
| GET | `/assets/:id/versions/:v/download` | Download file |
| GET | `/assets/:id/comments` | Comments list |
| POST | `/assets/:id/comments` | Add comment |
| GET | `/assets/:id/approvals` | Approvals list |
| POST | `/assets/:id/approvals` | Add approval |

### Review Links (authenticated)
| Method | Path | What |
|---|---|---|
| GET | `/review-links?workspaceId=` | List links |
| POST | `/review-links` | Create link |
| PUT | `/review-links/:id` | Toggle / update |
| DELETE | `/review-links/:id` | Delete |

### Public Review (no auth)
| Method | Path | What |
|---|---|---|
| GET | `/reviews/:token` | Workspace + assets |
| GET | `/reviews/:token/assets/:id` | Asset detail |
| POST | `/reviews/:token/assets/:id/comments` | Client comment |
| POST | `/reviews/:token/assets/:id/approvals` | Client approval |
| GET | `/reviews/:token/assets/:id/versions/:v/download` | File download |

### Dashboard
| Method | Path | What |
|---|---|---|
| GET | `/dashboard` | All stats |

---

## Look & Feel

The UI uses a **Violet** color theme with a **dark sidebar**:

- Buttons, links, and focus rings are a rich violet purple
- The sidebar is always dark with light text and violet highlights
- Login/register pages have a dark gradient background
- Status badges use intuitive colors — green for approved, amber for in review, red for revision needed, gray for draft
- Everything is built with shadcn/ui (New York style) so it looks clean and consistent

---

## The Backend

This repo is just the frontend. The backend is a separate ASP.NET Core API.

**Repo:** [BrandVault API Backend](https://github.com/hadiAlrahmani/BrandVault-API-backend-.git)

**Built with:** .NET 10, Entity Framework Core, PostgreSQL (hosted on Supabase), SignalR for real-time

It handles auth, file storage, role enforcement, real-time broadcasts, and the review link system.
