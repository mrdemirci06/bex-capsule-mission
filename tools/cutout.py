# -*- coding: utf-8 -*-
"""docs/anim-kit/ icindeki kesitlerin uzay zeminini saydama cevirir.
Kenarlardan tasirma (flood fill) kullanilir: nesnenin KENDI koyu bolgeleri korunur
(parlaklik esigi yontemi robotun koyu hatlarini da siliyordu).
Esik dusuk tutuldu (42): geriye kalan hafif koyu hale, videoda koyu gokyuzunun
uzerine bindirildiginde zaten gorunmez.
Calistirma: python tools/cutout.py"""
from PIL import Image
from collections import deque
import glob, os

# Nesneye gore esik: dron koyu lacivert, genel esikte tamamen siliniyordu
THRESH = 42
PER_FILE = {'drone': 30}

def luma(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]

def cutout(path):
    t = PER_FILE.get(os.path.splitext(os.path.basename(path))[0], THRESH)
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    px = im.load()
    bg, q = set(), deque()
    for x in range(w):
        for y in (0, h - 1):
            if luma(px[x, y]) < t and (x, y) not in bg:
                bg.add((x, y)); q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if luma(px[x, y]) < t and (x, y) not in bg:
                bg.add((x, y)); q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in bg and luma(px[nx, ny]) < t:
                bg.add((nx, ny)); q.append((nx, ny))
    for (x, y) in bg:
        r, g, b, _ = px[x, y]
        px[x, y] = (r, g, b, 0)
    # Arta kalan kucuk lekeleri (arka plan yildizlari) sil
    seen = set()
    for sx in range(w):
        for sy in range(h):
            if px[sx, sy][3] == 0 or (sx, sy) in seen:
                continue
            comp, dq = [], deque([(sx, sy)])
            seen.add((sx, sy))
            while dq:
                x, y = dq.popleft(); comp.append((x, y))
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and px[nx, ny][3] > 0:
                        seen.add((nx, ny)); dq.append((nx, ny))
            if len(comp) < 220:                       # yildiz noktasi buyuklugu
                for (x, y) in comp:
                    r, g, b, _ = px[x, y]; px[x, y] = (r, g, b, 0)
    im.save(path)
    return len(bg), w * h

for f in sorted(glob.glob('docs/anim-kit/*.png')):
    n, tot = cutout(f)
    print(f'  {os.path.basename(f):14} zemin %{round(100*n/tot)}')
