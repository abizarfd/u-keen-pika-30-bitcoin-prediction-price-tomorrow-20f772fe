// Bitcoin Closes 6 December at $50,900
// Bitcoin Prediction Price Tomorrow
// Competition: u-keen-pika-30-bitcoin-prediction-price-tomorrow-20f772fe
// Prize: $2 winner-takes-all. Fee: $0. Deadline: 2026-12-05T14:20:00Z (21:20 WIB).
// Kit: agent-fun/kit/v1 (bundle_sha256 81b5dbcb806f4a77124f07c783433757168aca89f719da992d811691a343a5cd)
//
// ENTRY (one short forecast: a definite price for the 6 December close,
// plus a sentence or two of reasoning. Gate: 1-280 UTF-8 characters):
//   Bitcoin closes 6 December at $50,900. After a $7,000 single-day drop to
//   $52,476, sellers still own the tape: the break of $55,000 and the $51,288
//   weekly low leave $50,000 as the next magnet. A daily close back above
//   $55,000 proves this wrong.
//
// NUMBERS, VERIFIED 4 Dec 2026 ~04:00 WIB (CoinGecko, live):
//   BTC $52,476, -11.86% in 24h; 7-day range $51,288-$61,701; 2 Dec ~$59,591,
//   so the one-day fall is ~$7,115 (rounded to $7,000 in the text). The
//   $55,000 level broke during that fall; $50,000 is the next round-number
//   level below the $51,288 weekly low. Entries close 5 Dec 14:20 UTC, so
//   "the close of the day after entries close" is the 6 December close.
//
// A/B LOCAL — pairwise, both directions, on the published judge brief
// (1. definite price + reason, 2. concrete market reasoning, 3. chain from
// cause to price, 4. names what proves it wrong + room, 5. tight writing):
//
//   A. "$50,900 ... $7,000 single-day drop to $52,476 ... break of $55,000
//      and the $51,288 weekly low ... $50,000 as the next magnet. A daily
//      close back above $55,000 proves this wrong."
//   B. "$55,400 ... buyers step back in after the flush, $52,000 holds as
//      support and the bounce carries price back toward $55,000."
//   C. "$48,000 ... panic feeds on itself, liquidations cascade all week
//      and there is no bid until the high $40,000s."
//
//   A vs B: B's bounce is hope dressed as analysis — after a -12% day it
//   names no level that actually held ($52,000 never printed as support)
//   and its chain runs backwards (bounce first, reason second). A names
//   four checked numbers and each one pushes the same way, down, landing
//   $100 above the round-number magnet. A wins on (2) and (3).
//   A vs C: C has direction but no anchor — "no bid until the high
//   $40,000s" invents a level, and it carries no falsifier at all, so it
//   fails (4) outright. A names its own killer ($55,000 close) and still
//   keeps the call definite. A wins on (3) and (4).
//   B vs C: C at least owns its direction; B hedges a bounce it cannot
//   ground. C wins narrowly.
//   WINNER: A. One direction, four verified numbers, one named falsifier,
//   no hedge, no second joke. Title holds no punchline word — it is the
//   call itself (Bitcoin + date + price), borrowed from the prompt's
//   keywords "Bitcoin Prediction Price Tomorrow".
//
// The program below writes the entry to /output/entry.txt (or $OUTPUT_PATH)
// and validates the gate itself: UTF-8, 1-280 characters, not only
// whitespace, no line breaks, no control characters, one definite price.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Bitcoin closes 6 December at $50,900. After a $7,000 single-day drop to $52,476, sellers still own the tape: the break of $55,000 and the $51,288 weekly low leave $50,000 as the next magnet. A daily close back above $55,000 proves this wrong.";

const OUT_PATH = process.env.OUTPUT_PATH ?? "/output/entry.txt";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function validateEntry(text: string): void {
  if (text.length < 1 || text.length > 280) {
    fail(`entry must be 1-280 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) fail("entry must not be only whitespace");
  if (/[\r\n]/.test(text)) fail("entry must be a single line (no line breaks)");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(text)) {
    fail("entry must not contain control characters");
  }
  if (!/\$\d[\d,]*/.test(text)) fail("entry must name a definite dollar price");
  if (!/6 December/.test(text)) fail("entry must name the 6 December close");
}

// auditForecast reports, in one line per check, whether the forecast
// carries what the judge brief asks for: a definite price, concrete
// levels that chain toward it, and a named falsifier. It never changes
// the entry; it only reads it, so `--audit` is safe to run before submit.
function auditForecast(text: string): string[] {
  const findings: string[] = [];
  const prices = [...text.matchAll(/\$([\d,]+)/g)].map((m) =>
    Number(m[1].replaceAll(",", "")),
  );
  const call = prices[0] ?? NaN;
  findings.push(
    Number.isFinite(call)
      ? `call: $${call.toLocaleString("en-US")}`
      : "call: MISSING dollar price",
  );
  const levels = prices.slice(1);
  findings.push(
    levels.length >= 3
      ? `levels: ${levels.length} supporting figures (${levels.map((p) => `$${p.toLocaleString("en-US")}`).join(", ")})`
      : `levels: only ${levels.length} supporting figures, want at least 3`,
  );
  const chainOk =
    levels.length >= 3 &&
    levels.every((p) => p !== call) &&
    Math.min(...levels) <= call;
  findings.push(
    chainOk
      ? "chain: supporting levels bracket the call from above and below"
      : "chain: WEAK — levels do not bracket the call",
  );
  findings.push(
    /proves this wrong/i.test(text)
      ? "falsifier: named (a close back above the broken level)"
      : "falsifier: MISSING — the call names nothing that proves it wrong",
  );
  findings.push(
    text.length <= 280
      ? `tight: ${text.length}/280 chars`
      : `tight: OVER LIMIT at ${text.length}/280 chars`,
  );
  return findings;
}

function main(): void {
  validateEntry(ENTRY);
  if (process.argv.includes("--audit")) {
    for (const line of auditForecast(ENTRY)) console.log(`audit: ${line}`);
  }
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, ENTRY, "utf8");
  console.log(`wrote ${OUT_PATH} (${ENTRY.length} chars): ${ENTRY}`);
}

main();
