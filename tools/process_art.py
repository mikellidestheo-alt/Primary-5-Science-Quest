#!/usr/bin/env python3
"""
Process the raw generated art (art-raw/*.jpg, flat magenta #FF00FF background)
into game-ready WebP assets under public/assets, plus public/assets/assets.json.

  - cut-outs / portraits / props : key out magenta (soft alpha + edge colour fill), trim
  - sheets (UI + fx)             : key, split into separate items by connected components
  - backgrounds / screens        : centre-crop to 16:9, resize to 1344x756

Run:  python3 tools/process_art.py          (or: npm run art)
"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art-raw')
OUT = os.path.join(ROOT, 'public', 'assets')
BG_W, BG_H = 1344, 756
PROP_MAX = 640        # max dimension for props
CHAR_REF_CX = 672     # generator centred subjects horizontally on the 1344px canvas

manifest = {}


# ---------------------------------------------------------------- keying
def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def box_blur(a, r):
    """normalised box blur of a 2D/3D array (edge-replicated)"""
    k = 2 * r + 1
    pad = [(r, r), (r, r)] + [(0, 0)] * (a.ndim - 2)
    p = np.pad(a, pad, mode='edge')
    c = np.cumsum(p, axis=0, dtype=np.float64)
    c = np.concatenate([np.zeros((1,) + c.shape[1:]), c], axis=0)
    p = (c[k:] - c[:-k])
    c = np.cumsum(p, axis=1, dtype=np.float64)
    c = np.concatenate([np.zeros((p.shape[0], 1) + c.shape[2:]), c], axis=1)
    return (c[:, k:] - c[:, :-k]) / (k * k)


def erode(mask, r):
    m = mask.copy()
    for _ in range(r):
        n = m.copy()
        n[1:] &= m[:-1]; n[:-1] &= m[1:]
        n[:, 1:] &= m[:, :-1]; n[:, :-1] &= m[:, 1:]
        m = n
    return m


STRICT_PREFIXES = ('crystal_', 'machine_glow', 'machine_broken', 'fx_', 'ui_topic_icons', 'ui_logo_emblem')


def is_strict(id_):
    return id_.startswith(STRICT_PREFIXES)


def key_magenta(path, strict=False):
    """return RGBA uint8 with magenta removed (strict=True also drops pink glow halos)"""
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    m = (np.minimum(R, B) - G) / 255.0
    alpha = 1.0 - (smoothstep(0.04, 0.26, m) if strict else smoothstep(0.45, 0.80, m))
    # colour fill: edge pixels take colour from nearby fully-opaque interior pixels
    core = erode(alpha > 0.97, 2)
    w = core.astype(np.float32)
    num = box_blur(rgb * w[..., None], 3)
    den = box_blur(w, 3)[..., None]
    for _ in range(3):
        fill = np.where(den > 1e-4, num / np.maximum(den, 1e-4), rgb)
        num = box_blur(fill * np.maximum(w, (den[..., 0] > 1e-4).astype(np.float32))[..., None], 3)
        den = box_blur(np.maximum(w, (den[..., 0] > 1e-4).astype(np.float32)), 3)[..., None]
    fill = np.where(den > 1e-4, num / np.maximum(den, 1e-4), rgb)
    edge = ((alpha < 0.97) | ~core)[..., None] & (alpha > 0)[..., None]
    out_rgb = np.where(edge, fill, rgb)
    out = np.dstack([out_rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    return out


def bbox_of(alpha, thr=12):
    ys, xs = np.where(alpha > thr)
    if len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def save_webp(img, rel, quality=88, lossless=False):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'WEBP', quality=quality, lossless=lossless, method=4)
    return os.path.getsize(path)


# ---------------------------------------------------------------- categories
def process_cutout(id_, folder, max_dim=None, anchor_ref_cx=False):
    rgba = key_magenta(os.path.join(RAW, id_ + '.jpg'), is_strict(id_))
    bb = bbox_of(rgba[..., 3])
    x0, y0, x1, y1 = bb
    pad = 4
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(rgba.shape[1], x1 + pad), min(rgba.shape[0], y1 + pad)
    crop = rgba[y0:y1, x0:x1]
    img = Image.fromarray(crop, 'RGBA')
    w, h = img.size
    ox = (CHAR_REF_CX - x0) / w if anchor_ref_cx else 0.5
    oy = (h - pad) / h  # feet / bottom edge of the subject
    scale = 1.0
    if max_dim and max(w, h) > max_dim:
        scale = max_dim / max(w, h)
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    size = save_webp(img, f'{folder}/{id_}.webp')
    manifest[id_] = dict(file=f'assets/{folder}/{id_}.webp', w=img.size[0], h=img.size[1],
                         ox=round(ox, 4), oy=round(oy, 4), kind=folder)
    return size


def process_bg(id_):
    im = Image.open(os.path.join(RAW, id_ + '.jpg')).convert('RGB')
    w, h = im.size
    tw = round(h * 16 / 9)
    if tw < w:  # centre-crop to exactly 16:9
        x0 = (w - tw) // 2
        im = im.crop((x0, 0, x0 + tw, h))
    im = im.resize((BG_W, BG_H), Image.LANCZOS)
    size = save_webp(im, f'bg/{id_}.webp', quality=84)
    manifest[id_] = dict(file=f'assets/bg/{id_}.webp', w=BG_W, h=BG_H, kind='bg')
    return size


def components(mask, cell=4, dilate=6, min_cells=20):
    """connected components on a downsampled+dilated mask; returns list of (x0,y0,x1,y1) in full-res px"""
    H, W = mask.shape
    h2, w2 = H // cell, W // cell
    small = mask[:h2 * cell, :w2 * cell].reshape(h2, cell, w2, cell).max(axis=(1, 3))
    d = small.copy()
    for _ in range(dilate):
        n = d.copy()
        n[1:] |= d[:-1]; n[:-1] |= d[1:]; n[:, 1:] |= d[:, :-1]; n[:, :-1] |= d[:, 1:]
        d = n
    lab = np.zeros(d.shape, np.int32)
    cur = 0
    for sy in range(h2):
        for sx in range(w2):
            if d[sy, sx] and lab[sy, sx] == 0:
                cur += 1
                stack = [(sy, sx)]
                lab[sy, sx] = cur
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < h2 and 0 <= nx < w2 and d[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = cur
                            stack.append((ny, nx))
    boxes = []
    for k in range(1, cur + 1):
        region = (lab == k) & small          # only original (undilated) cells
        if region.sum() < min_cells:
            continue
        ys, xs = np.where(region)
        boxes.append((xs.min() * cell, ys.min() * cell, (xs.max() + 1) * cell, (ys.max() + 1) * cell))
    return boxes


def order_reading(boxes):
    if not boxes:
        return boxes
    hs = sorted(b[3] - b[1] for b in boxes)
    tol = hs[len(hs) // 2] * 0.5
    rows = []
    for b in sorted(boxes, key=lambda b: (b[1] + b[3]) / 2):
        cy = (b[1] + b[3]) / 2
        for r in rows:
            if abs(r['cy'] - cy) < tol:
                r['items'].append(b); r['cy'] = sum((i[1] + i[3]) / 2 for i in r['items']) / len(r['items'])
                break
        else:
            rows.append(dict(cy=cy, items=[b]))
    out = []
    for r in sorted(rows, key=lambda r: r['cy']):
        out += sorted(r['items'], key=lambda b: b[0])
    return out


# sheet id -> (item names in reading order, dilate cells, min cells, max dim)
SHEETS = {
    'ui_action_icons': (['act_look', 'act_grab', 'act_use', 'act_talk'], 2, 20, 320),
    'ui_cursors': (['cur_arrow', 'cur_magnifier', 'cur_hand', 'cur_cog', 'cur_speech'], 2, 20, 200),
    'ui_topic_icons': (['topic_light', 'topic_matter', 'topic_water', 'topic_shadow'], 2, 40, 380),
    'ui_widgets': (['w_star_empty', 'w_star_full', 'w_bar_empty', 'w_bar_full', 'w_toggle_on', 'w_toggle_off', 'w_slider',
                    'w_tooltip', 'w_bulb', 'w_tick', 'w_cross', 'w_lock', 'w_slot', 'w_speaker'], 2, 8, 220),
    'ui_bubbles': (['bub_elia_a', 'bub_prof_a', 'bub_white_a', 'bub_elia_b', 'bub_prof_b', 'bub_white_b'], 4, 40, 500),
    'ui_panels': (['pan_parchment', 'pan_notebook', 'pan_blackboard', 'pan_dialogue'], 6, 60, 700),
    'ui_buttons': ([f'btn_{k}_{s}' for k in ('primary', 'secondary', 'round') for s in ('normal', 'hover', 'pressed', 'disabled')],
                   3, 20, 300),
    'ui_puzzle_tools': (['tool_ruler', 'tool_thermometer', 'tool_protractor', 'tool_lightmeter', 'tool_mirror_a', 'tool_mirror_b'],
                        2, 30, 420),
    'ui_logo_emblem': ([f'emblem_{i}' for i in range(1, 7)], 5, 60, 420),
    'fx_poof': ([f'fx_poof_{i}' for i in range(1, 7)], 6, 20, 420),
    'fx_sparkle': ([f'fx_sparkle_{i}' for i in range(1, 13)], 2, 4, 200),
    'fx_steam': ([f'fx_steam_{i}' for i in range(1, 5)], 2, 30, 400),
    'fx_splash': (['fx_drip', 'fx_drop', 'fx_splash'], 6, 30, 400),
    'fx_lightglow': (['fx_glow_a', 'fx_beam_a', 'fx_flare_a', 'fx_glow_b', 'fx_beam_b', 'fx_flare_b'], 2, 30, 400),
}


def process_sheet(id_):
    names, dil, minc, max_dim = SHEETS[id_]
    rgba = key_magenta(os.path.join(RAW, id_ + '.jpg'), is_strict(id_))
    boxes = order_reading(components(rgba[..., 3] > 40, dilate=dil, min_cells=minc))
    if len(boxes) != len(names):
        print(f'  !! {id_}: expected {len(names)} items, found {len(boxes)} -> check slicing')
    for name, (x0, y0, x1, y1) in zip(names, boxes):
        sub = rgba[y0:y1, x0:x1].copy()
        # clear stray pixels from neighbouring items
        bb = bbox_of(sub[..., 3])
        if bb is None:
            continue
        a, b, c, d = bb
        img = Image.fromarray(sub[b:d, a:c], 'RGBA')
        if max(img.size) > max_dim:
            s = max_dim / max(img.size)
            img = img.resize((max(1, round(img.size[0] * s)), max(1, round(img.size[1] * s))), Image.LANCZOS)
        save_webp(img, f'ui/{name}.webp')
        manifest[name] = dict(file=f'assets/ui/{name}.webp', w=img.size[0], h=img.size[1], ox=0.5, oy=0.5, kind='ui')
    return len(boxes)


# ---------------------------------------------------------------- main
def main():
    ids = sorted(f[:-4] for f in os.listdir(RAW) if f.endswith('.jpg'))
    only = sys.argv[1:]
    if only:
        ids = [i for i in ids if i in only]
        if os.path.exists(os.path.join(OUT, 'assets.json')):
            manifest.update(json.load(open(os.path.join(OUT, 'assets.json'))))
    total = 0
    for id_ in ids:
        if id_ in SHEETS:
            n = process_sheet(id_)
            print(f'sheet  {id_:22s} -> {n} items')
        elif id_ in ('elia_sheet', 'prof_sheet', 'machine_sheet'):
            # reference sheets are for art direction only; ship a small preview
            im = Image.open(os.path.join(RAW, id_ + '.jpg')).convert('RGB')
            continue
        elif id_.startswith(('bg_', 'scr_')):
            total += process_bg(id_)
        elif id_.startswith(('elia_p_', 'prof_p_')):
            total += process_cutout(id_, 'portrait')
        elif id_.startswith(('elia_', 'prof_')):
            total += process_cutout(id_, 'char', anchor_ref_cx=True)
        elif id_.startswith(('machine_', 'crystal_', 'npc_')):
            total += process_cutout(id_, 'char', anchor_ref_cx=True)
        elif id_.startswith('prop_'):
            total += process_cutout(id_, 'prop', max_dim=PROP_MAX)
        else:
            print('skip', id_)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'assets.json'), 'w') as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    mb = sum(os.path.getsize(os.path.join(dp, fn)) for dp, _, fns in os.walk(OUT) for fn in fns) / 1e6
    print(f'done: {len(manifest)} assets, {mb:.1f} MB in public/assets')


if __name__ == '__main__':
    main()
