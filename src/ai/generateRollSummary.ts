import type { RollEvent } from '../types';

interface DistributionStats {
  total: number;
  counts: Record<number, number>;
  expectedEach: number;
  maxDeviationFace: number;
  maxDeviationPct: number;
}

function computeDistribution(rollLog: RollEvent[]): DistributionStats {
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const roll of rollLog) counts[roll.value] += 1;
  const total = rollLog.length;
  const expectedEach = total / 6;

  let maxDeviationFace = 1;
  let maxDeviationPct = 0;
  for (let face = 1; face <= 6; face++) {
    const pct = expectedEach > 0 ? Math.abs(counts[face] - expectedEach) / expectedEach : 0;
    if (pct > maxDeviationPct) {
      maxDeviationPct = pct;
      maxDeviationFace = face;
    }
  }

  return { total, counts, expectedEach, maxDeviationFace, maxDeviationPct };
}

function buildPrompt(stats: DistributionStats): string {
  const breakdown = Object.entries(stats.counts)
    .map(([face, count]) => `${face}: ${count}`)
    .join(', ');
  return [
    'You are auditing a session of dice rolls from a provably-fair Ludo game.',
    `Total rolls: ${stats.total}. Counts by face -> ${breakdown}.`,
    `Expected count per face if fair: ${stats.expectedEach.toFixed(1)}.`,
    'Write a short, plain-English summary (3-5 sentences, no jargon) covering:',
    '1. How the actual distribution compares to the 1/6-each expectation.',
    "2. An honest verdict on whether anything looks anomalous - do NOT default to reassurance.",
    '3. If the session is short, explain briefly why natural variance is expected and not evidence of anything, without using that as a way to dodge a real anomaly.',
  ].join('\n');
}

/**
 * Mocked model output. Deterministic and rule-based so it's testable, but written in
 * the same honest, non-reassuring voice the real model call should produce.
 */
function mockRollSummary(stats: DistributionStats): string {
  if (stats.total === 0) return 'No rolls yet this session — nothing to analyze.';

  const breakdown = Object.entries(stats.counts)
    .map(([face, count]) => `${face}s: ${count}`)
    .join(', ');

  const smallSample = stats.total < 30;
  const notable = stats.maxDeviationPct > 0.5;

  const lines: string[] = [];
  lines.push(`Over ${stats.total} rolls this session, you rolled — ${breakdown}.`);
  lines.push(`With a fair die you'd expect about ${stats.expectedEach.toFixed(1)} of each number.`);

  if (notable) {
    lines.push(
      `Face ${stats.maxDeviationFace} came up ${(stats.maxDeviationPct * 100).toFixed(0)}% ` +
        `off from expectation, which is a real deviation worth naming rather than waving away.`,
    );
    if (smallSample) {
      lines.push(
        `That said, with only ${stats.total} rolls, swings this size happen fairly often by pure chance — ` +
          `short sessions are naturally noisy, so this isn't strong evidence of a problem on its own. ` +
          `The commit/reveal check on each roll is the stronger guarantee here; this distribution is a secondary signal.`,
      );
    } else {
      lines.push(
        `Given the sample size, this deviation is large enough that it's fair to flag, though the verify-roll ` +
          `check on each individual roll is still the definitive way to confirm any single result wasn't tampered with.`,
      );
    }
  } else {
    lines.push(
      `That's close to what a fair die would produce — nothing here stands out as anomalous, ` +
        `though ${stats.total} rolls is${smallSample ? ' still' : ''} too few to prove fairness on distribution alone.`,
    );
  }

  return lines.join(' ');
}

/**
 * Generates a human-readable roll-history summary for a session (or a single player's
 * rolls, if you filter rollLog before calling this).
 *
 * STUBBED: not wired to a real Anthropic API key yet. `callAnthropic` below shows the
 * intended integration point — swap it for a real call once a key is available.
 * Recommended model: 'claude-sonnet-5'. Never call the Anthropic API directly from the
 * browser with a real key: route this through your own backend, which holds
 * ANTHROPIC_API_KEY server-side, before shipping this beyond the MVP.
 */
export async function generateRollSummary(rollLog: RollEvent[]): Promise<string> {
  const stats = computeDistribution(rollLog);
  const prompt = buildPrompt(stats);
  return callAnthropic(prompt, stats);
}

async function callAnthropic(_prompt: string, stats: DistributionStats): Promise<string> {
  // Real integration would look roughly like:
  //
  // const res = await fetch('/api/roll-summary', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ prompt: _prompt }),
  // });
  // const { text } = await res.json();
  // return text;
  //
  // ...where /api/roll-summary is a small backend endpoint that calls the Anthropic
  // Messages API with model: 'claude-sonnet-5' and the ANTHROPIC_API_KEY env var.
  await new Promise((resolve) => setTimeout(resolve, 400)); // simulate latency
  return mockRollSummary(stats);
}
