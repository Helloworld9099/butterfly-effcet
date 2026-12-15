# Butterfly Effect — Daily Kingdom

A small daily browser game. Open `public/index.html` directly in any modern browser. All content, styles, and logic are in that one HTML file; no assets, external libraries, accounts, APIs, or database are required. `npm start` optionally serves the file on port 3000. Vercel uses the tiny Node HTTP wrapper.

## Rules

Start Money, Population, Happiness, and Food at 50/100. Hear ten visitors and choose one of three responses for each. Actual resource changes (after clamping) appear immediately. Any resource reaching zero ends the game. Otherwise the ending title reflects the final kingdom. There are 320 different named visitors and requests across 32 roles, 960 authored response texts and sixteen base trade-off profiles, varied by scenario. All choices gain and spend something and are non-dominated before clamping.

The same UTC date yields the same ten visitors for everyone. A 32-day cycle presents all 320 visitors once, with no repeats on consecutive days, including cycle boundaries. The next real-world UTC date starts a new game. The daily catalog is perpetual, not a finite calendar. Progress and completion are reconstructed from saved choice indices in localStorage; when storage is blocked, in-memory progress works until the page is closed or reloaded. This is a casual browser-level lock, not tamper-proof or cross-device enforcement. The old 3D game's progress is not imported into these new rules.

## Verification

`npm test` tests the inline engine, including all reachable paths for one daily, tradeoffs, a year of daily decks, replay, and caps. GitHub Actions runs Chromium browser tests for phone/desktop, automatic rollover, saved choices, early failure, and storage-disabled behavior.

The prior 3D game is preserved in Git history at commit `0fd5653`; it is no longer served by the live runtime.

## Royal audience interface
The page fills the viewport with two vertical resources at each side, an inline SVG character and waiting queue, speech bubble, and three horizontal responses. Hover/focus previews actual capped changes; small/touch screens show them directly. Two follow-up opportunities at visitors 4 and 8 use recorded earlier resource changes, with a single commitment lock or a three-unit cost reduction when relevant. All remain deterministic; existing v1 browser saves retain their original rules. No external artwork or dependencies.

The court renders one foreground petitioner, with up to four waiting visitors along a single receding queue behind them. All 320 fictional characters have deterministic distinct appearance profiles (hairstyle, body proportions, clothing, stance, face, and 32 role-specific props). No external assets or animation are used.

New daily attempts use balanced immediate trade-offs and three variable, history-dependent follow-up slots. Tutorial is a separate three-visitor practice with 27 possible decision paths, two explicit causal follow-ups, and replay; it never writes daily storage. Earlier saved v1/v2 attempts retain their original rules.
