"""InvOnly Jobs Instagram post generator.

Usage:
    python3 social/generate.py social/queue/2026-12-18.json

The JSON file holds a list of posts. Each post:
    {"slug": "2026-12-18-1-spam-calls", "template": "<name>", ...template fields..., "caption": "..."}

Output: public/social/<slug>/slide-1.jpg ... (or reel.mp4 for reels), served at
https://invonly.in/social/<slug>/<file> after the next Vercel deploy.

Templates (see social/GUIDE.md for when to use each):
  highlight  carousel, off-white, bold text, yellow marker highlight
             fields: slides = [[row, ...], ...]; row = [text, size, bold, highlight, muted, gap_after]
  chat       carousel, navy, Q&A chat bubbles, CTA slide added automatically
             fields: cover = ["line 1", "line 2"], cover_sub = "...", qa = [["question", "answer"], ...]
  notes      single image, phone-notes screenshot look
             fields: title = "...", items = [[text, bold], ...]  (use ["", false] for a blank line)
  textpost   single image, plain text post from @invonly_jobs
             fields: paras = ["...", "", "..."]  ("" = blank line)
  reel       9:16 video, phone-notes text typing itself out
             fields: title = "...", lines = [[text, bold, pause_seconds], ...]
"""
import json, math, os, random, subprocess, sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public", "social")
FD = "/usr/share/fonts/truetype/liberation/"
SANS, SANS_B = FD + "LiberationSans-Regular.ttf", FD + "LiberationSans-Bold.ttf"
W, H = 1080, 1350

INK, GREY_W, HL = (22, 22, 22), (125, 120, 112), (255, 222, 89)
OFF = (250, 247, 242)
NOTES_GREY, NOTES_Y = (142, 142, 147), (227, 166, 22)


def f(path, size):
    return ImageFont.truetype(path, size)


def wrap(d, text, font, maxw):
    out, cur = [], ""
    for w in text.split(" "):
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            out.append(cur)
            cur = w
    out.append(cur)
    return out


def save_jpg(im, folder, name):
    im.convert("RGB").save(os.path.join(folder, name), "JPEG", quality=92)


# ---------- highlight ----------
def _marker(im, x0, y0, x1, y1, rnd):
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    j = lambda: rnd.randint(-6, 6)
    d.polygon([(x0 - 10 + j(), y0 + 8 + j()), (x1 + 12 + j(), y0 + 2 + j()),
               (x1 + 8 + j(), y1 + 4 + j()), (x0 - 6 + j(), y1 + 8 + j())], fill=HL + (235,))
    im.alpha_composite(layer)


def t_highlight(post, folder):
    rnd = random.Random(post["slug"])
    slides = post["slides"]
    for n, rows in enumerate(slides, 1):
        im = Image.new("RGBA", (W, H), OFF + (255,))
        d = ImageDraw.Draw(im)
        total_h = sum(int(r[1] * 1.2) + r[5] for r in rows)
        y = (H - total_h) // 2 - 40
        pos = []
        for text, size, bold, hl, muted, gap in rows:
            font = f(SANS_B if bold else SANS, size)
            maxw = W - 180
            while text and d.textlength(text, font=font) > maxw and size > 30:
                size -= 2
                font = f(SANS_B if bold else SANS, size)
            if hl and text:
                _marker(im, 90, y + int(size * 0.15), 90 + d.textlength(text, font=font), y + int(size), rnd)
            pos.append((y, text, font, GREY_W if muted else INK))
            y += int(size * 1.2) + gap
        d = ImageDraw.Draw(im)
        for yy, text, font, col in pos:
            d.text((90, yy), text, font=font, fill=col)
        d.text((90, H - 110), "@invonly_jobs", font=f(SANS_B, 30), fill=INK)
        right = f"{n}/{len(slides)}" + ("   swipe →" if n < len(slides) else "")
        d.text((W - 90 - d.textlength(right, font=f(SANS, 30)), H - 110), right, font=f(SANS, 30), fill=GREY_W)
        save_jpg(im, folder, f"slide-{n}.jpg")
    return [f"slide-{n}.jpg" for n in range(1, len(slides) + 1)]


# ---------- chat (cairo) ----------
def t_chat(post, folder):
    import cairocffi as cairo
    NAVY, NAVY2 = (15 / 255, 27 / 255, 45 / 255), (31 / 255, 47 / 255, 72 / 255)
    GOLD, IVORY, MUTED = (214 / 255, 172 / 255, 48 / 255), (248 / 255, 245 / 255, 238 / 255), (150 / 255, 160 / 255, 178 / 255)

    def font(ctx, size, bold=False):
        ctx.select_font_face("Liberation Sans", cairo.FONT_SLANT_NORMAL,
                             cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
        ctx.set_font_size(size)

    def cwrap(ctx, text, maxw):
        lines, cur = [], ""
        for w in text.split(" "):
            t = (cur + " " + w).strip()
            if ctx.text_extents(t)[4] <= maxw:
                cur = t
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
        return lines

    def rrect(ctx, x, y, w, h, r):
        ctx.new_path()
        ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
        ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
        ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
        ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
        ctx.close_path()

    def mark(ctx, cx, cy, r):
        ctx.set_source_rgb(*IVORY)
        ctx.set_line_width(r * 0.16)
        ctx.new_path()
        ctx.arc(cx, cy, r, 0, 2 * math.pi)
        ctx.stroke()
        ctx.set_source_rgb(*GOLD)
        dr, dy = r * 0.22, cy - r * 0.22
        ctx.new_path()
        ctx.arc(cx, dy, dr, 0, 2 * math.pi)
        ctx.fill()
        ctx.move_to(cx - r * 0.13, dy + dr * 0.6)
        ctx.line_to(cx + r * 0.13, dy + dr * 0.6)
        ctx.line_to(cx + r * 0.24, cy + r * 0.52)
        ctx.line_to(cx - r * 0.24, cy + r * 0.52)
        ctx.close_path()
        ctx.fill()

    total = 2 + len(post["qa"])

    def base(n):
        surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
        ctx = cairo.Context(surf)
        ctx.set_source_rgb(*NAVY)
        ctx.paint()
        mark(ctx, 112, 112, 26)
        font(ctx, 30, True)
        ctx.set_source_rgb(*IVORY)
        ctx.move_to(158, 123)
        ctx.show_text("InvOnly Jobs")
        font(ctx, 28)
        ctx.set_source_rgb(*MUTED)
        t = f"{n}/{total}"
        ctx.move_to(W - 90 - ctx.text_extents(t)[4], 123)
        ctx.show_text(t)
        return surf, ctx

    def bubble(ctx, text, y, side, size):
        font(ctx, size, bold=(side == "left"))
        lines = cwrap(ctx, text, 760)
        lh = size * 1.3
        tw = max(ctx.text_extents(l)[4] for l in lines)
        pad = 38
        bw, bh = tw + 2 * pad, len(lines) * lh + 2 * pad - (lh - size)
        x = 90 if side == "left" else W - 90 - bw
        ctx.set_source_rgb(*(NAVY2 if side == "left" else GOLD))
        rrect(ctx, x, y, bw, bh, 40)
        ctx.fill()
        ctx.set_source_rgb(*(IVORY if side == "left" else NAVY))
        ty = y + pad + size * 0.85
        for l in lines:
            ctx.move_to(x + pad, ty)
            ctx.show_text(l)
            ty += lh
        return y + bh

    def label(ctx, text, y, side):
        font(ctx, 32)
        ctx.set_source_rgb(*MUTED)
        x = 100 if side == "left" else W - 100 - ctx.text_extents(text)[4]
        ctx.move_to(x, y)
        ctx.show_text(text)

    files = []
    surf, ctx = base(1)
    font(ctx, 104, True)
    ctx.set_source_rgb(*IVORY)
    y = 500
    for l in post["cover"]:
        ctx.move_to(90, y)
        ctx.show_text(l)
        y += 124
    font(ctx, 104, True)
    x1 = 90 + ctx.text_extents(post["cover"][-1])[4]
    ctx.set_source_rgb(*GOLD)
    ctx.set_line_width(9)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    yy = y - 90
    ctx.move_to(90, yy + 6)
    ctx.curve_to(90 + (x1 - 90) * 0.3, yy - 4, 90 + (x1 - 90) * 0.7, yy + 10, x1, yy)
    ctx.stroke()
    font(ctx, 44)
    ctx.set_source_rgb(*MUTED)
    ctx.move_to(90, y + 40)
    ctx.show_text(post.get("cover_sub", "swipe →"))
    surf.write_to_png(os.path.join(folder, "s1.png"))
    for i, (q, a) in enumerate(post["qa"]):
        surf, ctx = base(i + 2)
        label(ctx, "you", 360, "left")
        y = bubble(ctx, q, 385, "left", 62)
        label(ctx, "InvOnly", y + 100, "right")
        bubble(ctx, a, y + 125, "right", 56)
        surf.write_to_png(os.path.join(folder, f"s{i + 2}.png"))
    surf, ctx = base(total)
    mark(ctx, W / 2, 470, 120)
    font(ctx, 84, True)
    ctx.set_source_rgb(*IVORY)
    for i, l in enumerate(post.get("cta", ["sounds like you?", "apply in 2 minutes."])):
        ctx.move_to((W - ctx.text_extents(l)[4]) / 2, 720 + i * 104)
        ctx.show_text(l)
    font(ctx, 56, True)
    t = "invonly.in"
    tw = ctx.text_extents(t)[4]
    ctx.set_source_rgb(*GOLD)
    rrect(ctx, (W - tw) / 2 - 44, 920, tw + 88, 100, 50)
    ctx.fill()
    ctx.set_source_rgb(*NAVY)
    ctx.move_to((W - tw) / 2, 988)
    ctx.show_text(t)
    font(ctx, 36)
    ctx.set_source_rgb(*MUTED)
    ctx.move_to((W - ctx.text_extents("link in bio")[4]) / 2, 1090)
    ctx.show_text("link in bio")
    surf.write_to_png(os.path.join(folder, f"s{total}.png"))
    for n in range(1, total + 1):
        p = os.path.join(folder, f"s{n}.png")
        save_jpg(Image.open(p), folder, f"slide-{n}.jpg")
        os.remove(p)
        files.append(f"slide-{n}.jpg")
    return files


# ---------- notes ----------
def t_notes(post, folder):
    im = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    d.text((50, 60), "‹ Notes", font=f(SANS, 42), fill=NOTES_Y)
    d.text((W - 170, 60), "Done", font=f(SANS_B, 42), fill=NOTES_Y)
    d.text((W // 2, 170), post.get("date_label", ""), font=f(SANS, 30), fill=NOTES_GREY, anchor="mm")
    y = 250
    for ln in wrap(d, post["title"], f(SANS_B, 72), W - 130):
        d.text((60, y), ln, font=f(SANS_B, 72), fill=INK)
        y += 88
    y += 30
    for text, bold in post["items"]:
        if not text:
            y += 36
            continue
        font = f(SANS_B if bold else SANS, 54)
        for ln in wrap(d, text, font, W - 130):
            d.text((60, y), ln, font=font, fill=INK)
            y += 71
        y += 10
    save_jpg(im, folder, "slide-1.jpg")
    return ["slide-1.jpg"]


# ---------- textpost ----------
def t_textpost(post, folder):
    im = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    size = 58
    lines = []
    for p in post["paras"]:
        lines += [None] if not p else wrap(d, p, f(SANS, size), W - 160)
    lh = int(size * 1.3)
    body = sum(lh if l else 30 for l in lines)
    top = (H - (140 + body + 90)) // 2
    d.ellipse([80, top, 200, top + 120], fill=(15, 27, 45))
    d.ellipse([122, top + 30, 158, top + 66], fill=(214, 172, 48))
    d.polygon([(132, top + 60), (148, top + 60), (154, top + 92), (126, top + 92)], fill=(214, 172, 48))
    d.text((225, top + 22), "InvOnly Jobs", font=f(SANS_B, 40), fill=INK)
    d.text((225, top + 72), "@invonly_jobs", font=f(SANS, 34), fill=(120, 120, 125))
    y = top + 160
    for l in lines:
        if l is None:
            y += 30
            continue
        d.text((80, y), l, font=f(SANS, size), fill=INK)
        y += lh
    save_jpg(im, folder, "slide-1.jpg")
    return ["slide-1.jpg"]


# ---------- reel ----------
def t_reel(post, folder):
    RW, RH, FPS = 1080, 1920, 30
    fR, fB, fT = f(SANS, 54), f(SANS_B, 54), f(SANS_B, 76)
    base = Image.new("RGB", (RW, RH), (255, 255, 255))
    bd = ImageDraw.Draw(base)
    bd.text((60, 150), "‹ Notes", font=f(SANS, 46), fill=NOTES_Y)
    bd.text((RW - 200, 150), "Done", font=f(SANS_B, 46), fill=NOTES_Y)
    bd.text((RW // 2, 290), post.get("date_label", ""), font=f(SANS, 32), fill=NOTES_GREY, anchor="mm")
    items, y = [], 380
    tl = [(y + i * 94, t, fT) for i, t in enumerate(wrap(bd, post["title"], fT, RW - 140))]
    items.append((tl, 1.2))
    y = tl[-1][0] + 94 + 40
    for text, bold, pause in post["lines"]:
        if not text:
            y += 40
            continue
        font = fB if bold else fR
        ls = []
        for t in wrap(bd, text, font, RW - 140):
            ls.append((y, t, font))
            y += 72
        y += 14
        items.append((ls, pause))
    out = os.path.join(folder, "reel.mp4")
    tmp = os.path.join(folder, "reel.tmp.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{RW}x{RH}", "-r", str(FPS),
                           "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                           "-movflags", "+faststart", tmp],
                          stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    done = base.copy()

    def emit(img, n=1):
        b = img.tobytes()
        for _ in range(n):
            ff.stdin.write(b)

    emit(done, int(0.4 * FPS))
    for ls, pause in items:
        for ly, text, font in ls:
            for k in range(3, len(text) + 3, 3):
                fr = done.copy()
                d = ImageDraw.Draw(fr)
                part = text[:k]
                d.text((70, ly), part, font=font, fill=INK)
                cx = 70 + d.textlength(part, font=font) + 4
                d.rectangle([cx, ly + 4, cx + 4, ly + font.size + 6], fill=NOTES_Y)
                emit(fr)
            ImageDraw.Draw(done).text((70, ly), text, font=font, fill=INK)
        emit(done, int(pause * FPS))
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg failed")
    os.rename(tmp, out)
    save_jpg(done, folder, "cover.jpg")
    return ["reel.mp4"]


TEMPLATES = {"highlight": t_highlight, "chat": t_chat, "notes": t_notes, "textpost": t_textpost, "reel": t_reel}


def main(spec_path):
    posts = json.load(open(spec_path))
    result = []
    for post in posts:
        folder = os.path.join(PUB, post["slug"])
        os.makedirs(folder, exist_ok=True)
        files = TEMPLATES[post["template"]](post, folder)
        urls = [f"https://invonly.in/social/{post['slug']}/{x}" for x in files]
        result.append({"slug": post["slug"], "template": post["template"], "urls": urls})
        print(json.dumps(result[-1]))
    return result


if __name__ == "__main__":
    main(sys.argv[1])
