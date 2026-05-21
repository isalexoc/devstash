# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

# DevStash

A developer knowledge hub for snippets, commands, promopts, notes, files, images, links and custom types

## Context Files

Read the following to get the full context of the project:

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md

## Commands

- `npm run dev` — start the Next.js dev server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)

No test framework is configured.

## Stack notes

- **Next.js 16.2.6** (App Router) + **React 19.2.4** + **Tailwind CSS v4** + **TypeScript strict**. Multiple APIs here postdate training data — follow the AGENTS.md rule and consult `node_modules/next/dist/docs/` before writing Next.js code.
- Tailwind v4 uses `@import "tailwindcss";` in `src/app/globals.css` (not the v3 `@tailwind base/components/utilities` directives). PostCSS plugin is `@tailwindcss/postcss`.
- TS path alias: `@/*` → `./src/*`.

**IMPORTANT:** Do not add Claude to any commit messages
