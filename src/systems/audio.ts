import { BASE } from '../config';
import { save } from './save';

/**
 * Audio: everything is synthesised with WebAudio so the game works with zero audio files.
 * Music: if public/assets/audio/music/music_<track>.mp3 exists it is played as a seamless loop,
 * otherwise a built-in funk-ish synth loop plays for that era.
 */
export type TrackId = 'title' | 'lab' | 'map' | 'egypt' | 'ice' | 'pirate' | 'castle' | 'finale';
export type StingerId = 'task_win' | 'chapter_clear' | 'game_complete';

interface SynthTrack {
  bpm: number; root: number; scale: number[];
  bass: number[]; chord: number[]; lead: number[];
  kick: string; snare: string; hat: string;
  leadWave: OscillatorType; bassWave: OscillatorType; swing?: number; chordDeg: number[];
}
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const MIX = [0, 2, 4, 5, 7, 9, 10];
const PHR = [0, 1, 4, 5, 7, 8, 10];   // phrygian-ish (egypt)
const MIN = [0, 2, 3, 5, 7, 8, 10];
const R = -1;
// 16-step bars (x = hit). bass/lead are scale degrees, -1 rest. 32 steps = 2 bars.
const TRACKS: Record<TrackId, SynthTrack> = {
  title: { bpm: 112, root: 48, scale: MIX, leadWave: 'square', bassWave: 'sawtooth', chordDeg: [0, 2, 4],
    bass: [0,R,0,R,0,R,2,R, 3,R,3,R,4,R,3,R, 0,R,0,R,0,R,2,R, 4,R,4,R,3,R,2,R],
    chord: [R,R,0,R,R,R,0,R, R,R,3,R,R,R,3,R, R,R,0,R,R,R,0,R, R,R,4,R,R,R,4,R],
    lead: [7,R,9,R,11,R,9,R, 7,R,R,R,R,R,R,R, 9,R,11,R,12,R,11,R, 9,R,7,R,R,R,R,R],
    kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' },
  lab: { bpm: 104, root: 45, scale: MIX, leadWave: 'triangle', bassWave: 'square', chordDeg: [0, 2, 5],
    bass: [0,R,R,0,R,0,R,R, 4,R,R,4,R,3,R,R, 0,R,R,0,R,0,R,R, 5,R,R,4,R,3,R,2],
    chord: [R,R,R,R,0,R,R,0, R,R,R,R,3,R,R,3, R,R,R,R,0,R,R,0, R,R,R,R,4,R,R,R],
    lead: [14,R,R,12,R,R,10,R, R,R,12,R,R,R,R,R, 14,R,R,12,R,R,10,R, 9,R,R,R,R,R,R,R],
    kick: 'x..x..x...x.x...', snare: '....x..x....x...', hat: 'x.x.x.x.x.x.x.xx' },
  map: { bpm: 108, root: 50, scale: MAJ, leadWave: 'sine', bassWave: 'triangle', chordDeg: [0, 2, 4],
    bass: [0,R,R,R,2,R,R,R, 3,R,R,R,4,R,R,R, 0,R,R,R,2,R,R,R, 5,R,R,R,4,R,R,R],
    chord: [0,R,R,R,R,R,R,R, 3,R,R,R,R,R,R,R, 0,R,R,R,R,R,R,R, 4,R,R,R,R,R,R,R],
    lead: [7,9,11,14,11,9,7,9, 11,14,16,14,11,9,7,R, 7,9,11,14,11,9,7,9, 12,11,9,7,5,4,2,R],
    kick: 'x.......x.......', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.' },
  egypt: { bpm: 100, root: 45, scale: PHR, leadWave: 'sawtooth', bassWave: 'sawtooth', chordDeg: [0, 2, 4],
    bass: [0,R,0,R,R,1,R,0, R,R,0,R,2,R,1,R, 0,R,0,R,R,1,R,0, R,R,4,R,3,R,1,R],
    chord: [R,R,R,0,R,R,R,R, R,R,R,0,R,R,R,R, R,R,R,0,R,R,R,R, R,R,R,2,R,R,R,R],
    lead: [7,R,8,7,R,4,R,R, 5,R,4,R,1,R,R,R, 7,R,8,7,R,9,R,R, 8,R,7,R,4,R,R,R],
    kick: 'x..x..x...x.x...', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.' },
  ice: { bpm: 96, root: 52, scale: MAJ, leadWave: 'triangle', bassWave: 'sine', chordDeg: [0, 2, 4],
    bass: [0,R,R,0,R,R,0,R, 3,R,R,3,R,R,3,R, 4,R,R,4,R,R,4,R, 0,R,R,0,R,R,2,R],
    chord: [R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R],
    lead: [14,R,12,R,14,R,16,R, 14,R,12,R,9,R,R,R, 11,R,12,R,14,R,12,R, 11,R,9,R,7,R,R,R],
    kick: 'x...R...x...x...'.replace('R', '.'), snare: '........x.......', hat: '..x...x...x...x.' },
  pirate: { bpm: 108, root: 47, scale: MIX, leadWave: 'triangle', bassWave: 'square', swing: 0.22, chordDeg: [0, 2, 4],
    bass: [0,R,R,R,4,R,R,R, 0,R,R,R,4,R,R,R, 3,R,R,R,0,R,R,R, 4,R,R,R,0,R,R,R],
    chord: [R,R,R,R,R,R,0,R, R,R,R,R,R,R,0,R, R,R,R,R,R,R,3,R, R,R,R,R,R,R,4,R],
    lead: [7,R,9,7,R,4,R,R, 7,R,9,11,9,R,7,R, 5,R,7,5,R,2,R,R, 4,R,5,4,R,R,R,R],
    kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
  castle: { bpm: 100, root: 50, scale: MIN, leadWave: 'square', bassWave: 'sawtooth', chordDeg: [0, 2, 4],
    bass: [0,R,0,R,3,R,3,R, 4,R,4,R,0,R,R,R, 0,R,0,R,3,R,3,R, 5,R,4,R,3,R,2,R],
    chord: [R,R,0,R,R,R,0,R, R,R,3,R,R,R,3,R, R,R,0,R,R,R,0,R, R,R,4,R,R,R,4,R],
    lead: [7,R,R,9,7,R,5,R, 4,R,R,R,R,R,R,R, 7,R,R,9,10,R,9,R, 7,R,R,R,R,R,R,R],
    kick: 'x...x...x..xx...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
  finale: { bpm: 124, root: 47, scale: MIX, leadWave: 'sawtooth', bassWave: 'sawtooth', chordDeg: [0, 2, 4],
    bass: [0,0,R,0,0,R,2,R, 3,3,R,3,3,R,4,R, 0,0,R,0,0,R,2,R, 4,4,R,3,3,R,2,R],
    chord: [R,R,0,R,R,R,0,R, R,R,3,R,R,R,3,R, R,R,0,R,R,R,0,R, R,R,4,R,R,R,4,R],
    lead: [14,R,14,16,R,14,R,12, 11,R,12,R,14,R,R,R, 14,R,14,16,R,18,R,16, 14,R,12,R,11,R,R,R],
    kick: 'x...x...x...x.x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx' }
};

class AudioSys {
  ctx: AudioContext | null = null;
  master!: GainNode; sfxGain!: GainNode; musicGain!: GainNode;
  private current: TrackId | null = null;
  private stopMusicFn: (() => void) | null = null;
  private fileCache = new Map<string, AudioBuffer | null>();
  private noiseBuf: AudioBuffer | null = null;
  private want: TrackId | null = null;
  /** gain of the loop that is playing now, so stingers can duck it */
  private loopGain: GainNode | null = null;

  /** call from any user gesture */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.7; this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = save.data.settings.sfx ? 1 : 0; this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = save.data.settings.music ? 0.32 : 0; this.musicGain.connect(this.master);
      const len = this.ctx.sampleRate * 1;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.want && !this.current) this.music(this.want);
  }

  setMusic(on: boolean) {
    save.data.settings.music = on; save.persist();
    if (this.musicGain && this.ctx) this.musicGain.gain.setTargetAtTime(on ? 0.32 : 0, this.ctx.currentTime, 0.1);
  }
  setSfx(on: boolean) {
    save.data.settings.sfx = on; save.persist();
    if (this.sfxGain && this.ctx) this.sfxGain.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  // ---------------------------------------------------------------- primitives
  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, when = 0, slideTo?: number, dest?: AudioNode) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest ?? this.sfxGain); o.start(t); o.stop(t + dur + 0.05);
  }
  private noise(dur: number, vol = 0.2, when = 0, filterType: BiquadFilterType = 'highpass', freq = 6000, dest?: AudioNode) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime + when;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest ?? this.sfxGain); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  // ---------------------------------------------------------------- sfx
  tap() { this.tone(520, 0.07, 'triangle', 0.25); }
  pop() { this.tone(300, 0.12, 'sine', 0.35, 0, 900); }
  click() { this.tone(660, 0.05, 'square', 0.12); }
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.28, i * 0.08)); }
  bad() { this.tone(220, 0.22, 'sawtooth', 0.22, 0, 120); this.tone(180, 0.28, 'sawtooth', 0.2, 0.16, 90); }
  whoosh() { this.noise(0.5, 0.35, 0, 'bandpass', 900); this.tone(200, 0.5, 'sine', 0.15, 0, 900); }
  sparkle() { [1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.12, i * 0.05)); }
  step() { this.tone(120 + Math.random() * 30, 0.05, 'sine', 0.12); }
  boing() { this.tone(180, 0.35, 'sine', 0.35, 0, 600); this.tone(600, 0.2, 'sine', 0.2, 0.3, 200); }
  star(i: number) { this.tone(660 + i * 220, 0.3, 'triangle', 0.3); this.tone(1320 + i * 440, 0.25, 'sine', 0.12, 0.05); }
  crystal() { [392, 523, 659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.22, i * 0.1)); this.sparkle(); }
  /** per-speaker "mumble" blip: Elia high & bright, Professor low & warbly */
  blip(who: string) {
    if (!this.ctx) return;
    if (who === 'elia') this.tone(520 + Math.random() * 260, 0.07, 'triangle', 0.16);
    else if (who === 'prof') this.tone(150 + Math.random() * 90, 0.09, 'sawtooth', 0.1, 0, 120 + Math.random() * 120);
    else this.tone(260 + Math.random() * 160, 0.07, 'square', 0.07);
  }

  stinger(id: StingerId) {
    if (!this.ctx) return;
    this.tryFile(`stinger_${id}`).then(buf => {
      if (!this.ctx) return;
      if (buf) {
        // stingers are music, so they follow the Music switch; the loop ducks underneath and comes back after
        const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = buf; s.connect(this.musicGain); s.start();
        const lg = this.loopGain;
        if (lg) {
          const t = ctx.currentTime;
          lg.gain.cancelScheduledValues(t); lg.gain.setTargetAtTime(0.12, t, 0.08);
          lg.gain.setTargetAtTime(1, t + Math.max(0.5, buf.duration - 0.4), 0.4);
        }
        return;
      }
      const seq: Record<StingerId, number[]> = {
        task_win: [523, 659, 784, 1047], chapter_clear: [392, 523, 659, 784, 659, 784, 1047, 1319],
        game_complete: [523, 659, 784, 1047, 784, 1047, 1319, 1568, 1319, 1568, 2093]
      };
      seq[id].forEach((f, i) => { this.tone(f, 0.28, 'sawtooth', 0.14, i * 0.13); this.tone(f / 2, 0.28, 'square', 0.1, i * 0.13); });
      this.noise(0.1, 0.1, 0);
    });
  }

  // ---------------------------------------------------------------- music
  private async tryFile(name: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    if (this.fileCache.has(name)) return this.fileCache.get(name)!;
    let buf: AudioBuffer | null = null;
    try {
      const res = await fetch(`${BASE}assets/audio/music/${name}.mp3`);
      const type = res.headers.get('content-type') || '';
      if (res.ok && /audio|mpeg|octet-stream/.test(type) && !/html/.test(type)) {
        buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
      }
    } catch { buf = null; }
    this.fileCache.set(name, buf);
    return buf;
  }

  async music(track: TrackId | null) {
    this.want = track;
    if (!this.ctx) return;       // will start on unlock()
    if (track === this.current) return;
    this.stopMusicFn?.(); this.stopMusicFn = null; this.current = track;
    if (!track) return;
    const buf = await this.tryFile(`music_${track}`);
    if (this.current !== track) return;             // changed while loading
    const ctx = this.ctx!;
    if (buf) {
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);
      src.connect(g); g.connect(this.musicGain); src.start(); this.loopGain = g;
      this.stopMusicFn = () => { if (this.loopGain === g) this.loopGain = null; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); try { src.stop(ctx.currentTime + 1.2); } catch { /* */ } };
      return;
    }
    this.stopMusicFn = this.startSynth(TRACKS[track]);
  }

  private startSynth(t: SynthTrack): () => void {
    const ctx = this.ctx!;
    const bus = ctx.createGain(); bus.gain.value = 0; bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.0); bus.connect(this.musicGain); this.loopGain = bus;
    const stepDur = 60 / t.bpm / 4;
    let step = 0; let next = ctx.currentTime + 0.1; let alive = true;
    const midi = (deg: number) => {
      const n = t.scale.length; const o = Math.floor(deg / n); const d = ((deg % n) + n) % n;
      return 440 * Math.pow(2, (t.root + t.scale[d] + 12 * o - 69) / 12);
    };
    const sched = () => {
      if (!alive) return;
      while (next < ctx.currentTime + 0.25) {
        const i = step % 32; const b = i % 16;
        const sw = t.swing && (b % 2 === 1) ? t.swing * stepDur : 0;
        const when = Math.max(0, next + sw - ctx.currentTime);
        if (t.kick[b] === 'x') { this.tone(130, 0.18, 'sine', 0.6, when, 42, bus); }
        if (t.snare[b] === 'x') { this.noise(0.14, 0.35, when, 'bandpass', 1800, bus); this.tone(190, 0.08, 'triangle', 0.18, when, 120, bus); }
        if (t.hat[b] === 'x') { this.noise(0.04, b % 4 === 2 ? 0.22 : 0.12, when, 'highpass', 7000, bus); }
        const bd = t.bass[i]; if (bd !== R) this.tone(midi(bd) / 2, stepDur * 1.7, t.bassWave, 0.28, when, undefined, bus);
        const cd = t.chord[i]; if (cd !== R) t.chordDeg.forEach(o => this.tone(midi(cd + o) * 1, stepDur * 1.2, 'square', 0.055, when, undefined, bus));
        const ld = t.lead[i]; if (ld !== R) this.tone(midi(ld), stepDur * 2.2, t.leadWave, 0.11, when, undefined, bus);
        next += stepDur; step++;
      }
    };
    const timer = window.setInterval(sched, 60); sched();
    return () => {
      alive = false; clearInterval(timer); if (this.loopGain === bus) this.loopGain = null;
      bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      setTimeout(() => bus.disconnect(), 1500);
    };
  }
}

export const sound = new AudioSys();
