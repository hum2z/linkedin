#!/usr/bin/env python3
"""Draw the Clawd mascot as pixel art and animate him dancing.

Generates a set of looping GIF variants:
  clawd_dance.gif        classic, cream background
  clawd_happy.gif        >‿< happy eyes
  clawd_dj.gif           headphones + content eyes
  clawd_transparent.gif  classic on a transparent background
  clawd_squad.gif        a row of three dancing out of phase
  clawd_vibing.gif       captioned "Vibing..."
"""
import math
from PIL import Image, ImageDraw, ImageFont

# ---- palette ----
ORANGE = (216, 119, 90)
ORANGE2 = (198, 104, 78)      # subtle shading
WHITE = (250, 250, 248)
BLACK = (44, 42, 48)
NAVY = (43, 58, 103)          # headphones
BG = (244, 241, 234)          # warm cream
INK = (74, 66, 58)            # caption text
KEY = (255, 0, 255)           # transparency color-key (never in sprite)

# Rectangular head: full block, white outline, orange fill.
#  W=white outline  O=orange  o=orange shade  .=empty
BODY = [
    "WWWWWWWWWWWWWWWW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOoOOOOOOOOOOoOW",
    "WWWWWWWWWWWWWWWW",
]
COLORMAP = {"W": WHITE, "O": ORANGE, "o": ORANGE2}

BW = len(BODY[0])
BH = len(BODY)
LEG_XS = [2, 6, 9, 13]
CANVAS_W = BW + 4
CANVAS_H = BH + 6
OX = 2                        # body x offset inside canvas
EYE_ROW = 3                  # top row of eyes
EYE_L, EYE_R = OX + 3, OX + 10  # left cols of each eye


def _px(img, x, y, color):
    img.putpixel((x, y), color + (255,))


def draw_eyes(img, variant):
    if variant == "happy":
        # left  >   right  <
        for (dx, dy) in [(0, 0), (1, 1), (0, 2)]:
            _px(img, EYE_L, EYE_ROW + dy, BLACK) if dx == 0 else _px(img, EYE_L + 1, EYE_ROW + dy, BLACK)
        for (dx, dy) in [(1, 0), (0, 1), (1, 2)]:
            _px(img, EYE_R + dx, EYE_ROW + dy, BLACK)
    elif variant == "dj":
        # content ^ ^ eyes (a shallow arc)
        for dx in (0, 1):
            _px(img, EYE_L + dx, EYE_ROW + 1, BLACK)
            _px(img, EYE_R + dx, EYE_ROW + 1, BLACK)
        _px(img, EYE_L, EYE_ROW, BLACK)
        _px(img, EYE_L + 1, EYE_ROW, BLACK)
        _px(img, EYE_R, EYE_ROW, BLACK)
        _px(img, EYE_R + 1, EYE_ROW, BLACK)
    else:  # classic: 2x2 square eyes
        for dx in (0, 1):
            for dy in (0, 1):
                _px(img, EYE_L + dx, EYE_ROW + dy, BLACK)
                _px(img, EYE_R + dx, EYE_ROW + dy, BLACK)


def draw_headphones(img):
    d = ImageDraw.Draw(img)
    # band across the top
    for x in range(OX + 2, OX + BW - 2):
        _px(img, x, 0, NAVY)
    _px(img, OX + 1, 1, NAVY)
    _px(img, OX + BW - 2, 1, NAVY)
    # ear cups on the sides
    d.rectangle([OX - 1, 2, OX, 5], fill=NAVY + (255,))
    d.rectangle([OX + BW - 1, 2, OX + BW, 5], fill=NAVY + (255,))


def draw_sprite(t, variant="classic"):
    img = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    for y, row in enumerate(BODY):
        for x, c in enumerate(row):
            if c != ".":
                _px(img, OX + x, y, COLORMAP[c])
    draw_eyes(img, variant)
    if variant == "dj":
        draw_headphones(img)

    d = ImageDraw.Draw(img)
    for i, lx in enumerate(LEG_XS):
        phase = t + (0.5 if i % 2 else 0.0)
        length = 3 + int(round(1.5 * (1 + math.sin(2 * math.pi * phase))))
        x0 = OX + lx
        top = BH - 1
        d.rectangle([x0 - 1, top, x0 + 2, top + length], fill=WHITE + (255,))
        d.rectangle([x0, top, x0 + 1, top + length - 1], fill=ORANGE + (255,))
        d.rectangle([x0 - 1, top + length, x0 + 2, top + length], fill=WHITE + (255,))
    return img


def posed_sprite(t, variant, scale):
    """Scaled + swayed + bounced RGBA sprite, plus its bounce offset."""
    sprite = draw_sprite(t, variant)
    big = sprite.resize((CANVAS_W * scale, CANVAS_H * scale), Image.NEAREST)
    angle = 11 * math.sin(2 * math.pi * t)
    big = big.rotate(angle, resample=Image.NEAREST, expand=True)
    bounce = int(round(10 * scale / 14 * abs(math.sin(2 * math.pi * t))))
    return big, bounce


def caption_strip(text, width, scale):
    """Blocky caption rendered small then upscaled to keep the pixel look."""
    font = ImageFont.load_default()
    tmp = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    box = ImageDraw.Draw(tmp).textbbox((0, 0), text, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    small = Image.new("RGBA", (tw + 2, th + 2), (0, 0, 0, 0))
    ImageDraw.Draw(small).text((1 - box[0], 1 - box[1]), text, font=font, fill=INK + (255,))
    up = 3
    big = small.resize((small.width * up, small.height * up), Image.NEAREST)
    if big.width > width:
        r = width / big.width
        big = big.resize((width, int(big.height * r)), Image.NEAREST)
    return big


def build_gif(path, variant="classic", frames=16, scale=14, fps=14,
              transparent=False, squad=1, caption=None):
    bg = KEY if transparent else BG
    sample, _ = posed_sprite(0, variant, scale)
    unit_w = sample.width
    gap = scale * 2
    fw = unit_w * squad + gap * (squad - 1) + scale * 4
    fh = (CANVAS_H + 3) * scale + (scale * 8 if caption else 0)

    imgs = []
    for f in range(frames):
        t = f / frames
        frame = Image.new("RGB", (fw, fh), bg)
        base_y = (CANVAS_H + 3) * scale
        total_w = unit_w * squad + gap * (squad - 1)
        start_x = (fw - total_w) // 2
        for s in range(squad):
            st = (t + s / max(squad, 1) * 0.66) % 1.0
            big, bounce = posed_sprite(st, variant, scale)
            fx = start_x + s * (unit_w + gap) + (unit_w - big.width) // 2
            fy = base_y - big.height - scale - bounce
            frame.paste(big, (fx, fy), big)
        if caption:
            cap = caption_strip(caption, fw - scale * 2, scale)
            cx = (fw - cap.width) // 2
            cy = base_y + scale
            frame.paste(cap, (cx, cy), cap)
        imgs.append(frame)

    save_kw = dict(save_all=True, append_images=imgs[1:],
                   duration=int(1000 / fps), loop=0, disposal=2)
    if transparent:
        pal = [im.convert("P", palette=Image.ADAPTIVE, colors=255) for im in imgs]
        # ensure KEY maps to a reserved transparent index
        out = []
        for im in imgs:
            p = im.convert("P", palette=Image.ADAPTIVE, colors=255)
            out.append(p)
        # find key index per frame via nearest palette entry to KEY
        first = out[0]
        first.save(path, save_all=True, append_images=out[1:],
                   duration=int(1000 / fps), loop=0, disposal=2,
                   transparency=_key_index(first), background=_key_index(first))
    else:
        imgs[0].save(path, optimize=True, **save_kw)
    print("wrote", path, "size", imgs[0].size, "frames", len(imgs))


def _key_index(p_img):
    pal = p_img.getpalette()
    best, bd = 0, 1e9
    for i in range(len(pal) // 3):
        r, g, b = pal[3 * i:3 * i + 3]
        d = (r - KEY[0]) ** 2 + (g - KEY[1]) ** 2 + (b - KEY[2]) ** 2
        if d < bd:
            bd, best = d, i
    return best


if __name__ == "__main__":
    build_gif("clawd_dance.gif", variant="classic")
    build_gif("clawd_happy.gif", variant="happy")
    build_gif("clawd_dj.gif", variant="dj")
    build_gif("clawd_transparent.gif", variant="classic", transparent=True)
    build_gif("clawd_squad.gif", variant="classic", squad=3)
    build_gif("clawd_vibing.gif", variant="happy", caption="Vibing...")
