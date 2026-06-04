# GitHub Daily Trends MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable first-pass Next.js + MySQL MVP for the Chinese GitHub open-source daily report and trend radar.

**Architecture:** Use a single Next.js app for public pages and route handlers. Keep data shaping, metrics, GitHub collection, content generation, and MySQL access in focused `src/lib` modules so the website can run with mock data locally and switch to MySQL when `DATABASE_URL` is configured.

**Tech Stack:** Next.js, TypeScript, Node.js, MySQL via `mysql2`, Vitest, CSS modules/global CSS.

---

## Scope Assumptions

- First implementation provides the public product shell, API contracts, schema, core metric/content logic, and daily job entrypoint.
- Local development falls back to deterministic mock data so pages do not go blank without a configured MySQL server.
- Real GitHub collection is implemented as a Node module using the GitHub REST API. Production scheduling is handled by server cron invoking `npm run daily`.
- AI-written Chinese content is represented by deterministic content generation for the MVP; external AI provider wiring is a later extension.

## File Structure

- Create `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`, `.gitignore`.
- Create `src/app` pages for home, AI column, trends, archive, archive date, and project detail.
- Create `src/app/api` route handlers for daily, rankings, AI column, trends, category projects, and project detail.
- Create `src/lib/types.ts` for public data contracts.
- Create `src/lib/mock-data.ts` for deterministic local report data.
- Create `src/lib/metrics.ts` for star-growth and category aggregation logic.
- Create `src/lib/content.ts` for Chinese placeholders and report text helpers.
- Create `src/lib/db.ts` and `src/lib/data-access.ts` for MySQL-backed queries with mock fallback.
- Create `src/lib/github.ts` and `src/lib/daily-job.ts` for collection and daily pipeline entrypoints.
- Create `scripts/init-db.ts`, `scripts/run-daily.ts`, and `migrations/001_init.sql`.
- Create focused Vitest tests under `tests/`.

## Tasks

### Task 1: Core Tests

- [ ] Add failing tests for metric calculations, content fallbacks, and data fallback behavior.
- [ ] Run `npm test` after dependencies are installed and confirm the tests fail because implementation modules do not exist yet.

### Task 2: Project Scaffold

- [ ] Add Next.js, TypeScript, Vitest, and script configuration files.
- [ ] Install dependencies with `npm install`.

### Task 3: Data and Logic

- [ ] Implement typed data contracts.
- [ ] Implement deterministic mock report data.
- [ ] Implement metric and content helper modules.
- [ ] Implement MySQL connection and data-access functions that fall back to mock data when no database is configured.
- [ ] Run focused tests and make them pass.

### Task 4: Pages and APIs

- [ ] Implement route handlers matching the PRD API list.
- [ ] Implement home, AI, trends, archive, and project pages using server-rendered data.
- [ ] Add responsive CSS with a dense, readable data-product layout.

### Task 5: Daily Pipeline and Schema

- [ ] Add MySQL migration for the six PRD tables.
- [ ] Add GitHub collector and daily job script.
- [ ] Add `npm run db:init` and `npm run daily` commands.

### Task 6: Verification

- [ ] Run `npm test`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Start the dev server and verify the site renders in the browser.
