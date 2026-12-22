/** What's Playing?: string renderers. All text is our own; `esc` guards it anyway. */
import { esc, icon } from '../ui/dom';
import type { Clip } from './bank';
import type { SoundGroup } from './bank';
import { MAX_SCORE, ROUNDS_PER_DAY, WORTH, type Play, type Result, type Round } from './game';
import { LINES } from './lines';

const BARS = 56;
/** Where the middle sits on the drawing: the same place for every sound, so it gives nothing away. */
const CUT = [0.26, 0.6] as const;

const wave = (c: Clip, f: number): number => Number(c.wave[Math.min(99, Math.max(0, Math.floor(f * 100)))] ?? 0) / 9;

/** Position on the drawing (0 to 1) for a position inside the full note. */
export function toDrawing(c: Clip, f: number): number {
  if (f < c.a) return (f / c.a) * CUT[0];
  if (f < c.b) return CUT[0] + ((f - c.a) / (c.b - c.a)) * (CUT[1] - CUT[0]);
  return CUT[1] + ((f - c.b) / (1 - c.b)) * (1 - CUT[1]);
}

function fromDrawing(c: Clip, x: number): number {
  if (x < CUT[0]) return (x / CUT[0]) * c.a;
  if (x < CUT[1]) return c.a + ((x - CUT[0]) / (CUT[1] - CUT[0])) * (c.b - c.a);
  return c.b + ((x - CUT[1]) / (1 - CUT[1])) * (1 - c.b);
}

/** The sound as bars, with inked-out blocks over whatever is still missing. */
export function tapeSVG(c: Clip, clue: number, done: boolean): string {
  const W = 400;
  const H = 104;
  const end = done || clue > 0;
  const start = done || clue > 1;
  const extra = done || clue > 2;
  const plain = !start && !end;
  const bars = Array.from({ length: BARS }, (_, i) => {
    const x = (i + 0.5) / BARS;
    const part = x < CUT[0] ? 0 : x < CUT[1] ? 1 : 2;
    // With both ends missing the middle is drawn level: its shape would be a hint.
    const v = part === 1 && plain ? 0.62 + 0.16 * Math.sin(i * 1.9) : wave(c, fromDrawing(c, x));
    const h = Math.max(4, v * (H - 10));
    return `<rect class="wp-bar" x="${((i * W) / BARS + 1).toFixed(1)}" y="${((H - h) / 2).toFixed(1)}" width="${(W / BARS - 2.4).toFixed(1)}" height="${h.toFixed(1)}" rx="2"/>`;
  }).join('');
  const l = CUT[0] * W;
  const r = CUT[1] * W;
  const ink = (id: string, d: string, tx: number, ty: number, label: string[], off: boolean) =>
    `<g class="wp-ink${off ? ' is-off' : ''}" data-ink="${id}"><path d="${d}"/>${label
      .map((t, i) => `<text x="${tx}" y="${ty + i * 20}" text-anchor="middle">${t}</text>`)
      .join('')}</g>`;
  const dots = [4, -5, 7, 0, 9, -8, 3, -4, 8]
    .map((dy, i) => `<ellipse class="wp-bar" cx="${24 + i * 44}" cy="${132 + dy}" rx="9" ry="6.5" transform="rotate(-18 ${24 + i * 44} ${132 + dy})"/>`)
    .join('');
  const label = `Start ${start ? 'shown' : 'missing'}, ending ${end ? 'shown' : 'missing'}, extra notes ${extra ? 'shown' : 'missing'}.`;
  return `<svg class="wp-svg" viewBox="0 0 400 154" role="img" aria-label="${label}">${bars}
    ${ink('start', `M1 5L${l - 3} 1L${l - 1} ${H - 4}L4 ${H - 1}Z`, l / 2, H / 2 - 4, ['start', 'missing'], start)}
    ${ink('end', `M${r + 3} 2L${W - 1} 5L${W - 3} ${H - 1}L${r + 1} ${H - 4}Z`, (r + W) / 2, H / 2 - 4, ['ending', 'missing'], end)}
    <g>${extra ? dots : ''}</g>
    ${ink('extra', 'M2 117L398 114L396 148L4 151Z', W / 2, 139, ['a few more notes, missing'], extra)}
  </svg>`;
}

const NEXT_CLUE = ['Give me the ending', 'Give me the start', 'Give me a few more notes'];

export interface Screen {
  no: number;
  play: Play;
  rounds: Round[];
  bank: readonly SoundGroup[];
  result: Result;
  streak: number;
  storageBlocked: boolean;
}

function header(s: Screen): string {
  const boxes = Array.from({ length: ROUNDS_PER_DAY }, (_, i) => {
    const p = s.result.points[i];
    const state = p === undefined ? (i === s.play.at ? 'now' : 'todo') : p ? 'hit' : 'miss';
    const text = p === undefined ? String(i + 1) : p ? `+${p}` : '0';
    const aria = p === undefined ? `Sound ${i + 1}${state === 'now' ? ', playing now' : ''}` : `Sound ${i + 1}: ${p} points`;
    return `<li data-state="${state}" aria-label="${aria}">${text}</li>`;
  }).join('');
  return `<nav class="wp-strip" aria-label="Reharm Daily"><a href="../">${icon('arrow-left')}<span>Reharm Daily</span></a><span>No. ${s.no}</span></nav>
    <header class="wp-head"><h1>What’s playing?</h1><ol class="wp-boxes">${boxes}</ol></header>`;
}

export function roundHTML(s: Screen): string {
  const round = s.rounds[s.play.at]!;
  const r = s.play.rounds[s.play.at]!;
  const g = s.bank[round.group]!;
  const clip = g.notes[round.note]!.clips[round.answer]!;
  const done = r.pick !== null;
  const win = r.pick === round.answer;
  const name = g.names[round.answer]!;
  const first = s.play.at === 0;

  const clueBtn = !done && r.heard && r.clue < 3
    ? `<button class="wp-clue" type="button" data-do="clue"><span>${NEXT_CLUE[r.clue]}</span><small>then worth ${WORTH[r.clue + 1]}</small></button>`
    : '';
  const verdict = done
    ? `<div class="wp-verdict" data-win="${win}"><p class="wp-stamp">${win ? `Right, +${WORTH[r.clue]}` : 'Not this time'}</p><h2>${win ? esc(name) : `It was the ${esc(lower(name))}`}</h2><p>${esc(LINES[name] ?? '')}</p></div>`
    : `<p class="wp-hint" id="wp-hint">${r.heard ? 'Which one is it? You get one guess.' : first ? 'Part of each sound is missing. The sooner you guess it, the more it’s worth.' : 'Ready for the next one?'}</p>`;
  const choices = round.order
    .map((k) => {
      const n = esc(g.names[k]!);
      if (!done) return `<button class="wp-choice" type="button" data-pick="${k}"${r.heard ? '' : ' disabled'}>${n}</button>`;
      const tag = k === round.answer ? 'answer' : k === r.pick ? 'guess' : '';
      return `<button class="wp-choice" type="button" data-hear="${k}" data-tag="${tag}"><span>${n}${tag ? `<em>${tag === 'answer' ? 'the answer' : 'your guess'}</em>` : ''}</span><small>${icon('play')}Compare</small></button>`;
    })
    .join('');
  const last = s.play.at === ROUNDS_PER_DAY - 1;
  return `${header(s)}
    <section class="wp-tape" aria-label="Sound ${s.play.at + 1} of ${ROUNDS_PER_DAY}">
      <p class="wp-worth">${done ? `${s.result.score} ${s.result.score === 1 ? 'point' : 'points'} so far` : `Worth <b>${WORTH[r.clue]}</b>`}</p>
      ${tapeSVG(clip, r.clue, done)}
      <button class="wp-play" type="button" data-do="play">${icon('play', 'ico')}<span>${r.heard ? 'Play again' : 'Play the sound'}</span></button>
      ${clueBtn}
    </section>
    ${verdict}
    <div class="wp-choices" role="group" aria-label="${done ? 'Hear all three' : 'Your guess'}">${choices}</div>
    ${done ? `<button class="wp-play wp-next" type="button" data-do="next"><span>${last ? 'See your score' : 'Next sound'}</span>${icon('arrow-right', 'ico')}</button>` : ''}
    ${!done && first && !r.heard ? '<p class="wp-small">Turn your sound on. You don’t need to read music.</p>' : ''}`;
}

/** Names inside a sentence: lower case, except the two that carry a country. */
export function lower(name: string): string {
  return /^(English|French|Dan)\b/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

function praise(score: number): string {
  if (score === MAX_SCORE) return 'Perfect. You didn’t need a single clue.';
  if (score >= 15) return 'Very good ears.';
  if (score >= 9) return 'They fooled you a little.';
  if (score >= 1) return 'They fooled you. That’s what they’re for.';
  return 'Every one of them got you.';
}

export function resultsHTML(s: Screen, next: { name: string; url: string; blurb: string } | null, countdown: string, copied: boolean): string {
  const rows = s.rounds
    .map((round, i) => {
      const g = s.bank[round.group]!;
      const p = s.result.points[i] ?? 0;
      const pick = s.play.rounds[i]!.pick;
      const wrong = pick !== null && pick !== round.answer ? `<em>you said ${esc(lower(g.names[pick]!))}</em>` : '';
      return `<li><button type="button" data-replay="${i}" aria-label="Hear ${esc(g.names[round.answer]!)}">${icon('play')}</button><span>${esc(g.names[round.answer]!)}${wrong}</span><b data-win="${p > 0}">${p ? `+${p}` : '0'}</b></li>`;
    })
    .join('');
  return `${header(s)}
    <section class="wp-score"><p class="wp-big">${s.result.score}<span>out of ${MAX_SCORE}</span></p><p>${praise(s.result.score)}</p></section>
    <button class="wp-play" type="button" data-do="share">${icon(copied ? 'check' : 'share', 'ico')}<span>${copied ? 'Copied. Paste it anywhere.' : 'Send your score to a friend'}</span></button>
    <textarea class="wp-fallback" id="wp-fallback" readonly hidden aria-label="Your score as text"></textarea>
    <ul class="wp-list">${rows}</ul>
    <p class="wp-meta">${s.streak > 1 ? `<b>${s.streak} days in a row.</b> ` : ''}New sounds in <span data-countdown>${countdown}</span></p>
    ${s.storageBlocked ? '<p class="wp-small">This browser blocks saving, so your streak won’t be kept.</p>' : ''}
    ${next ? `<a class="wp-more" href="${esc(next.url)}"><span><b>${esc(next.name)}</b>${esc(next.blurb)}</span>${icon('arrow-right', 'ico')}</a>` : ''}
    <p class="wp-small">Sounds: Philharmonia Orchestra, VCSL and VSCO 2 Community Edition.</p>`;
}
