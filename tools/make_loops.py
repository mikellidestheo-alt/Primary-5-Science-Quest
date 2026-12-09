#!/usr/bin/env python3
"""
Turn the raw generated songs (which have intros/outros) into seamless game loops.

usage: python3 tools/make_loops.py <raw_dir> <out_dir>
Expects <raw_dir>/Track1.mp3 .. Track8.mp3 (manifest order: title, lab, map, egypt, ice, pirate, castle, finale)
and Gold.mp3 (one long song, cut into the three stingers).

Per loop track: estimate tempo + beat grid, drop the intro/outro, pick a loop region that is a whole number of
bars, and cross-fade the loop end with the audio just before the loop start so the repeat is click- and beat-safe.
"""
import subprocess, sys, os, numpy as np, numpy.fft as F

NAMES = ['title', 'lab', 'map', 'egypt', 'ice', 'pirate', 'castle', 'finale']
SR = 44100

def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)

def encode(a, path, lufs=-16, kbps=160):
    p = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                        '-af', f'loudnorm=I={lufs}:TP=-1.5:LRA=7', '-ar', str(SR), '-b:a', f'{kbps}k', path], input=a.astype(np.float32).tobytes(), capture_output=True)
    if p.returncode: raise RuntimeError(p.stderr.decode())

def flux_of(a, hop=512):
    m = a.mean(axis=1)[::2]  # 22050 Hz
    w = np.hanning(1024); prev = None; out = []
    for i in range(0, len(m) - 1024, hop // 2):
        s = np.abs(F.rfft(m[i:i + 1024] * w)); out.append(0 if prev is None else np.maximum(0, s - prev).sum()); prev = s
    return np.array(out), 22050 / (hop // 2)

def tempo(a):
    fl, fps = flux_of(a); fl = fl - fl.mean(); t = np.arange(len(fl)) / fps
    best = (-1, 120, 0)
    for bpm in np.arange(85, 135, 0.05):
        T = 60 / bpm
        for ph in np.arange(0, T, 0.02):
            idx = np.round((np.arange(ph, t[-1], T)) * fps).astype(int); idx = idx[idx < len(fl)]
            sc = fl[idx].mean()
            if sc > best[0]: best = (sc, bpm, ph)
    return best[1], best[2]

def loop(a):
    """Pick loop points whose surrounding rhythm matches: s0 on a beat, t_end chosen by cross-correlating the onset
    pattern before t_end with the pattern before s0 (AI music drifts in tempo, so a pure grid maths isn't enough)."""
    bpm, ph = tempo(a); T = 60 / bpm
    win = int(0.25 * SR); n = len(a) // win
    env = np.array([np.sqrt(np.mean(a[i * win:(i + 1) * win] ** 2)) for i in range(n)])
    mid = np.median(env); ok = env >= 0.6 * mid
    first = int(np.argmax(ok)); last = n - 1 - int(np.argmax(ok[::-1]))
    full_start = first * 0.25; energy_end = (last + 1) * 0.25
    x = 4 * T
    fl, fps = flux_of(a); fl = fl - fl.mean()
    # s0: first strong onset after the music is at full energy (+ crossfade lead-in), snapped to the detected beat grid
    s0 = np.ceil((full_start + x - ph) / T) * T + ph
    L = int(x * fps)
    def seg(t): i = int(round(t * fps)); return fl[i - L:i]
    ref = seg(s0)
    best = (-9, None)
    t = s0 + max(30.0, (energy_end - s0) * 0.5)
    while t < energy_end:
        c = seg(t)
        if len(c) == L:
            sc = float(np.dot(ref, c) / (np.linalg.norm(ref) * np.linalg.norm(c) + 1e-9))
            # prefer longer loops slightly
            sc += 0.0001 * (t - s0)
            if sc > best[0]: best = (sc, t)
        t += 0.01
    t_end = best[1]
    # refine at 2 ms resolution (no length bonus)
    fine = (-9, t_end)
    for dt in np.arange(-0.12, 0.1201, 0.002):
        c = seg(t_end + dt)
        if len(c) == L:
            sc = float(np.dot(ref, c) / (np.linalg.norm(ref) * np.linalg.norm(c) + 1e-9))
            if sc > fine[0]: fine = (sc, t_end + dt)
    t_end = fine[1]
    i0, i1, nx = int(round(s0 * SR)), int(round(t_end * SR)), int(round(x * SR))
    out = a[i0:i1].copy(); pre = a[i0 - nx:i0]
    r = np.linspace(0, np.pi / 2, nx)[:, None]
    out[-nx:] = out[-nx:] * np.cos(r) + pre * np.sin(r)
    return out, bpm, s0, t_end

def cut(a, t0, t1, fade_out=0.0, fade_in=0.004):
    seg = a[int(t0 * SR):int(t1 * SR)].copy()
    fi = int(fade_in * SR); seg[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fade_out: fo = int(fade_out * SR); seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return seg

if __name__ == '__main__':
    raw, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
    for i, name in enumerate(NAMES, 1):
        seg, bpm, s0, t_end = loop(decode(f'{raw}/Track{i}.mp3'))
        encode(seg, f'{out}/music_{name}.mp3')
        print(f'music_{name}: {bpm:.1f} bpm, loop {s0:.1f}s..{t_end:.1f}s = {len(seg) / SR:.1f}s')
    g = decode(f'{raw}/Gold.mp3')
    # Gold Star Parade is 120 bpm; beats sit at 0.11 + 0.5k. Final hit at 61.6s, rings out to ~62.4s.
    encode(cut(g, 59.61, 62.6, fade_out=0.25), f'{out}/stinger_task_win.mp3')
    encode(cut(g, 16.61, 26.61, fade_out=0.9), f'{out}/stinger_chapter_clear.mp3')
    encode(cut(g, 41.61, 62.6, fade_out=0.25), f'{out}/stinger_game_complete.mp3')
    print('stingers done')
