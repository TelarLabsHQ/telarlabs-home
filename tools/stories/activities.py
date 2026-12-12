"""Six extra printable activity pages for every Telar Stories pack (A4, black-and-white friendly):
maze, dot-to-dot, word search, matching shadows, spot the difference, secret code.
Each page is drawn on a reportlab canvas by make_packs.build() from the story's EXTRA config."""
import math, os, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageOps
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4
from lineart import lineart

W, H = A4; M = 48
SITE = '/home/claude/telarlabs-home/stories-site/public/'
CH, BG = SITE + 'assets/ch/', SITE + 'assets/bg/'
TMP = '/tmp/claude-print/'; os.makedirs(TMP, exist_ok=True)

def _line(k):
    p = TMP + k + '-l.png'
    if not os.path.exists(p): lineart(CH + k + '.webp').save(p)
    return p

def _fit(c, path, x, y, w, h):
    """Draw an image file inside box (x, y, w, h), centred, keeping its shape."""
    im = Image.open(path); r = min(w / im.width, h / im.height); iw, ih = im.width * r, im.height * r
    c.drawImage(ImageReader(path), x + (w - iw) / 2, y + (h - ih) / 2, iw, ih, mask='auto'); return iw, ih

def head(c, title, sub):
    c.setFont('PB', 24); c.drawCentredString(W / 2, H - 70, title)
    c.setFont('P', 12); c.drawCentredString(W / 2, H - 92, sub)

# ---------------- 1. maze ----------------
def maze(c, d, slug, footer):
    m = d['maze']; head(c, 'Find the way!', m['say'])
    cols, rows = 9, 9; rnd = random.Random(slug + 'maze')
    top, bot = H - 235, 195; cell = min((W - 2 * M - 40) / cols, (top - bot) / rows)
    x0 = (W - cell * cols) / 2; y0 = bot + ((top - bot) - cell * rows) / 2
    walls = {(x, y): [True, True, True, True] for x in range(cols) for y in range(rows)}  # N E S W
    seen = {(0, rows - 1)}; st = [(0, rows - 1)]
    D = [(0, 1, 0, 2), (1, 0, 1, 3), (0, -1, 2, 0), (-1, 0, 3, 1)]
    while st:
        x, y = st[-1]; nb = [(x + dx, y + dy, a, b) for dx, dy, a, b in D if (x + dx, y + dy) in walls and (x + dx, y + dy) not in seen]
        if not nb: st.pop(); continue
        nx, ny, a, b = rnd.choice(nb); walls[(x, y)][a] = False; walls[(nx, ny)][b] = False; seen.add((nx, ny)); st.append((nx, ny))
    walls[(0, rows - 1)][0] = False; walls[(cols - 1, 0)][2] = False   # way in at the top left, way out at the bottom right
    c.setLineWidth(3.2); c.setLineCap(1)
    for (x, y), w4 in walls.items():
        X, Y = x0 + x * cell, y0 + y * cell
        if w4[0]: c.line(X, Y + cell, X + cell, Y + cell)
        if w4[1]: c.line(X + cell, Y, X + cell, Y + cell)
        if w4[2]: c.line(X, Y, X + cell, Y)
        if w4[3]: c.line(X, Y, X, Y + cell)
    mx1, my1 = x0 + cell * cols, y0 + cell * rows
    _fit(c, _line(m['a']), M, my1 + 6, 160, H - 108 - my1 - 6)
    _fit(c, _line(m['b']), W - M - 160, 62, 160, y0 - 68)
    c.setFont('PB', 13); c.drawString(M + 165, my1 + 12, 'START  ↓'.replace('↓', ''))
    c.drawRightString(W - M - 165, y0 - 22, 'FINISH')
    footer(c); c.showPage()

# ---------------- 2. dot-to-dot ----------------
def dots(c, d, slug, footer):
    k, n = d['dots'], d.get('ndots', 34); name = d.get('dotname', '')
    head(c, 'Dot-to-dot', f'Join the dots from 1 to {n} to finish the picture' + (f' of {name}.' if name else '.'))
    hpx = 1400; im = Image.open(CH + k + '.webp').convert('RGBA'); im = im.resize((round(im.width * hpx / im.height), hpx), Image.LANCZOS)
    a = (np.asarray(im)[..., 3] > 128).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    cs, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cnt = max(cs, key=cv2.contourArea)[:, 0, :].astype(float)
    cnt = cv2.approxPolyDP(cnt.astype(np.float32).reshape(-1, 1, 2), 6, True)[:, 0, :].astype(float)   # smooth the fuzzy hair/fur
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(np.vstack([cnt, cnt[:1]]), axis=0).T))]; L = seg[-1]
    top = np.argmin(cnt[:, 1]); start = seg[top]
    pts = []
    for i in range(n):
        s = (start + L * i / n) % L; j = np.searchsorted(seg, s, 'right') - 1; t = (s - seg[j]) / max(seg[j + 1] - seg[j], 1e-6)
        p0, p1 = cnt[j % len(cnt)], cnt[(j + 1) % len(cnt)]; pts.append(p0 + t * (p1 - p0))
    pts = np.array(pts)
    la = np.asarray(lineart(CH + k + '.webp', h=hpx).convert('L')) < 128
    inner = cv2.erode(a, np.ones((31, 31), np.uint8)).astype(bool)
    keep = np.where(la & inner, 0, 255).astype(np.uint8)
    p = TMP + k + '-dots.png'; Image.fromarray(keep, 'L').save(p)
    bx, by, bw, bh = M + 20, 120, W - 2 * M - 40, H - 250
    r = min(bw / im.width, bh / im.height); ox = bx + (bw - im.width * r) / 2; oy = by + (bh - im.height * r) / 2
    c.drawImage(ImageReader(p), ox, oy, im.width * r, im.height * r, mask='auto')
    cx, cy = pts[:, 0].mean(), pts[:, 1].mean()
    for i, (px, py) in enumerate(pts, 1):
        X, Y = ox + px * r, oy + (im.height - py) * r
        c.setFillGray(0); c.circle(X, Y, 4.2, fill=1)
        vx, vy = px - cx, -(py - cy); l = math.hypot(vx, vy) or 1
        c.setFont('PB' if i == 1 else 'P', 11 if i == 1 else 10); c.drawCentredString(X + vx / l * 14, Y + vy / l * 14 - 3.5, str(i))
    footer(c); c.showPage()

# ---------------- 3. word search ----------------
def words(c, d, slug, footer):
    ws = [w.upper() for w in d['words']]; N = 10; rnd = random.Random(slug + 'ws')
    for _ in range(400):
        g = [[''] * N for _ in range(N)]; ok = True
        for w in sorted(ws, key=len, reverse=True):
            for _ in range(200):
                dx, dy = rnd.choice([(1, 0), (1, 0), (0, 1)]); x = rnd.randrange(N - (len(w) - 1) * dx); y = rnd.randrange(N - (len(w) - 1) * dy)
                if all(g[y + i * dy][x + i * dx] in ('', ch) for i, ch in enumerate(w)):
                    for i, ch in enumerate(w): g[y + i * dy][x + i * dx] = ch
                    break
            else: ok = False; break
        if ok: break
    AL = 'ABCDEFGHIJKLMNOPRSTUWY'
    head(c, 'Word search', 'Find the words from the story. They go across (left to right) or down.')
    cell = 38; x0 = (W - cell * N) / 2; y0 = H - 140 - cell * N
    c.setLineWidth(2); c.roundRect(x0 - 10, y0 - 10, cell * N + 20, cell * N + 20, 12)
    c.setFont('PB', 19)
    for y in range(N):
        for x in range(N):
            ch = g[y][x] or rnd.choice(AL)
            c.drawCentredString(x0 + x * cell + cell / 2, y0 + (N - 1 - y) * cell + 11, ch)
    c.setFont('PB', 13); c.drawString(M, y0 - 50, 'Words to find:')
    c.setFont('P', 15); colw = (W - 2 * M) / 3
    for i, w in enumerate(ws):
        X = M + (i % 3) * colw; Y = y0 - 80 - (i // 3) * 30
        c.setLineWidth(1.4); c.rect(X, Y - 2, 13, 13); c.drawString(X + 22, Y, w)
    footer(c); c.showPage()

# ---------------- 4. matching shadows ----------------
def match(c, d, slug, footer):
    items = d['match']; head(c, 'Match the shadows', 'Draw a line from each friend to their shadow.')
    order = list(range(len(items))); rnd = random.Random(slug + 'm'); rnd.shuffle(order)
    if order == list(range(len(items))): order = order[1:] + order[:1]
    n = len(items); top = H - 130; rowh = (top - 110) / n; box = rowh - 34
    for i, (k, name) in enumerate(items):
        y = top - (i + 1) * rowh + 26
        _fit(c, _line(k), M, y, box * 1.1, box)
        c.setFont('PB', 12); c.drawCentredString(M + box * 0.55, y - 16, name)
        c.setFillGray(0); c.circle(M + box * 1.1 + 22, y + box / 2, 5, fill=1)
        j = order[i]; kk = items[j][0]
        im = Image.open(CH + kk + '.webp').convert('RGBA'); sh = Image.new('RGBA', im.size, (70, 70, 70, 0)); sh.putalpha(im.getchannel('A').point(lambda v: 255 if v > 128 else 0))
        p = TMP + kk + '-sh.png'; sh.save(p)
        bx = W - M - box * 1.1; _fit(c, p, bx, y, box * 1.1, box)
        c.circle(bx - 22, y + box / 2, 5, fill=1)
    footer(c); c.showPage()

# ---------------- 5. spot the difference ----------------
def _scene(bg, chars):
    im = Image.open(BG + bg + '.webp').convert('RGBA').resize((1280, 720)); boxes = []
    for k, x, y, h, *opt in chars:
        ch = Image.open(CH + k + '.webp').convert('RGBA'); ch = ch.resize((round(ch.width * h / ch.height), h))
        if opt and opt[0]: ch = ImageOps.mirror(ch)
        im.alpha_composite(ch, (x - ch.width // 2, y - h)); boxes.append((x - ch.width // 2, y - h, x + ch.width // 2, y))
    return im, boxes

def _star(dr, cx, cy, r, fill):
    pts = [(cx + (r if i % 2 == 0 else r * .45) * math.sin(i * math.pi / 5), cy - (r if i % 2 == 0 else r * .45) * math.cos(i * math.pi / 5)) for i in range(10)]
    dr.polygon(pts, fill=fill, outline=(60, 40, 0), width=3)

def _heart(dr, cx, cy, r, fill):
    dr.ellipse((cx - r, cy - r * .8, cx, cy + r * .2), fill=fill); dr.ellipse((cx, cy - r * .8, cx + r, cy + r * .2), fill=fill)
    dr.polygon([(cx - r * .97, cy - r * .15), (cx + r * .97, cy - r * .15), (cx, cy + r)], fill=fill)

def spot(c, d, slug, footer):
    bg, chars = d['spot']; rnd = random.Random(slug + 'sp')
    a, boxes = _scene(bg, chars)
    flip_i = 0; hue_i = 1 if len(chars) > 1 else 0
    ch2 = [list(x) + [False] for x in chars]; ch2[flip_i][-1] = True
    b, _ = _scene(bg, [tuple(x) for x in ch2])
    # recolour one character in the second picture
    k, x, y, h = chars[hue_i][:4]; spr = Image.open(CH + k + '.webp').convert('RGBA'); spr = spr.resize((round(spr.width * h / spr.height), h))
    if hue_i == flip_i: spr = ImageOps.mirror(spr)
    hsv = np.array(spr.convert('RGB').convert('HSV')); hsv[..., 0] = (hsv[..., 0].astype(int) + 85) % 256
    rec = Image.fromarray(hsv, 'HSV').convert('RGBA'); rec.putalpha(spr.getchannel('A'))
    sat = np.array(spr.convert('RGB').convert('HSV'))[..., 1] > 60          # only clearly coloured parts (clothes), not skin/outline
    m = Image.fromarray((sat & (np.array(spr.getchannel('A')) > 128)).astype(np.uint8) * 255)
    b.paste(rec, (x - spr.width // 2, y - h), m)
    # free spots for added things (away from the characters and the top caption band)
    def free():
        for _ in range(500):
            px, py = rnd.randint(90, 1190), rnd.randint(230, 640)
            if all(not (bx0 - 50 < px < bx1 + 50 and by0 - 50 < py < by1 + 50) for bx0, by0, bx1, by1 in boxes + used): used.append((px - 40, py - 40, px + 40, py + 40)); return px, py
        return 640, 400
    used = []
    da, db = ImageDraw.Draw(a), ImageDraw.Draw(b)
    p = free(); _heart(db, *p, 30, (230, 60, 90))                 # added in picture 2
    p = free(); _star(da, *p, 34, (255, 210, 40))                 # missing in picture 2
    p = free(); db.ellipse((p[0] - 26, p[1] - 26, p[0] + 26, p[1] + 26), fill=(255, 255, 255), outline=(30, 30, 30), width=4)   # a ball
    db.arc((p[0] - 26, p[1] - 40, p[0] + 26, p[1] + 12), 20, 160, fill=(30, 30, 30), width=3); db.arc((p[0] - 26, p[1] - 12, p[0] + 26, p[1] + 40), 200, 340, fill=(30, 30, 30), width=3)
    head(c, 'Spot the difference', 'Find 5 things that are different in the bottom picture. Circle them!')
    iw = W - 2 * M; ih = iw * 9 / 16
    for i, im in enumerate((a, b)):
        pth = TMP + f'{slug}-spot{i}.jpg'; im.convert('RGB').resize((1280, 720)).save(pth, quality=88)
        y = H - 120 - ih - i * (ih + 26); c.drawImage(pth, M, y, iw, ih); c.setLineWidth(1.5); c.rect(M, y, iw, ih)
    nm = d.get('names', {})
    n1 = nm.get(chars[flip_i][0], 'one friend'); n2 = nm.get(chars[hue_i][0], 'one friend')
    ans = f'Answers: {n1} faces the other way · {n2} has new colors · a heart was added · the star is missing · a ball was added'
    c.setFont('P', 8.5); c.setFillGray(.5); c.drawString(M, 60, ans); c.setFillGray(0)
    footer(c); c.showPage()

# ---------------- 6. secret code ----------------
def code(c, d, slug, footer):
    msg = d['code'].upper(); head(c, 'Crack the secret code', 'Use the key to find the letter for each number. Write it in the box.')
    AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    kw = (W - 2 * M) / 13; y = H - 140
    c.setLineWidth(1.2)
    for i, ch in enumerate(AZ):
        X = M + (i % 13) * kw; Y = y - (i // 13) * 50
        c.roundRect(X + 2, Y - 36, kw - 4, 40, 6); c.setFont('PB', 14); c.drawCentredString(X + kw / 2, Y - 14, ch)
        c.setFont('P', 10); c.drawCentredString(X + kw / 2, Y - 30, str(i + 1))
    # message, word-wrapped into rows of boxes
    bw = 34; gap = 16; maxw = W - 2 * M; rows = [[]]; wcur = 0
    for wd in msg.split():
        need = len(wd) * bw + (gap if rows[-1] else 0)
        if wcur + need > maxw and rows[-1]: rows.append([]); wcur = 0; need = len(wd) * bw
        rows[-1].append(wd); wcur += need
    y = H - 300
    for row in rows:
        tw = sum(len(wd) * bw for wd in row) + gap * (len(row) - 1); X = (W - tw) / 2
        for wd in row:
            for ch in wd:
                if ch in AZ:
                    c.setLineWidth(1.8); c.rect(X + 2, y, bw - 4, bw + 4); c.setFont('PB', 11); c.drawCentredString(X + bw / 2, y - 16, str(AZ.index(ch) + 1))
                else:
                    c.setFont('PB', 20); c.drawCentredString(X + bw / 2, y + 8, ch)
                X += bw
            X += gap
        y -= 88
    if d.get('codehint'):
        c.setFont('P', 11); c.drawCentredString(W / 2, y - 6, d['codehint'])
    c.setFont('P', 8.5); c.setFillGray(.5); c.drawString(M, 60, 'Answer: ' + d['code']); c.setFillGray(0)
    footer(c); c.showPage()

PAGES = [maze, dots, words, match, spot, code]
DESC = [('Find the way!', 'A maze to help one story friend reach another.'),
        ('Dot-to-dot', 'Join the numbered dots to finish a character from the story.'),
        ('Word search', 'Find words from the story, across and down.'),
        ('Match the shadows', 'Draw a line from each character to the right shadow.'),
        ('Spot the difference', 'Two pictures from the story with five differences to find.'),
        ('Crack the secret code', 'Use the number key to reveal a message from the story.')]
