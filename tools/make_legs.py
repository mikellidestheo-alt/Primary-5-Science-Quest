"""Cut a walk pose into body + back leg + front leg so the game can swing the legs (cut-out rig).

usage: python3 tools/make_legs.py [--preview DIR]
Reads public/assets/char/<id>_walk_1.webp, writes <id>_rig_body/legb/legf.webp next to it (listed in assets.json)
and public/assets/rigs.json with piece offsets, hip pivots, leg spread, stride and a foot-on-floor lift table.
"""
import json, math, sys, colorsys
from collections import deque
from PIL import Image

ROOT = 'public/'
# cut: row (fraction of height) where the legs leave the dress/coat; hip: pivot height above the cut (fraction of height)
CFG = {
    'elia': {'src': 'elia_walk_1', 'cut': 0.752, 'hip': 0.085},
    # the Professor's open lab coat hangs over his thighs, so his legs are cut by colour: cream coat stays on the body
    'prof': {'src': 'prof_walk_1', 'cut': 0.735, 'hip': 0.045, 'coat': True},
}

def runs(px, w, y):
    out = []; s = None
    for x in range(w):
        v = px[x, y] > 40
        if v and s is None: s = x
        if not v and s is not None: out.append((s, x - 1)); s = None
    if s is not None: out.append((s, w - 1))
    return out

def components(mask, w, h):
    seen = [[False] * w for _ in range(h)]; comps = []
    for y in range(h):
        for x in range(w):
            if mask[y][x] and not seen[y][x]:
                q = deque([(x, y)]); seen[y][x] = True; pts = []
                while q:
                    cx, cy = q.popleft(); pts.append((cx, cy))
                    for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                        if 0 <= nx < w and 0 <= ny < h and mask[ny][nx] and not seen[ny][nx]: seen[ny][nx] = True; q.append((nx, ny))
                comps.append(pts)
    return comps

def build(cid, cfg, A):
    meta = A[cfg['src']]; im = Image.open(ROOT + meta['file']).convert('RGBA'); w, h = im.size
    a = im.split()[3].load(); cut = int(cfg['cut'] * h)
    # the gap between the legs, row by row from the feet upwards; above the last split row keep the last gap
    gapx = {}; last = None
    for y in range(h - 1, cut - 1, -1):
        r = [s for s in runs(a, w, y) if s[1] - s[0] > 6]
        # trust only rows where both legs are clearly separate (near the soles one shoe can split into toe + heel)
        if len(r) >= 2 and y < 0.95 * h:
            # widest gap between consecutive runs
            g = max(range(len(r) - 1), key=lambda i: r[i+1][0] - r[i][1])
            last = (r[g][1] + r[g+1][0]) / 2
        gapx[y] = last
    first = next((gapx[y] for y in range(int(0.95 * h), cut - 1, -1) if gapx.get(y) is not None), None)
    for y in range(int(0.95 * h), h): gapx[y] = first
    src = im.load()
    def is_coat(x, y):
        r, g, b, _ = src[x, y]; hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        return ss < 0.32 and vv > 0.42 and (0.02 < hh < 0.17 or ss < 0.08)
    coat = set()
    if cfg.get('coat'):
        # the coat = cream pixels CONNECTED to the coat above the cut (cream knee patches and highlights on the trousers are not coat)
        q = deque((x, cut - 1) for x in range(w) if a[x, cut - 1] > 8 and is_coat(x, cut - 1)); coat = set(q)
        while q:
            cx, cy = q.popleft()
            for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1)):
                if 0 <= nx < w and ny < h and (nx, ny) not in coat and a[nx, ny] > 8 and is_coat(nx, ny): coat.add((nx, ny)); q.append((nx, ny))
        # grow it over its own dark outline and grey stains (a few pixels), so no coat edge rides along on a leg
        def edge(x, y):
            r, g, b_, _ = src[x, y]; _, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b_ / 255); return ss < 0.3 or vv < 0.38
        ring = set(coat)
        for _ in range(5):
            nxt = set()
            for cx, cy in ring:
                for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                    if 0 <= nx < w and cut <= ny < h and (nx, ny) not in coat and a[nx, ny] > 0 and edge(nx, ny): nxt.add((nx, ny))
            coat |= nxt; ring = nxt
    mask = [[(a[x, y] > 0 and (x, y) not in coat) if y >= cut else False for x in range(w)] for y in range(h)]
    comps = sorted(components(mask, w, h), key=len, reverse=True)
    # legs are the pieces that reach the floor; hands hanging below the cut and specks inside the coat stay on the body
    comps = [c for c in comps if max(y for _, y in c) > 0.9 * h or (not cfg.get('coat') and min(y for _, y in c) > 0.88 * h)]
    back = Image.new('RGBA', (w, h)); front = Image.new('RGBA', (w, h)); body = im.copy()
    bp, fp, bodyp, srcp = back.load(), front.load(), body.load(), im.load()
    for c in comps:
        # every piece below the cut goes to a leg (small crumbs are sole edges and laces), split at the gap
        for x, y in c:
            gx = gapx.get(y)
            (bp if (gx is not None and x < gx) else fp)[x, y] = srcp[x, y]; bodyp[x, y] = (0, 0, 0, 0)
    pieces = {}
    hipY = cut - cfg['hip'] * h
    for name, img in (('legb', back), ('legf', front)):
        bb = img.getbbox(); x0, y0, x1, y1 = bb
        # leg top span at the cut -> pivot x; extend the leg up to the hip with its own top row (hidden under the dress)
        top = [x for x in range(x0, x1) if img.getpixel((x, y0))[3] > 40]
        px = (min(top) + max(top)) / 2 if top else (x0 + x1) / 2
        ext = int(y0 - hipY) + 4
        if ext > 0:
            # a tapering stub up to the hip, hidden under the dress/coat, so the leg never shows a gap at the hem
            tw = max(top) - min(top) if top else x1 - x0
            for k in range(ext):
                f = 1 - 0.5 * k / ext; half = tw * f / 2
                rowimg = img.crop((x0, y0 + 2, x1, y0 + 3))
                for x in range(x0, x1):
                    if abs(x - px) <= half: img.putpixel((x, y0 - k), rowimg.getpixel((x - x0, 0)))
            y0 -= ext
        piece = img.crop((x0, y0, x1, y1))
        # bottom outline points (for keeping the lowest foot on the floor)
        pts = []
        pa = piece.split()[3].load()
        for x in range(0, x1 - x0, 3):
            for y in range(y1 - y0 - 1, -1, -1):
                if pa[x, y] > 60: pts.append((x + x0, y + y0)); break
        pieces[name] = {'img': piece, 'x': x0, 'y': y0, 'px': px, 'py': hipY, 'pts': pts}
    bb = body.getbbox(); pieces['body'] = {'img': body.crop(bb), 'x': bb[0], 'y': bb[1]}
    # leg direction = hip -> centre of the foot (the lowest quarter of the leg's pixels)
    def foot(name):
        img = back if name == 'legb' else front; aa = img.split()[3].load(); bb = img.getbbox()
        ys = bb[3] - (bb[3] - bb[1]) // 4; xs = []; yy = []
        for y in range(ys, bb[3]):
            for x in range(bb[0], bb[2]):
                if aa[x, y] > 60: xs.append(x); yy.append(y)
        return (sum(xs) / len(xs), sum(yy) / len(yy))
    fb, ff = foot('legb'), foot('legf')
    angle = lambda p, f: math.degrees(math.atan2(f[0] - p['px'], f[1] - p['py']))
    spread = angle(pieces['legf'], ff) - angle(pieces['legb'], fb)
    footY = max(max(q[1] for q in pieces[n]['pts']) for n in ('legb', 'legf'))
    return im, meta, pieces, {'spread': spread, 'stride': abs(ff[0] - fb[0]), 'footY': footY}

def rot(p, ang, piv):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    dx, dy = p[0] - piv[0], p[1] - piv[1]
    return (piv[0] + dx * c - dy * s, piv[1] + dx * s + dy * c)

def legs_at(phase, spread):
    """phase 0..2pi. at 0 the pose is as drawn; at pi the legs have swapped places."""
    k = (1 - math.cos(phase)) / 2
    return spread * k, -spread * k      # back leg swings forward (+, clockwise in screen coords = towards +x at the foot), front leg back

def lift_table(pieces, info, n=32):
    out = []
    for i in range(n):
        rb, rf = legs_at(2 * math.pi * i / n, info['spread'])
        low = max(max(rot(q, -rb, (pieces['legb']['px'], pieces['legb']['py']))[1] for q in pieces['legb']['pts']),
                  max(rot(q, -rf, (pieces['legf']['px'], pieces['legf']['py']))[1] for q in pieces['legf']['pts']))
        out.append(round(info['footY'] - low, 2))
    return out

def render(pieces, info, meta, phase, lift):
    w = max(p['x'] + p['img'].width for p in pieces.values()) + 80; h = int(info['footY'] + 40)
    cv = Image.new('RGBA', (w, h), (225, 240, 225, 255))
    rb, rf = legs_at(phase, info['spread'])
    for name, r in (('legb', rb), ('legf', rf)):
        p = pieces[name]; img = p['img']
        big = Image.new('RGBA', (w, h)); big.paste(img, (p['x'], p['y']))
        big = big.rotate(r, resample=Image.BICUBIC, center=(p['px'], p['py']))
        big = big.transform(big.size, Image.AFFINE, (1, 0, 0, 0, 1, -lift))
        cv.alpha_composite(big)
    b = pieces['body']; cv.alpha_composite(b['img'], (b['x'], int(b['y'] + lift)))
    return cv

if __name__ == '__main__':
    A = json.load(open(ROOT + 'assets/assets.json'))
    preview = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    rigs = {}
    for cid, cfg in CFG.items():
        im, meta, pieces, info = build(cid, cfg, A)
        lift = lift_table(pieces, info)
        print(cid, {k: round(v, 1) for k, v in info.items()}, 'lift', min(lift), max(lift))
        if preview:
            frames = [render(pieces, info, meta, 2 * math.pi * i / 8, lift[i * 4]) for i in range(8)]
            W = sum(f.width for f in frames); strip = Image.new('RGBA', (W, frames[0].height), 'white'); x = 0
            for f in frames: strip.paste(f, (x, 0)); x += f.width
            strip.save(f'{preview}/{cid}_strip.png')
            frames[0].save(f'{preview}/{cid}.gif', save_all=True, append_images=frames[1:] + frames[:0], duration=90, loop=0, disposal=2)
            continue
        out = {}
        for name in ('body', 'legb', 'legf'):
            key = f'{cid}_rig_{name}'; p = pieces[name]
            p['img'].save(f'{ROOT}assets/char/{key}.webp', quality=90)
            A[key] = {'file': f'assets/char/{key}.webp', 'kind': 'char', 'w': p['img'].width, 'h': p['img'].height, 'ox': 0, 'oy': 0}
            out[name] = {'x': p['x'], 'y': p['y']} | ({'px': round(p['px'], 1), 'py': round(p['py'], 1)} if name != 'body' else {})
        rigs[cid] = { 'frame': cfg['src'], 'fw': meta['w'], 'fh': meta['h'], 'footX': round(meta['ox'] * meta['w'], 1),
                           'footY': round(meta['oy'] * meta['h'], 1), 'spread': round(info['spread'], 2), 'stride': info['stride'],
                           'pieces': out, 'lift': lift}
    if not preview:
        json.dump(A, open(ROOT + 'assets/assets.json', 'w'), indent=1)
        json.dump(rigs, open(ROOT + 'assets/rigs.json', 'w'), indent=1)
