# DevStash — Project Overview

> **One fast, searchable, AI-enhanced hub for all dev knowledge & resources.**

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Target Users](#target-users)
- [Tech Stack](#tech-stack)
- [Data Models](#data-models)
- [Features](#features)
- [Item Types](#item-types)
- [Monetization](#monetization)
- [UI/UX Guidelines](#uiux-guidelines)
- [Routes & URL Structure](#routes--url-structure)

---

## Problem Statement

Developers scatter their essential resources across many tools:

| Resource      | Where It Lives Today       |
| ------------- | -------------------------- |
| Code snippets | VS Code, Notion            |
| AI prompts    | Chat histories             |
| Context files | Buried in project folders  |
| Useful links  | Browser bookmarks          |
| Documentation | Random folders             |
| Commands      | `.txt` files, bash history |
| Templates     | GitHub Gists               |

This creates constant context switching, lost knowledge, and inconsistent workflows. DevStash consolidates everything into one place.

---

## Target Users

| User Type                      | Core Need                                                     |
| ------------------------------ | ------------------------------------------------------------- |
| **Everyday Developer**         | Quickly grab snippets, prompts, commands, links               |
| **AI-First Developer**         | Save & organize prompts, contexts, workflows, system messages |
| **Content Creator / Educator** | Store code blocks, explanations, and course notes             |
| **Full-Stack Builder**         | Collect patterns, boilerplates, and API examples              |

---

## Tech Stack

| Layer            | Technology                                                                        |
| ---------------- | --------------------------------------------------------------------------------- |
| **Framework**    | [Next.js 15](https://nextjs.org/) / React 19                                      |
| **Language**     | TypeScript                                                                        |
| **Database**     | [Neon](https://neon.tech/) (PostgreSQL)                                           |
| **ORM**          | [Prisma 7](https://www.prisma.io/docs)                                            |
| **Auth**         | [NextAuth v5](https://authjs.dev/) — Email/password + GitHub OAuth                |
| **File Storage** | [Cloudflare R2](https://developers.cloudflare.com/r2/)                            |
| **AI**           | OpenAI `gpt-4o-mini`                                                              |
| **CSS**          | [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| **Caching**      | Redis _(optional — evaluate when needed)_                                         |

> ⚠️ **DB Rule**: Never use `db push` or manually alter the database schema. All changes must go through Prisma migrations (`prisma migrate dev` → `prisma migrate deploy`).

### Architecture Pattern

- **SSR pages** with dynamic React components
- **API routes** for item storage, file uploads, and AI calls
- **Monorepo** — single Next.js codebase

---

## Data Models

### Prisma Schema

```prisma
model User {
  id                     String       @id @default(cuid())
  name                   String?
  email                  String?      @unique
  emailVerified          DateTime?
  image                  String?
  password               String?      // hashed, null for OAuth users
  isPro                  Boolean      @default(false)
  stripeCustomerId       String?      @unique
  stripeSubscriptionId   String?      @unique
  createdAt              DateTime     @default(now())
  updatedAt              DateTime     @updatedAt

  accounts     Account[]
  sessions     Session[]
  items        Item[]
  collections  Collection[]
  itemTypes    ItemType[]   // user-created custom types
}

model Item {
  id          String   @id @default(cuid())
  title       String
  description String?
  contentType String   // "text" | "file" | "url"
  content     String?  // markdown/text content (null if file)
  fileUrl     String?  // Cloudflare R2 URL (null if text)
  fileName    String?  // original filename
  fileSize    Int?     // bytes
  url         String?  // for link types
  language    String?  // e.g. "typescript", "python" (optional, for code)
  isFavorite  Boolean  @default(false)
  isPinned    Boolean  @default(false)
  lastUsedAt  DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  itemTypeId  String
  itemType    ItemType @relation(fields: [itemTypeId], references: [id])

  tags        Tag[]            @relation("ItemTags")
  collections ItemCollection[]
}

model ItemType {
  id       String  @id @default(cuid())
  name     String  // "snippet" | "prompt" | "note" | "command" | "file" | "image" | "link"
  icon     String  // lucide icon name e.g. "Code", "Sparkles"
  color    String  // hex e.g. "#3b82f6"
  isSystem Boolean @default(false)

  userId   String?
  user     User?   @relation(fields: [userId], references: [id], onDelete: Cascade)
  // userId is null for system types

  items    Item[]
}

model Collection {
  id            String   @id @default(cuid())
  name          String   // e.g. "React Patterns", "Context Files"
  description   String?
  isFavorite    Boolean  @default(false)
  defaultTypeId String?  // preferred type for new items in this collection
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  userId  String
  user    User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  items   ItemCollection[]
}

model ItemCollection {
  itemId       String
  collectionId String
  addedAt      DateTime @default(now())

  item       Item       @relation(fields: [itemId], references: [id], onDelete: Cascade)
  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)

  @@id([itemId, collectionId])
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique

  items Item[] @relation("ItemTags")
}
```

---

## Features

### A. Items

Items are the core unit of DevStash. Each item has a **type**, optional **tags**, and can belong to **multiple collections**.

- Quick create/access via a **slide-over drawer**
- **Markdown editor** for text-based types
- **File upload** (Pro) via Cloudflare R2
- **Pin to top** and **favorite** support
- **Recently used** tracking via `lastUsedAt`
- **Import code** from a file
- **View which collections** an item belongs to
- **Add/remove** items from multiple collections

### B. Collections

- Items can belong to **multiple collections** simultaneously
  - _e.g. a React snippet can live in both "React Patterns" and "Interview Prep"_
- Collection cards are **color-coded** based on the dominant item type they contain
- Collections support **favorites**

### C. Search

Full-text search across:

- Item title
- Item content
- Tags
- Item type

### D. Authentication

- Email/password (credentials)
- GitHub OAuth
- Powered by NextAuth v5

### E. AI Features _(Pro only — mocked for all users during development)_

| Feature                  | Description                                       |
| ------------------------ | ------------------------------------------------- |
| **Auto-tag suggestions** | Suggests relevant tags based on item content      |
| **AI Summaries**         | One-line summary of an item                       |
| **Explain This Code**    | Plain-English explanation of a code snippet       |
| **Prompt Optimizer**     | Rewrites AI prompts for clarity and effectiveness |

### F. Other Features

- Dark mode (default) / light mode toggle
- Export data as JSON or ZIP (Pro)
- Toast notifications for all actions
- Loading skeletons
- Smooth hover states and transitions

---

## Item Types

These system types are built-in and cannot be modified by users. Custom types will be added later as a Pro feature.

| Type      | Icon         | Color   | Hex       | Content Kind   |
| --------- | ------------ | ------- | --------- | -------------- |
| `snippet` | `Code`       | Blue    | `#3b82f6` | `text`         |
| `prompt`  | `Sparkles`   | Purple  | `#8b5cf6` | `text`         |
| `note`    | `StickyNote` | Yellow  | `#fde047` | `text`         |
| `command` | `Terminal`   | Orange  | `#f97316` | `text`         |
| `file`    | `File`       | Gray    | `#6b7280` | `file` _(Pro)_ |
| `image`   | `Image`      | Pink    | `#ec4899` | `file` _(Pro)_ |
| `link`    | `Link`       | Emerald | `#10b981` | `url`          |

> Icons reference [Lucide React](https://lucide.dev/icons/).

---

## Monetization

### Free Tier

- 50 items total
- 3 collections
- All system types **except** `file` and `image`
- Basic search
- No file/image uploads
- No AI features

### Pro — $8/month or $72/year

- Unlimited items
- Unlimited collections
- `file` and `image` types
- File & image uploads (Cloudflare R2)
- Custom item types _(coming later)_
- All AI features
- Export data (JSON / ZIP)
- Priority support

> 🔧 During development, all users have access to Pro features.

Payments via **Stripe**. User model stores `stripeCustomerId` and `stripeSubscriptionId`.

---

## UI/UX Guidelines

### Design Language

- Modern, minimal, developer-focused
- Dark mode by default — inspired by **Notion**, **Linear**, **Raycast**
- Clean typography, generous whitespace
- Subtle borders and shadows
- Syntax highlighting for code blocks

## Screenshots

refer to the screenshots bellow as a base for the dashboard UI. It does not have to be exact. Use it as a reference

@context/screenshots/dashboard-ui-main.png
@context/screenshots/dashboard-ui-drawer.png

### Layout

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (collapsible)       │  Main Content             │
│                              │                           │
│  Item Types                  │  Collection Cards (grid)  │
│  ├─ Snippets  /items/snippets│  ├─ [React Patterns]      │
│  ├─ Prompts   /items/prompts │  ├─ [Interview Prep]      │
│  ├─ Commands  /items/commands│  └─ [Context Files]       │
│  ├─ Notes     /items/notes   │                           │
│  ├─ Files     /items/files   │  Items below collections  │
│  ├─ Images    /items/images  │  (color-coded cards with  │
│  └─ Links     /items/links   │   border color by type)   │
│                              │                           │
│  Collections (latest)        │                           │
│  ├─ React Patterns           │                           │
│  └─ Interview Prep           │                           │
└─────────────────────────────────────────────────────────┘
```

- Individual items open in a **drawer** (slide-over panel)
- **Sidebar collapses** to a drawer on mobile
- Desktop-first, mobile-usable

### Micro-interactions

- Smooth transitions on drawer open/close
- Hover states on all cards
- Toast notifications for create, update, delete, copy actions
- Loading skeletons while data fetches

---

## Routes & URL Structure

| Route                     | Description                    |
| ------------------------- | ------------------------------ |
| `/`                       | Dashboard / Home               |
| `/items`                  | All items                      |
| `/items/snippets`         | Snippets only                  |
| `/items/prompts`          | Prompts only                   |
| `/items/commands`         | Commands only                  |
| `/items/notes`            | Notes only                     |
| `/items/files`            | Files only _(Pro)_             |
| `/items/images`           | Images only _(Pro)_            |
| `/items/links`            | Links only                     |
| `/collections`            | All collections                |
| `/collections/[id]`       | Single collection view         |
| `/settings`               | User settings, export, billing |
| `/api/items`              | CRUD API for items             |
| `/api/collections`        | CRUD API for collections       |
| `/api/upload`             | File upload endpoint (R2)      |
| `/api/ai/tag`             | AI auto-tag endpoint           |
| `/api/ai/explain`         | AI explain code endpoint       |
| `/api/ai/summarize`       | AI summarize endpoint          |
| `/api/ai/optimize-prompt` | AI prompt optimizer endpoint   |

---

## Useful Links

- [Next.js 15 Docs](https://nextjs.org/docs)
- [Prisma 7 Docs](https://www.prisma.io/docs/orm/overview)
- [NextAuth v5 Docs](https://authjs.dev/getting-started)
- [Neon PostgreSQL](https://neon.tech/docs/introduction)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Tailwind CSS v4](https://tailwindcss.com/docs/installation)
- [shadcn/ui](https://ui.shadcn.com/docs)
- [Lucide Icons](https://lucide.dev/icons/)
- [Stripe Docs](https://stripe.com/docs)
- [OpenAI API Docs](https://platform.openai.com/docs)
