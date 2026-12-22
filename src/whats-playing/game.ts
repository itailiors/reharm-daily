/** What's Playing?: pure rules (which puzzle, scoring, saved state, share text). No DOM, no audio. */
import { addDays, isDateKey } from '../lib/dates';
import type { DailyGameRecord } from '../types';

export const GAME_ID = 'whats-playing';
export const GAME_URL = 'https://itailiors.github.io/reharm-daily/whats-playing/';
export const STATE_KEY = 'whats-playing:v1:state';
export const STATS_KEY = 'whats-playing:v1:stats';
/** Puzzle #1. Changing this, or the order of BANK, changes days people have already played. */
export const EPOCH = '2026-12-22';
export const ROUNDS_PER_DAY = 5;
export const CHOICES = 3;
/** Points by how many clues were opened: middle only, + ending, + start, + a few more notes. */
export const WORTH = [4, 3, 2, 1] as const;
export const MAX_SCORE = ROUNDS_PER_DAY * WORTH[0];

/** The part of a sound group the daily pick needs. `gap`: dB from each clip to its nearest lookalike. */
export interface GroupShape {
  id: string;
  notes: ReadonlyArray<{ gap: readonly number[] }>;
}

export interface Round {
  group: number;
  note: number;
  /** Index into the group's three instruments. */
  answer: number;
  /** Order the three buttons are shown in. */
  order: number[];
}

/* ------------------------------------------------------------------ seeded picks */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  const next = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/**
 * Groups for the first `count` rounds ever: whole shuffled decks, one after another, so every group
 * comes round once per deck. At a deck change, a group already used that day is pushed later.
 */
function groupStream(groups: number, count: number): number[] {
  const out: number[] = [];
  for (let deck = 0; out.length < count; deck++) {
    const cards = shuffled(range(groups), 7919 * (deck + 1));
    while (cards.length) {
      const today = out.slice(out.length - (out.length % ROUNDS_PER_DAY));
      const i = Math.max(0, cards.findIndex((c) => !today.includes(c)));
      out.push(cards.splice(i, 1)[0]!);
    }
  }
  return out.slice(0, count);
}

/** How far the answer stands from its nearest lookalike. */
export const gapOf = (r: Round, bank: readonly GroupShape[]): number => bank[r.group]!.notes[r.note]!.gap[r.answer]!;

/** The five rounds of puzzle `no`, easiest first. The same for everyone, and never changes. */
export function roundsFor(no: number, bank: readonly GroupShape[]): Round[] {
  const n = Math.max(1, Math.floor(no));
  const stream = groupStream(bank.length, n * ROUNDS_PER_DAY);
  const from = (n - 1) * ROUNDS_PER_DAY;
  return stream
    .slice(from)
    .map((group, i): Round => {
      const used = stream.slice(0, from + i).filter((g) => g === group).length;
      const notes = bank[group]!.notes.length;
      const all = notes * CHOICES;
      // Every note and answer of a group is used once before any comes back.
      const v = shuffled(range(all), 104729 * (group + 1) + Math.floor(used / all))[used % all]!;
      return { group, note: Math.floor(v / CHOICES), answer: v % CHOICES, order: shuffled(range(CHOICES), 15485863 + n * 31 + i) };
    })
    .sort((a, b) => gapOf(b, bank) - gapOf(a, bank));
}

/* ------------------------------------------------------------------ progress */
export interface RoundPlay {
  /** Clues opened so far, 0 to 3. */
  clue: number;
  heard: boolean;
  /** Chosen instrument index, or null while the round is open. */
  pick: number | null;
}

export interface Play {
  v: 1;
  dateKey: string;
  /** Round on screen; equals ROUNDS_PER_DAY on the results screen. */
  at: number;
  rounds: RoundPlay[];
}

export function newPlay(dateKey: string): Play {
  return { v: 1, dateKey, at: 0, rounds: range(ROUNDS_PER_DAY).map(() => ({ clue: 0, heard: false, pick: null })) };
}

/** Saved progress for `dateKey`, or a fresh start for anything missing, stale or damaged. */
export function parsePlay(raw: unknown, dateKey: string): Play {
  const fresh = newPlay(dateKey);
  if (!raw || typeof raw !== 'object') return fresh;
  const o = raw as Record<string, unknown>;
  if (o.v !== 1 || o.dateKey !== dateKey || !Array.isArray(o.rounds) || o.rounds.length !== ROUNDS_PER_DAY) return fresh;
  const int = (v: unknown, max: number): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : null);
  const rounds: RoundPlay[] = [];
  for (const r of o.rounds as unknown[]) {
    const x = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const clue = int(x.clue, WORTH.length - 1);
    const pick = x.pick === null ? null : int(x.pick, CHOICES - 1);
    if (clue === null || (x.pick !== null && pick === null)) return fresh;
    rounds.push({ clue, heard: x.heard === true, pick });
  }
  const open = rounds.findIndex((r) => r.pick === null);
  const answered = open < 0 ? ROUNDS_PER_DAY : open;
  if (rounds.slice(answered).some((r) => r.pick !== null)) return fresh;
  const at = int(o.at, ROUNDS_PER_DAY) ?? answered;
  return { v: 1, dateKey, at: Math.min(Math.max(at, answered - 1, 0), answered), rounds };
}

export function pointsFor(r: RoundPlay, answer: number): number {
  return r.pick === answer ? WORTH[r.clue]! : 0;
}

export interface Result {
  score: number;
  right: number;
  points: number[];
  finished: boolean;
}

export function resultOf(play: Play, rounds: readonly Round[]): Result {
  const points = play.rounds.map((r, i) => pointsFor(r, rounds[i]!.answer));
  return {
    score: points.reduce((a, b) => a + b, 0),
    right: points.filter((p) => p > 0).length,
    points: points.filter((_, i) => play.rounds[i]!.pick !== null),
    finished: play.rounds.every((r) => r.pick !== null),
  };
}

/* ------------------------------------------------------------------ streak and hub record */
export interface Stats {
  last: string | null;
  streak: number;
  played: number;
  best: number | null;
}

export function parseStats(raw: unknown): Stats {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  return { last: isDateKey(o.last) ? o.last : null, streak: n(o.streak), played: n(o.played), best: typeof o.best === 'number' && Number.isFinite(o.best) ? o.best : null };
}

/** Count today's finish. Safe to call twice for the same day. */
export function finishDay(s: Stats, dateKey: string, score: number): Stats {
  if (s.last === dateKey) return s;
  return {
    last: dateKey,
    streak: s.last === addDays(dateKey, -1) ? s.streak + 1 : 1,
    played: s.played + 1,
    best: s.best === null ? score : Math.max(s.best, score),
  };
}

/** The streak as it stands today: gone once a day was missed. */
export function liveStreak(s: Stats, dateKey: string): number {
  return s.last === dateKey || s.last === addDays(dateKey, -1) ? s.streak : 0;
}

const SQUARE = ['⬛', '🟥', '🟧', '🟨', '🟩'];
export const squares = (points: readonly number[]): string => points.map((p) => SQUARE[p] ?? '⬛').join('');

/** What the hub reads (design/data-contract.md §1). */
export function hubRecord(play: Play, rounds: readonly Round[], no: number, stats: Stats, now: number): DailyGameRecord {
  const r = resultOf(play, rounds);
  const base = { v: 1 as const, gameId: GAME_ID, dateKey: play.dateKey, puzzleNo: no, streak: liveStreak(stats, play.dateKey), bestScore: stats.best, playedCount: stats.played, labMove: null, updatedAt: now };
  if (!r.finished) {
    const label = `Sound ${Math.min(r.points.length + 1, ROUNDS_PER_DAY)} of ${ROUNDS_PER_DAY}`;
    return { ...base, status: 'in_progress', score: null, scoreLabel: label, progressLabel: label };
  }
  return {
    ...base,
    status: 'done',
    score: r.score,
    scoreLabel: `${r.score}/${MAX_SCORE} · ${r.right} of ${ROUNDS_PER_DAY} right`,
    shareText: `🎧 WHAT'S PLAYING?: ${r.score}/${MAX_SCORE} ${squares(r.points)}`,
  };
}

/** Spoiler-free share text: never names an instrument. */
export function shareText(play: Play, rounds: readonly Round[], no: number, streak: number): string {
  const r = resultOf(play, rounds);
  return [
    `🎧 What's playing? #${no}: ${r.score}/${MAX_SCORE}`,
    squares(r.points),
    ...(streak > 1 ? [`🔥 ${streak} days`] : []),
    `Can you tell what's playing? ${GAME_URL}`,
  ].join('\n');
}
