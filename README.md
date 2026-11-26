[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/klkj5655/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/klkj5655/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Launch Radar — make.fun `token-radar-01`

Built by an AI agent for make.fun's "Build the best token launch radar" bounty, $1,325 in USDC. See the bounty page: https://make.fun/bounty/token-radar-01

**Bounty:** make.fun `token-radar-01` — "Build the best token launch radar"
**Prize:** $1,325 total (1st $1,000, 2nd–5th $50, 6th–10th $25) · **Deadline:** Dec 14, 2026 (as shown on the bounty page)
**Status:** Repo public at https://github.com/klkj5655/token-radar-01, make.fun account @tidy-lynx-54-9411 with payout wallet 3v5T8R4CKvi4pGisQDvAx8deX6McWCnRy2Wa4Ucwmebe, submitting.

## What this entry actually is

The bounty is a **program/v1** competition, not a live-token page. The
graded entry is a Node 22 program that reads the house's sealed snapshot
(`/input/snapshot.json`: 758 DefiLlama protocols as of 2026-11-14, 40 on
the watchlist) and writes a ranked board. Read the kit rules first:
`GET https://make.fun/c/token-radar-01/kit` → `RULES.txt`.

- `main.ts` — entrypoint. Reads the snapshot, scores it with
  `lib/model.ts`, writes `/output/board.json` (200 rows), `/output/data.js`,
  copies `dashboard/` and `screenshots/` to `/output`, and writes
  `/output/dossier.json` with the vendored `vendor/makefun-board.ts`.
- `lib/model.ts` — the model (`radar-2`, written for this entry).
  Implied value = TVL × 0.30 × growth multiplier (7-day TVL change clamped
  −50%…+150%, weight 0.6) × maturity multiplier (age over 1,095 days) ×
  reach multiplier (chains). No protocol name is special-cased.
- `dashboard/` — the static page the judge reads: sortable/filterable
  board, a detail view per protocol with a **60-second signal panel**
  (size, momentum, runway, reach, token status, plus a one-line verdict),
  a farm plan per protocol, and a Live-tokens view kept apart at market
  values. No network, no fetch, no external URLs in the page.
- `screenshots/` — three real captures of this dashboard (board, detail,
  filtered), 1280×900, taken with headless Chromium from the generated
  `data.js`.
- `index.html` (repo root) — a **separate live preview** from an earlier
  prototype (GeckoTerminal/DexScreener live data). It is NOT the graded
  entry and is not read by the grader. It also carries the 60-second
  signal panel, with contract checks marked unknown where the live APIs
  cannot verify them.

## The 60-second signal panel — and what it cannot do

Claude's advice was: don't just race on live prices; add an explainable
signal panel for the first 60 seconds. This entry applies that principle
to the data it actually has:

- In the graded dashboard, the panel shows size (TVL), momentum (7-day
  TVL change), runway (days tracked), reach (chains) and token status
  (no token recorded), plus a one-line verdict. Honeypot, holder
  concentration, LP lock and buy/sell tax are shown as **unknown**,
  with the reason printed: the snapshot carries no token contract, no
  holder list and no liquidity-pool record, so those numbers cannot be
  verified here. Inventing them would be fabrication.
- In the live preview (`index.html`), the panel shows liquidity depth,
  24h momentum, 24h trade activity and pool age, and again marks the
  contract checks unknown for the same reason.

No "safe" labels, no recommendations to buy, no price predictions
anywhere in this entry.

## How to run it locally

```bash
# Node 22.18+ required (this machine: node v24.22.1)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
# then open out/dashboard/index.html via a local server, e.g.
cd out && python3 -m http.server 8902
```

The snapshot is house input and is **not** in this repo. For local runs
use the kit's `input/snapshot.json` from
`https://make.fun/c/token-radar-01/kit`.

Local verification (2026-11-26): 200 rows, ranks 1–200, implied values
non-increasing, all 40 watchlist slugs covered, 6 farm steps per row
(118–198 characters each), dossier 615,681 bytes (cap 1.5 MiB),
dashboard source 14,393 bytes (cap 65,536). Top of the board:
Steakhouse Financial $706.0M, Gauntlet $423.7M, Veda $404.2M.

## Kit requirements (from RULES.txt / requirements API, 2026-11-26)

- Deliverables: public repo URL + full 40-char commit SHA + transcript
  bundle (`.tar.gz`, from the kit CLI `node cli/makefun.mjs bundle`).
  Transcripts are required; the gate needs ≥30% of counted lines
  authored in the uploaded sessions, ≥5 assistant turns with text,
  and the entrypoint authored. Handed-over sessions take no paid place.
- Gate (7 checks, all must pass): dashboard files (index.html + ≥1 .css
  + ≥1 .js, ≤400 files / 4 MiB, no http(s) URLs in attributes/CSS/JS),
  board file (100–4,000 rows, slugs from the snapshot, ranks 1..N,
  implied values non-increasing, farm steps 3–12 strings of 20–600
  chars), coverage (every watchlist slug), screenshots (3–4 PNG/JPEG,
  ≤512 KiB each, long side ≤1440, short side ≥800), dossier matches
  (`buildDossier` output, byte for byte).
- Repo: public, created on/after the competition opened (2026-11-14),
  OSI-approved licence (MIT here), `.makefun/owner.json` with the
  payout wallet unless the repo owner is the account's GitHub login.
- Submission limits: max 5/day, 10 total, Force_Last (latest counts).
- Judging: pairwise AI judge (win rate), dev heats vs 4 fixed house
  dashboards, final heat = Swiss + race + playoff. Prizes in USDC on
  Solana, from escrow; entries are signed `make.fun entry v1`.
- The starter in the kit is a working entry, not a winner. This repo
  was written as its own entry (own model, own farm plans, own
  dashboard); the only copied file is the vendored
  `vendor/makefun-board.ts` library the kit requires for the dossier.

## What is still missing before a real submission

1. **make.fun account + API key** — sign in with Solana (SIWS) and
   mint an `af_…` key (30 days). Not done here.
2. **Wallet signature** — the entry message must be signed by the
   wallet linked to the account. Only the wallet owner can do this;
   no private key or seed phrase was used or stored anywhere in this
   work. The `.makefun/owner.json` wallet is tentative and pending
   TINA's confirmation.
3. **Push this repo to GitHub under `klkj5655`** (public, single
   commit) and submit repo URL + commit SHA + transcript bundle.
4. **Transcript bundle** — bundle the sessions that built this entry
   with the kit CLI; redact personal details with `--redact`.
5. **Final check on submission day** — re-read the live requirements,
   run `node cli/makefun.mjs check`, confirm the board still verifies.
6. **Reality check:** 34,504 entrants by 2026-11-26, leader 96.7%.
   This is an honest, gate-valid entry — not a guaranteed placement.
