/** Plays slices of the puzzle's sound files. The AudioContext starts inside the first tap. */
import { GAP, type Clip } from './bank';

const FILES = import.meta.glob('../../assets/whats-playing/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const clipUrl = (name: string): string | undefined => FILES[`../../assets/whats-playing/${name}.mp3`];

export type Part = 'mid' | 'end' | 'full' | 'phrase';
export interface Cue {
  part: Part;
  /** File name without extension. */
  file: string;
  from: number;
  length: number;
}

export function cueFor(part: Part, file: string, phraseFile: string, clip: Clip, phraseLength: number): Cue {
  const start = clip.mid + GAP;
  if (part === 'phrase') return { part, file: phraseFile, from: 0, length: phraseLength };
  if (part === 'mid') return { part, file, from: 0, length: clip.mid };
  if (part === 'end') return { part, file, from: start + clip.a * clip.full, length: (1 - clip.a) * clip.full };
  return { part, file, from: start, length: clip.full };
}

/** MP3 decoders may add a little silence in front; the gap between slices leaves room for it. */
const SLACK = 0.06;

export class Player {
  private ctx: AudioContext | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  private readonly bytes = new Map<string, Promise<ArrayBuffer>>();
  private turn = 0;
  private src: AudioBufferSourceNode | null = null;

  /** Download ahead of the tap, so Play answers at once. */
  preload(names: string[]): void {
    for (const n of names) void this.fetchBytes(n).catch(() => undefined);
  }

  private fetchBytes(name: string): Promise<ArrayBuffer> {
    let p = this.bytes.get(name);
    if (!p) {
      const url = clipUrl(name);
      p = url
        ? fetch(url).then((r) => {
            if (!r.ok) throw new Error(`Sound ${name}: ${r.status}`);
            return r.arrayBuffer();
          })
        : Promise.reject(new Error(`No sound file ${name}`));
      p.catch(() => this.bytes.delete(name)); // a failed download can be tried again
      this.bytes.set(name, p);
    }
    return p;
  }

  private buffer(ctx: AudioContext, name: string): Promise<AudioBuffer> {
    let p = this.buffers.get(name);
    if (!p) {
      p = this.fetchBytes(name).then((b) => ctx.decodeAudioData(b.slice(0)));
      p.catch(() => this.buffers.delete(name));
      this.buffers.set(name, p);
    }
    return p;
  }

  private context(): AudioContext {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      try {
        // iPhone: play even with the ring switch on silent (Safari 17 and later).
        const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
        if (session) session.type = 'playback';
      } catch {
        /* not supported */
      }
    }
    return this.ctx;
  }

  stop(): void {
    this.turn++;
    try {
      this.src?.stop();
    } catch {
      /* already stopped */
    }
    this.src = null;
  }

  /** Play cues in order. `onPart` gets a clock for the playhead. Resolves false when interrupted. */
  async play(cues: Cue[], onPart?: (part: Part, progress: () => number) => void): Promise<boolean> {
    this.stop();
    const me = this.turn;
    const ctx = this.context();
    if (ctx.state !== 'running') await ctx.resume();
    for (const [i, cue] of cues.entries()) {
      const buf = await this.buffer(ctx, cue.file);
      if (me !== this.turn) return false;
      const t0 = ctx.currentTime + (i ? 0.25 : 0.02);
      const len = Math.min(cue.length + SLACK, buf.duration - cue.from);
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = buf;
      g.gain.setValueAtTime(cue.part === 'end' ? 0 : 1, t0);
      if (cue.part === 'end') g.gain.linearRampToValueAtTime(1, t0 + 0.02);
      s.connect(g).connect(ctx.destination);
      this.src = s;
      onPart?.(cue.part, () => Math.min(1, Math.max(0, (ctx.currentTime - t0) / cue.length)));
      await new Promise<void>((done) => {
        s.onended = () => done();
        s.start(t0, cue.from, len);
      });
      if (me !== this.turn) return false;
    }
    return true;
  }
}
