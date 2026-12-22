import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/data/games';
import { parseGameRecord } from '../src/lib/records';
import { compactScore, shareRow } from '../src/lib/share';
import { BANK } from '../src/whats-playing/bank';
import {
  EPOCH, GAME_ID, ROUNDS_PER_DAY,
  finishDay, gapOf, hubRecord, liveStreak, newPlay, parsePlay, parseStats, resultOf, roundsFor, shareText,
  type Play, type Round,
} from '../src/whats-playing/game';
import { LINES } from '../src/whats-playing/lines';
import { clipUrl, cueFor } from '../src/whats-playing/player';
import { lower, tapeSVG, toDrawing } from '../src/whats-playing/view';

const key = (r: Round): string => `${BANK[r.group]!.id}-${r.note}${r.answer}`;
const DAY = '2026-12-22';

function finished(rounds: Round[], clues: number[], right: boolean[]): Play {
  const p = newPlay(DAY);
  p.rounds = rounds.map((r, i) => ({ clue: clues[i]!, heard: true, pick: right[i] ? r.answer : (r.answer + 1) % 3 }));
  p.at = ROUNDS_PER_DAY;
  return p;
}

describe('sound bank', () => {
  it('has a file for every clip and every last clue', () => {
    for (const g of BANK) {
      for (let k = 0; k < 3; k++) {
        const names = [`${g.id}-p${k}`, ...g.notes.map((_, j) => `${g.id}-${j}${k}`)];
        for (const n of names) expect(clipUrl(n), n).toBeTruthy();
      }
    }
  });

  it('explains every instrument and never offers the same name twice in a round', () => {
    for (const g of BANK) {
      expect(new Set(g.names).size).toBe(3);
      for (const n of g.names) expect(LINES[n], n).toBeTruthy();
    }
    const used = new Set(BANK.flatMap((g) => g.names));
    expect(Object.keys(LINES).filter((n) => !used.has(n))).toEqual([]);
  });

  it('cuts the middle out of the note itself', () => {
    for (const c of BANK.flatMap((g) => g.notes.flatMap((n) => n.clips))) {
      expect(c.wave).toMatch(/^\d{100}$/);
      expect(c.a).toBeGreaterThan(0);
      expect(c.b).toBeGreaterThan(c.a);
      expect(c.b).toBeLessThan(1);
      expect(Math.abs((c.b - c.a) * c.full - c.mid)).toBeLessThan(0.02);
    }
  });
});

describe('daily puzzle', () => {
  it('never changes a published day', () => {
    // If this fails, days people already played have changed. Do not update it for a live game.
    expect([1, 2, 3, 30].map((n) => roundsFor(n, BANK).map(key).join(' '))).toMatchInlineSnapshot(`
      [
        "pianos-10 air-02 glass-11 sections-12 slide-21",
        "twang-21 bright-10 hollow-12 keys-11 odd-22",
        "mute-20 reeds-22 deep-21 plucked-11 bars-10",
        "pianos-01 bright-11 chimes-00 keys-00 reeds-00",
      ]
    `);
  });

  it('gives five different groups a day, easiest first', () => {
    for (let n = 1; n <= 200; n++) {
      const r = roundsFor(n, BANK);
      expect(r).toHaveLength(ROUNDS_PER_DAY);
      expect(new Set(r.map((x) => x.group)).size).toBe(ROUNDS_PER_DAY);
      const gaps = r.map((x) => gapOf(x, BANK));
      expect(gaps).toEqual([...gaps].sort((a, b) => b - a));
      for (const x of r) expect([...x.order].sort()).toEqual([0, 1, 2]);
    }
  });

  it('repeats no sound for the first 28 days', () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 28; n++) for (const r of roundsFor(n, BANK)) {
      expect(seen.has(key(r)), `day ${n}: ${key(r)}`).toBe(false);
      seen.add(key(r));
    }
  });

  it('spreads answers over all three instruments and all three buttons', () => {
    const answers = [0, 0, 0];
    const places = [0, 0, 0];
    for (let n = 1; n <= 200; n++) for (const r of roundsFor(n, BANK)) {
      answers[r.answer]!++;
      places[r.order.indexOf(r.answer)]!++;
    }
    for (const c of [...answers, ...places]) expect(c).toBeGreaterThan(270);
  });
});

describe('scoring and progress', () => {
  const rounds = roundsFor(1, BANK);

  it('scores 4, 3, 2, 1 by clues opened and 0 for a wrong guess', () => {
    const p = finished(rounds, [0, 1, 2, 3, 0], [true, true, true, true, false]);
    expect(resultOf(p, rounds)).toEqual({ score: 10, right: 4, points: [4, 3, 2, 1, 0], finished: true });
  });

  it('resumes a saved day and drops stale or damaged saves', () => {
    const p = newPlay(DAY);
    p.rounds[0] = { clue: 1, heard: true, pick: 2 };
    p.at = 1;
    expect(parsePlay(JSON.parse(JSON.stringify(p)), DAY)).toEqual(p);
    expect(parsePlay(p, '2026-12-23')).toEqual(newPlay('2026-12-23'));
    for (const bad of [null, 'x', { ...p, rounds: [] }, { ...p, rounds: p.rounds.map(() => ({ clue: 9 })) }]) expect(parsePlay(bad, DAY)).toEqual(newPlay(DAY));
    // A later answer cannot be saved before an earlier one.
    const skip = newPlay(DAY);
    skip.rounds[3] = { clue: 0, heard: true, pick: 1 };
    expect(parsePlay(skip, DAY)).toEqual(newPlay(DAY));
    expect(parsePlay({ ...p, at: 5 }, DAY).at).toBe(1);
  });

  it('counts a streak once a day and drops it after a missed day', () => {
    let s = finishDay(parseStats(null), '2026-12-22', 12);
    s = finishDay(s, '2026-12-22', 20);
    expect(s).toEqual({ last: '2026-12-22', streak: 1, played: 1, best: 12 });
    s = finishDay(s, '2026-12-23', 9);
    expect(s).toEqual({ last: '2026-12-23', streak: 2, played: 2, best: 12 });
    expect(liveStreak(s, '2026-12-24')).toBe(2);
    expect(liveStreak(s, '2026-12-25')).toBe(0);
    expect(finishDay(s, '2026-12-26', 3).streak).toBe(1);
  });
});

describe('hub and sharing', () => {
  const rounds = roundsFor(1, BANK);
  const p = finished(rounds, [0, 1, 2, 3, 0], [true, true, true, true, false]);
  const stats = { last: DAY, streak: 3, played: 3, best: 14 };

  it('writes a record the hub accepts', () => {
    const rec = parseGameRecord(JSON.parse(JSON.stringify(hubRecord(p, rounds, 1, stats, 1))), GAME_ID)!;
    expect(rec).toMatchObject({ status: 'done', score: 10, puzzleNo: 1, streak: 3, scoreLabel: '10/20 · 4 of 5 right' });
    expect(compactScore(rec)).toBe('10');
    expect(shareRow({ name: "WHAT'S PLAYING?", shareEmoji: '🎧', record: rec })).toBe("🎧 WHAT'S PLAYING?: 10/20 🟩🟨🟧🟥⬛");
    const mid = parseGameRecord(hubRecord({ ...newPlay(DAY), at: 0 }, rounds, 1, stats, 1), GAME_ID)!;
    expect(mid).toMatchObject({ status: 'in_progress', score: null, progressLabel: 'Sound 1 of 5' });
  });

  it('is listed first on the hub, with the same start date', () => {
    expect(CATALOG.games[0]).toMatchObject({ id: GAME_ID, status: 'live', epoch: EPOCH });
  });

  it('shares without naming an instrument', () => {
    const t = shareText(p, rounds, 1, 3);
    expect(t).toBe("🎧 What's playing? #1: 10/20\n🟩🟨🟧🟥⬛\n🔥 3 days\nCan you tell what's playing? https://itailiors.github.io/reharm-daily/whats-playing/");
    for (const g of BANK) for (const n of g.names) expect(t.toLowerCase()).not.toContain(n.toLowerCase());
  });
});

describe('drawing and sound slices', () => {
  const c = BANK[0]!.notes[0]!.clips[0]!;

  it('shows the same bars for every sound while both ends are missing', () => {
    const bars = (svg: string) => svg.match(/<rect[^>]*>/g)!.slice(15, 33).join('');
    const all = BANK.flatMap((g) => g.notes.flatMap((n) => n.clips.map((x) => bars(tapeSVG(x, 0, false)))));
    expect(new Set(all).size).toBe(1);
  });

  it('maps the note onto the drawing in order', () => {
    const xs = [0, c.a, (c.a + c.b) / 2, c.b, 1].map((f) => toDrawing(c, f));
    expect(xs[0]).toBe(0);
    expect(xs[4]).toBeCloseTo(1);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('plays each clue from the right place in the file', () => {
    expect(cueFor('mid', 'f', 'p', c, 2)).toMatchObject({ file: 'f', from: 0, length: c.mid });
    expect(cueFor('full', 'f', 'p', c, 2).from).toBeCloseTo(c.mid + 0.25);
    const end = cueFor('end', 'f', 'p', c, 2);
    expect(end.from + end.length).toBeCloseTo(c.mid + 0.25 + c.full);
    expect(cueFor('phrase', 'f', 'p', c, 2)).toMatchObject({ file: 'p', from: 0, length: 2 });
  });

  it('keeps country names capitalised inside a sentence', () => {
    expect(['French horn', 'Harp', 'English horn', 'Dan tranh'].map(lower)).toEqual(['French horn', 'harp', 'English horn', 'Dan tranh']);
  });
});
