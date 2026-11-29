# Generates 15 distinct original instrumentals into server/audio (python generate-audio.py)
import numpy as np, wave, os, shutil, subprocess
SR = 22050
SC = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'mixo': [0, 2, 4, 5, 7, 9, 10]}
MOODS = {  # bpm range, scales, progressions (scale degrees), drum density
 'happy':  ((108, 130), ['major', 'mixo'],   [[0, 4, 5, 3], [0, 3, 4, 4], [0, 5, 3, 4], [3, 4, 0, 5], [0, 2, 3, 4]], 2),
 'chill':  ((68, 90),   ['dorian', 'major'], [[1, 4, 0, 0], [0, 2, 3, 1], [3, 2, 1, 0], [0, 5, 1, 4], [1, 3, 0, 5]], 1),
 'focus':  ((84, 104),  ['minor', 'dorian'], [[0, 0, 3, 4], [0, 5, 2, 6], [0, 3, 0, 4], [5, 4, 0, 0], [0, 6, 5, 6]], 0),
 'workout':((128, 150), ['minor'],           [[0, 5, 2, 6], [0, 0, 5, 6], [0, 3, 5, 4], [5, 6, 0, 0], [0, 2, 5, 6]], 3),
 'sad':    ((58, 76),   ['minor'],           [[0, 5, 3, 4], [0, 3, 5, 4], [5, 3, 0, 4], [0, 2, 5, 3], [3, 5, 0, 0]], 0)}
KINDS = ['organ', 'bell', 'saw', 'square', 'fm', 'sine']
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (n / SR - t)) / r)
def tone(f, d, kind):
    t = np.arange(int(SR * d)) / SR; p = 2 * np.pi * f * t
    if kind == 'organ': w = np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)
    elif kind == 'bell': w = (np.sin(p) + .5 * np.sin(2.76 * p)) * np.exp(-3 * t)
    elif kind == 'saw': w = sum(np.sin(k * p) / k for k in range(1, 7)) * .8
    elif kind == 'square': w = np.sign(np.sin(p)) * .35
    elif kind == 'fm': w = np.sin(p + 2.2 * np.exp(-3 * t) * np.sin(2 * p))
    else: w = np.sin(p) * (1 + .15 * np.sin(2 * np.pi * 5 * t))
    return w * env(len(t), .015, .08)
def kick(): t = np.arange(int(SR * .26)) / SR; return np.sin(2 * np.pi * (45 + 120 * np.exp(-t * 22)) * t) * np.exp(-t * 11)
def snare(r): n = r.standard_normal(int(SR * .16)); t = np.arange(len(n)) / SR; return (n * .6 + np.sin(2 * np.pi * 190 * t) * .4) * np.exp(-t * 22)
def hat(r, o=0): n = r.standard_normal(int(SR * (.18 if o else .05))); return n * np.exp(-np.arange(len(n)) / SR * (22 if o else 75)) * .25
def put(b, s, at):
    a = int(at * SR)
    if 0 <= a < len(b): e = min(len(b), a + len(s)); b[a:e] += s[:e - a]
KICKS = [[0, 4, 8, 12], [0, 6, 10], [0, 7, 10, 14], [0, 8], [0, 3, 8, 11]]
SNARES = [[4, 12], [8], [4, 12, 15], [10], [4, 14]]
HATS = [list(range(0, 16, 2)), list(range(16)), [2, 6, 10, 14], [0, 3, 6, 9, 12], list(range(1, 16, 2))]
for i in range(15):
    mood = list(MOODS)[i % 5]; (lo, hi), scales, progs, dens = MOODS[mood]; r = np.random.default_rng(100 + i * 17)
    bpm = int(r.integers(lo, hi)); scale = SC[scales[(i // 5) % len(scales)]]; prog = progs[(i * 2 + i // 5) % 5]
    root = 45 + int(r.integers(0, 8)); lead = KINDS[(i * 5 + 1) % 6]; padk = ['sine', 'organ', 'saw'][i % 3]
    beat = 60 / bpm; bar = 4 * beat; bars = 16 if bpm < 100 else 20; buf = np.zeros(int(SR * (bar * bars + 2)))
    kp, sp, hp = KICKS[(i + 1) % 5], SNARES[(i * 2) % 5], HATS[(i * 3) % 5]; bassmode = i % 3
    def chordnote(deg, k): d = deg + k; return root + scale[d % 7] + 12 * (d // 7)
    def motif():  # 8 beats of (scale-step offset, length-in-beats)
        out, left = [], 8
        while left > 0:
            L = min(left, float(r.choice([.5, .5, 1, 1, 1.5, 2]))); out.append((int(r.choice([0, 2, 4, 1, 3, 5, 7])) - 2 * int(r.integers(0, 2)), L)); left -= L
        return out
    A, B = motif(), motif(); arp = int(r.integers(0, 3))
    for b in range(bars):
        deg = prog[b % 4]; t0 = b * bar; sec = 'intro' if b < 4 else 'A' if b < 8 else 'B' if b < 12 else 'A2'
        tones = [chordnote(deg, k) + 12 for k in (0, 2, 4)]
        for m in tones: put(buf, tone(mtof(m), bar + .2, padk) * .11, t0)
        br = chordnote(deg, 0) - 12
        pat = {0: [0, 2], 1: [0, 1, 2, 3], 2: [0, 1.5, 2, 3.5]}[bassmode]
        for h in pat: put(buf, tone(mtof(br), beat * .9, 'sine') * .5, t0 + h * beat)
        if arp and b >= 2:
            for s in range(8): put(buf, tone(mtof(tones[[0, 1, 2, 1, 2, 1, 0, 2][s]] + 12), beat * .45, 'bell' if arp == 1 else 'fm') * .1, t0 + s * beat / 2)
        if sec != 'intro' and b % 2 == 0:
            mo = B if sec == 'B' else A; pos = 0
            for off, L in mo:
                n = chordnote(deg, off + (2 if sec == 'A2' else 0)) + 12
                put(buf, tone(mtof(n), L * beat * .92, lead) * (.26 if sec == 'B' else .2), t0 + pos * beat); pos += L
        if dens and (b >= 4 or dens == 3):
            for s in range(16):
                at = t0 + s * beat / 4
                if s in kp: put(buf, kick() * .8, at)
                if dens > 1 and s in sp: put(buf, snare(r) * .5, at)
                if (dens > 1 or b >= 8) and s in hp: put(buf, hat(r, s == 14 and dens == 3) * (.7 if s % 4 else 1), at)
    buf = np.tanh(buf * 1.5) * env(len(buf), .05, 2)
    buf = (buf / np.abs(buf).max() * .85 * 32767).astype(np.int16); name = f'server/audio/track-{i + 1:02d}'
    with wave.open(name + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(buf.tobytes())
    if shutil.which('ffmpeg'): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', name + '.wav', '-b:a', '96k', name + '.mp3'], check=True); os.remove(name + '.wav')
    print(f'track {i + 1:02d}: {mood:8} {bpm:3} bpm  lead={lead:6} pad={padk}')
