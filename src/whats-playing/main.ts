import '../../design/tokens.css';
import './style.css';
import spriteSvg from '../../assets/icons/sprite.svg?raw';

import { CATALOG } from '../data/games';
import { loadGoatCounter } from '../lib/analytics';
import { formatCountdown, getLocalDateKey, isDateKey, localPuzzleNumber, msUntilLocalMidnight } from '../lib/dates';
import { loadPrefs } from '../lib/prefs';
import { gameKey, readGameRecord } from '../lib/records';
import { SafeStorage } from '../lib/storage';
import { $, prefersReducedMotion } from '../ui/dom';
import { BANK } from './bank';
import {
  EPOCH, GAME_ID, ROUNDS_PER_DAY, STATE_KEY, STATS_KEY,
  finishDay, hubRecord, liveStreak, newPlay, parsePlay, parseStats, resultOf, roundsFor, shareText,
  type Play, type Round, type Stats,
} from './game';
import { Player, cueFor, type Cue, type Part } from './player';
import { resultsHTML, roundHTML, toDrawing, type Screen } from './view';

const store = SafeStorage.browser();
const player = new Player();
const app = $('app');

let dateKey = '';
let no = 1;
let rounds: Round[] = [];
let play: Play = newPlay('');
let stats: Stats = parseStats(null);
let copied = false;

/** Local dev only: ?date=YYYY-MM-DD opens another day. */
function today(): Date {
  const d = import.meta.env.DEV ? new URLSearchParams(location.search).get('date') : null;
  if (!isDateKey(d)) return new Date();
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, day, 12);
}

/* ------------------------------------------------------------------ state */
function load(): void {
  const now = today();
  dateKey = getLocalDateKey(now);
  no = localPuzzleNumber(now, EPOCH);
  rounds = roundsFor(no, BANK);
  play = parsePlay(store.getJSON(STATE_KEY), dateKey);
  stats = parseStats(store.getJSON(STATS_KEY));
  copied = false;
}

function save(): void {
  store.setJSON(STATE_KEY, play);
  const r = resultOf(play, rounds);
  if (r.finished) {
    stats = finishDay(stats, dateKey, r.score);
    store.setJSON(STATS_KEY, stats);
  }
  store.setJSON(gameKey(GAME_ID), hubRecord(play, rounds, no, stats, Date.now()));
}

/* ------------------------------------------------------------------ sound */
const fileOf = (r: Round, k: number): string => `${BANK[r.group]!.id}-${r.note}${k}`;
const phraseOf = (r: Round, k: number): string => `${BANK[r.group]!.id}-p${k}`;

function cues(r: Round, k: number, parts: Part[]): Cue[] {
  const g = BANK[r.group]!;
  return parts.map((p) => cueFor(p, fileOf(r, k), phraseOf(r, k), g.notes[r.note]!.clips[k]!, g.phrase[k]!));
}

const PARTS: Part[][] = [['mid'], ['end'], ['full'], ['full', 'phrase']];

function preload(i: number): void {
  const r = rounds[i];
  if (r) player.preload([fileOf(r, r.answer), phraseOf(r, r.answer)]);
}

let frame = 0;
function clearHead(): void {
  cancelAnimationFrame(frame);
  document.querySelectorAll('.wp-bar.is-on').forEach((b) => b.classList.remove('is-on'));
}

/** Light the bars up to the point being played. */
function sweep(r: Round, part: Part, progress: () => number): void {
  clearHead();
  const c = BANK[r.group]!.notes[r.note]!.clips[r.answer]!;
  const bars = [...document.querySelectorAll<SVGElement>('rect.wp-bar')];
  const dots = [...document.querySelectorAll<SVGElement>('ellipse.wp-bar')];
  const [from, to] = part === 'mid' ? [c.a, c.b] : part === 'end' ? [c.a, 1] : [0, 1];
  const tick = (): void => {
    const p = progress();
    if (part === 'phrase') dots.forEach((d, i) => d.classList.toggle('is-on', p > 0 && i <= p * dots.length));
    else {
      const lo = toDrawing(c, from) * bars.length;
      const hi = toDrawing(c, from + (to - from) * p) * bars.length;
      bars.forEach((b, i) => b.classList.toggle('is-on', p > 0 && i + 0.5 >= lo && i <= hi));
    }
    if (p < 1) frame = requestAnimationFrame(tick);
  };
  tick();
}

async function sound(r: Round, k: number, parts: Part[], draw: boolean): Promise<void> {
  clearHead();
  try {
    const whole = await player.play(cues(r, k, parts), draw ? (part, progress) => sweep(r, part, progress) : undefined);
    if (whole) clearHead();
  } catch {
    clearHead();
    toast(navigator.onLine === false ? 'You’re offline, so this sound can’t load yet.' : 'That sound didn’t load. Tap Play to try again.');
  }
}

function hush(): void {
  player.stop();
  clearHead();
}

/* ------------------------------------------------------------------ screen */
let toastTimer = 0;
function toast(msg: string): void {
  const t = $('toast');
  t.textContent = msg;
  t.dataset.visible = 'true';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.dataset.visible = 'false'), 3200);
}

/** The next unplayed puzzle on today's sheet. MEND first: it is the other one you play by ear. */
function nextGame(): { name: string; url: string; blurb: string } | null {
  const open = CATALOG.games.filter((g) => {
    if (g.status !== 'live' || g.id === GAME_ID || !g.url) return false;
    const rec = readGameRecord(store, g.id);
    return !(rec?.dateKey === dateKey && rec.status === 'done');
  });
  const g = open.find((x) => x.id === 'mend') ?? open[0];
  return g ? { name: g.name, url: g.url!, blurb: g.pitch } : { name: 'Reharm Daily', url: '../?open=share', blurb: 'Every puzzle is done. Share today’s sheet.' };
}

function render(focus?: string): void {
  const s: Screen = { no, play, rounds, bank: BANK, result: resultOf(play, rounds), streak: liveStreak(stats, dateKey), storageBlocked: store.blocked };
  app.innerHTML = play.at >= ROUNDS_PER_DAY ? resultsHTML(s, nextGame(), formatCountdown(msUntilLocalMidnight()), copied) : roundHTML(s);
  if (focus) app.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
}

function say(msg: string): void {
  $('live').textContent = msg;
}

/* ------------------------------------------------------------------ actions */
let busy = false;

function openClue(): void {
  const r = play.rounds[play.at]!;
  if (busy || r.pick !== null || r.clue > 2) return;
  hush();
  r.clue++;
  save();
  const round = rounds[play.at]!;
  const after = (): void => {
    busy = false;
    render('[data-do="play"]');
    say(`${['', 'Ending', 'Start', 'A few more notes'][r.clue]} added.`);
    void sound(round, round.answer, r.clue === 3 ? ['phrase'] : PARTS[r.clue]!, true);
  };
  // Start the audio inside this tap; Safari ignores a start that comes later.
  player.stop();
  const ink = app.querySelector(`[data-ink="${['', 'end', 'start', 'extra'][r.clue]}"]`);
  if (!ink || prefersReducedMotion()) return after();
  busy = true;
  ink.classList.add('is-off');
  window.setTimeout(after, 260);
}

function guess(k: number): void {
  const r = play.rounds[play.at]!;
  if (busy || r.pick !== null || !r.heard) return;
  r.pick = k;
  save();
  const round = rounds[play.at]!;
  render('[data-do="next"]');
  const name = BANK[round.group]!.names[round.answer]!;
  say(k === round.answer ? `Right. ${name}.` : `No. It was the ${name}.`);
  preload(play.at + 1);
  for (let i = 0; i < 3; i++) player.preload([fileOf(round, i), phraseOf(round, i)]);
  void sound(round, round.answer, ['full', 'phrase'], true);
}

async function share(): Promise<void> {
  const text = shareText(play, rounds, no, liveStreak(stats, dateKey));
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
    render('[data-do="share"]');
    window.setTimeout(() => {
      copied = false;
      if (play.at >= ROUNDS_PER_DAY) render();
    }, 2600);
  } catch {
    const box = $('wp-fallback') as HTMLTextAreaElement;
    box.hidden = false;
    box.value = text;
    box.focus();
    box.select();
    toast('Copy the text in the box to share it.');
  }
}

app.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  const round = rounds[play.at];
  const r = play.rounds[play.at];
  if (d.do === 'play' && round && r) {
    if (!r.heard) {
      r.heard = true;
      save();
      render('[data-do="play"]');
    }
    void sound(round, round.answer, r.pick !== null ? ['full', 'phrase'] : PARTS[r.clue]!, true);
  } else if (d.do === 'clue') openClue();
  else if (d.do === 'next') {
    hush();
    play.at++;
    save();
    render(play.at >= ROUNDS_PER_DAY ? '[data-do="share"]' : '[data-do="play"]');
    window.scrollTo(0, 0);
    preload(play.at);
  } else if (d.do === 'share') void share();
  else if (d.pick !== undefined) guess(Number(d.pick));
  else if (d.hear !== undefined && round) void sound(round, Number(d.hear), ['full', 'phrase'], Number(d.hear) === round.answer);
  else if (d.replay !== undefined) {
    const x = rounds[Number(d.replay)]!;
    void sound(x, x.answer, ['full', 'phrase'], false);
  }
});

/* ------------------------------------------------------------------ boot */
function boot(): void {
  const host = $('sprite-host');
  host.innerHTML = spriteSvg;
  const prefs = loadPrefs(store);
  if (prefs.theme !== 'system') document.documentElement.dataset.theme = prefs.theme;
  load();
  render();
  preload(Math.min(play.at, ROUNDS_PER_DAY - 1));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hush();
    else if (!import.meta.env.DEV && getLocalDateKey() !== dateKey) {
      load();
      render();
      preload(0);
    }
  });
  window.setInterval(() => {
    const n = document.querySelector('[data-countdown]');
    if (!n) return;
    if (!import.meta.env.DEV && getLocalDateKey() !== dateKey) {
      load();
      render();
    } else n.textContent = formatCountdown(msUntilLocalMidnight());
  }, 1000);
  loadGoatCounter();
}

boot();
