# Butterfly Effect

Change one thing. Change everything.

## Run locally

Node 22.13+; run `npm install`, `npm test`, then `npm start` and open http://localhost:3000. Local progress uses SQLite (set `DB_PATH` to override). Daily reset is UTC.

## Vercel

Connect a **private** Vercel Blob store and set `BLOB_READ_WRITE_TOKEN` via the project integration. Each confirmed decision is written to an immutable step-specific blob; no filesystem persistence is required. Existing decisions cannot be overwritten. Keep the store private. Anonymous cookie identity limits attempts per browser, not per human or across devices. Blob usage is subject to plan quotas. Two daily worlds alternate until more content is authored. Tutorial is unlimited.

## 3D world architecture

`public/engine.mjs` is the authoritative deterministic choice engine. `public/branches.mjs` supplies conditional events with date-versioned rules. `public/world-state.mjs` maps saved choice indices to persistent visual events and inspection locations. `src/models.mjs`, `src/land.mjs`, `src/orbit.mjs`, and `src/world.mjs` implement procedural geometry, world activity, visual consequences, orbit/pan/zoom and inspection. `npm run assets` bundles Three.js locally into `public/world.bundle.js`. No CDN assets are needed. The UI still works if WebGL is unavailable. The graphics and audio controls are optional.

Version 2 rules apply to daily dates on and after 2026-12-15 UTC. Existing daily histories retain their original decision semantics. Historical worlds remain unchanged; the new date-indexed calendar supersedes the rotation beginning December 15, 2026 UTC.

## Population survival

The HUD and ending report display people remaining, not resource bars. The fictional starting populations are 1,200 for the river city, 120 for the orbital station, and 240 for the tutorial. The deterministic engine deducts lives from the currently surviving population based on scenario-specific hazards, hidden resource values and earlier choices. Losses are permanent within a run; survival percentage is the only score. The new score is derived from existing saved choice histories without resetting them. These are game-balancing rules, not real-world risk estimates.

## Guided world journey

Each decision has an authored location. The camera starts there and, after a committed choice, rises to a whole-world view (1.4s), reveals and advances the physical consequences (2.8s), then flies to the next location (1.6s). The final decision ends at the overview. Map numbers and progress dots are removed; named field notes remain. Skip/reduced-motion snap directly to the resulting state and destination. Reload resumes the saved decision location, not an old cinematic.

## Daily edition calendar (v3)

Each new edition is an authored, fixed UTC date, with a unique title, story, 3D geography, ten decisions, exactly three options at each decision, and 59,049 possible complete paths. The server-only `daily-catalog.mjs` holds decisions, hazards and branching rules. `daily.mjs` resolves dates without modulo cycling. `public/expedition-scenes.mjs` holds scene geography and response types. The renderer uses `src/expedition.mjs` for the seven new environments. Existing saved editions through December 14 are unchanged; the tutorial stays short and unlimited.

The initial authored calendar runs December 15–21, 2026: Ember Island, White Horizon, The Dying Aquifer, Above the Treeline, The Last Tide, The Burning Divide, Beneath the Surface. After the authored calendar, the main page and `/api/daily` automatically serve the full ten-intervention Ember Island showcase in explicitly labeled, replayable demo mode. This does not publish another daily edition. Demo plans use the same simulation, require no progress store, and can be submitted repeatedly; scheduled daily attempts remain immutable. No AI generation or scheduled background creation is implied. `node --test test/new-daily.test.mjs` enumerates every path and validates survival accounting and scene mappings.

## Visual and interaction refinement

The historic river edition now has an explicit connected road graph for traffic and response crews, raised bridge approaches, dry-road checks, a visible baseline wetland, animated wetland water spread, extended landscape, irregular banks and revised dam gates. Millbrook is a separate windmill-centered scene. Guided choices first show the affected location, then rise for a fitted overview, then descend. The scrollable decision area is separate from the confirmation footer; every new decision/mode resets sections and scroll, and the ending opens the consequence timeline with the largest loss. Inspection names appear on hover/focus and selection; no numbered pins. Escape closes settings/inspection/fullscreen. The December 14 historical edition remains six decisions to preserve saved attempts; new daily editions use ten.

## Fair clues, lessons and optimal solution

Population math and existing saved histories are unchanged. Field intelligence displays the current scenario conditions, actionable tradeoffs and warning systems before confirmation; no exact casualty predictions are presented. Consequences expose actual gains/costs, the risk factors and a modeled earlier-decision payoff where available. Payoffs use a single earlier-choice counterfactual with the same later A/B/C positions and the same population entering the event, not a claim about real-world causation. The tutorial allows retrying its first decision and has contextual prompts. The ending reveals one exact population-maximizing route on request. The daily solution endpoint requires a completed current-day attempt in server-side storage; the tutorial is solved locally. Ties are possible. The solver prunes only when irreversible population loss makes improvement impossible and can stop at the proven full-population upper bound.

## Multi-day strategy editions

Starting December 15 UTC, plan all ten three-option interventions across a fixed 7–30 day crisis. Two crews, half-day start increments, scenario-specific action durations, costs on start and benefits on completion. Fixed forecast events and scenario-specific unavoidable impacts occur independently of choices. Additional losses depend on decisions, resource levels and timing. The objective is to minimize total population loss, not achieve 100% survival. The tutorial lasts seven simulated days. Old daily editions retain their original rules. Each day's complete plan is committed atomically and replayed; replays are not new attempts.

The optimum is certified by a server-side schedule that reaches the mathematical upper bound of starting population minus unavoidable impacts. Other schedules may tie. No exhaustive scheduling-space search is claimed. These are fictional balancing parameters, not estimates of real disaster deaths.

The calendar is finite, December 15–21. Crisis length does not affect the real-world daily release frequency. Environmental clues remain observational and exact casualties are revealed only after submission.

The planning interface is a city-management desk: cycle through decision locations or jump directly to one, select one of three actions, assign or shift its start day, and select a scheduled order to revise it. The map follows selected locations without revealing clue text automatically. All draft orders remain editable until the single submission; the schedule is sorted chronologically. Historical sequential editions retain their saved rules.

At midnight UTC after December 21 (7 p.m. ET on December 21), the demo becomes the default. Its optimal schedule is returned only with a valid submitted demo plan. The daily optimal endpoint remains unavailable outside the calendar. The browser test covers full demo play, a second plan, optimal result, and reload.

## Short daily loop
Scheduled strategy editions now present one question with three actions at a time. Site-specific automatic dispatch timings retain the multi-day consequences while removing manual scheduling. All choices are sealed in one anonymous-cookie-backed immutable submission. Current-day result and optimum endpoints do not expose the outcome; `/api/reveal` returns the latest eligible past submitted edition on the next UTC date. The browser remembers the last acknowledged reveal locally. Demo and practice are replayable with immediate results. Existing stored manual schedules retain their original scoring. Site teams can work concurrently in the short mode; the old two-crew planner is retained for historic records, not as a player-facing mechanic.

The short daily interface is map-first: click an unnumbered landmark or use the compact accessible Locations menu to open its three choices. Decisions can be visited in any order and revised before submission. The choice panel is a dismissible overlay, not a permanent bottom bar. The submit control appears only after all locations have an answer. Daily sealing and next-day replay are unchanged.
