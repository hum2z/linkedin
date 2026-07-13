#!/usr/bin/env python3
"""Draw the Clawd mascot as pixel art and animate him dancing -> clawd_dance.gif"""
import math
from PIL import Image, ImageDraw

# ---- palette ----
ORANGE  = (216, 119, 90)
ORANGE2 = (198, 104, 78)   # subtle shading
WHITE   = (250, 250, 248)
BLACK   = (44, 42, 48)
BG      = (244, 241, 234)  # warm light background

# Body sprite as an ASCII grid.
#  W=white outline  O=orange  o=orange shade  B=black eye  .=empty
BODY = [
    "...WWWWWWWWWW...",
    "..WOOOOOOOOOOW..",
    ".WOOOOOOOOOOOOW.",
    "WOOBBOOOOOOBBOOW",
    "WOOBBOOOOOOBBOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    "WOOOOOOOOOOOOOOW",
    ".WOooOOOOOOooOW.",
    "..WWWWWWWWWWWW..",
]
COLORMAP = {"W": WHITE, "O": ORANGE, "o": ORANGE2, "B": BLACK}

BW = len(BODY[0])          # body width in logical px
BH = len(BODY)             # body height
LEG_XS = [2, 6, 9, 13]     # left edge (logical x) of each leg
CANVAS_W = BW + 4          # padding room
CANVAS_H = BH + 6          # room for legs
OX = 2                     # body x offset inside canvas


def draw_sprite(t):
    """Return an RGBA logical-size sprite for phase t in [0,1)."""
    img = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    px = img.load()

    # body
    for y, row in enumerate(BODY):
        for x, c in enumerate(row):
            if c != ".":
                px[OX + x, y] = COLORMAP[c] + (255,)

    # legs: alternate kicking for a dance feel
    d = ImageDraw.Draw(img)
    for i, lx in enumerate(LEG_XS):
        phase = t + (0.5 if i % 2 else 0.0)
        length = 3 + int(round(1.5 * (1 + math.sin(2 * math.pi * phase))))  # 3..6
        x0 = OX + lx
        top = BH - 1
        # white outline leg
        d.rectangle([x0 - 1, top, x0 + 2, top + length], fill=WHITE + (255,))
        # orange inner
        d.rectangle([x0, top, x0 + 1, top + length - 1], fill=ORANGE + (255,))
        # white foot
        d.rectangle([x0 - 1, top + length, x0 + 2, top + length], fill=WHITE + (255,))
    return img


def build_gif(path, frames=16, scale=14, fps=14):
    imgs = []
    for f in range(frames):
        t = f / frames
        sprite = draw_sprite(t)
        big = sprite.resize((CANVAS_W * scale, CANVAS_H * scale), Image.NEAREST)

        # dance transforms: sway (rotate) + bounce (translate up)
        angle = 11 * math.sin(2 * math.pi * t)
        bounce = int(round(10 * scale / 14 * abs(math.sin(2 * math.pi * t))))
        big = big.rotate(angle, resample=Image.BICUBIC, expand=True)

        frame = Image.new("RGB", (CANVAS_W * scale, (CANVAS_H + 3) * scale), BG)
        fx = (frame.width - big.width) // 2
        fy = (frame.height - big.height) - scale - bounce
        frame.paste(big, (fx, fy), big)
        imgs.append(frame)

    imgs[0].save(
        path, save_all=True, append_images=imgs[1:],
        duration=int(1000 / fps), loop=0, optimize=True, disposal=2,
    )
    print("wrote", path, "size", imgs[0].size, "frames", len(imgs))


if __name__ == "__main__":
    build_gif("clawd_dance.gif")
