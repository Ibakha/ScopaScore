# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run android   # Start dev server and open on Android emulator/device
npm run ios       # Start dev server and open on iOS simulator (macOS only)
npm run start     # Start Expo dev server only
npm run web       # Start in browser (limited SQLite support)
```

There are no automated tests in this project.

## Architecture

Scopa is an offline-only Expo (React Native) app for scoring the Italian card game Scopa. All data is stored locally via `expo-sqlite` — there is no backend or network layer.

### Data flow

- `db/context.tsx` opens `scopa.db` and runs schema migrations on startup via `DatabaseProvider`. It also manages `SplashScreen` visibility.
- `hooks/useDatabase()` provides the `SQLiteDatabase` instance to any component inside `DatabaseProvider`.
- `db/queries.ts` contains all SQL — one function per operation, each takes `db` as its first argument. Components call these directly (no state management library).
- `db/database.ts` defines the schema and `initDatabase()` / `initDatabaseSync()`.

### Routing

expo-router file-based routing. The root `_layout.tsx` wraps everything in `DatabaseProvider` then renders a `Stack` navigator:

| Route | Screen |
|---|---|
| `app/index.tsx` | Home — active game list + nav buttons |
| `app/history.tsx` | Finished games list |
| `app/new-game.tsx` | Player count selector + name inputs |
| `app/rules.tsx` | Rules reference (static) |
| `app/game/[id].tsx` | Live scoreboard + round history |
| `app/game/[id]/round.tsx` | Score entry form for one round |

### Theming

- `constants/Colors.ts` exports a `Colors` object with `light` and `dark` variants.
- `hooks/useTheme.ts` wraps `useColorScheme()` and returns the correct palette.
- All components call `useTheme()` — no hardcoded color values in components.

### Scoring model

Each round produces one `score_entries` row per player with five binary/integer fields: `scopas` (sweep count), `carte` (0/1), `denari` (0/1), `settebello` (0/1), `primiera` (0/1). Total points = sum of all five. Win condition: first player to reach `games.winning_score` (default 11, user-configurable via text input on new-game screen) at the end of a full round. `finishGame()` sets `finished = 1` and records `winner_id`.

### DB schema notes

- `games.winning_score` is configurable (stored per game).
- All child tables (`players`, `rounds`, `score_entries`) cascade-delete from `games`.
- `score_entries` links to `players` directly (not through `rounds`), so totals aggregate across all rounds with a single join.
