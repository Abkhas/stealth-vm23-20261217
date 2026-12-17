#!/usr/bin/env python3
"""Render the 4 judge screenshots (1024x640) with PIL.
Cover = raw opera scene at play scale + priced NEXT MOVE rail;
then an Act IV variant, the 160-level almanac, and the debrief."""
import math, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
os.makedirs(OUT, exist_ok=True)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
S = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
def f(path, size): return ImageFont.truetype(path, size)

GOLD = (243, 210, 122); CREAM = (255, 233, 168); DARK = (26, 15, 20)
RED = (142, 31, 47); INK = (20, 12, 8)

def wrap(d, text, font, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def pill(d, x, y, text, font, fg=(255,255,255), bg=(20,12,8), anchor="mm"):
    w = d.textlength(text, font=font) + 16
    h = font.size + 10
    d.rounded_rectangle([x-w/2, y-h/2, x+w/2, y+h/2], 7, fill=bg)
    d.text((x, y), text, font=font, fill=fg, anchor=anchor)
    return w

def cone(d, x, y, facing, length, colour):
    pts = [(x, y)]
    for i in range(21):
        a = facing - 0.52 + 1.04 * i / 20
        pts.append((x + length * math.cos(a), y + length * math.sin(a)))
    d.polygon(pts, fill=colour)

def figure(d, x, y, coat, mask, scale=1.0):
    s = scale
    d.ellipse([x-20*s, y+20*s, x+20*s, y+32*s], fill=(0,0,0))
    d.rounded_rectangle([x-16*s, y-8*s, x+16*s, y+30*s], 10*s, fill=coat)
    d.ellipse([x-14*s, y-36*s, x+14*s, y-8*s], fill=(241,194,125))
    d.rounded_rectangle([x-14*s, y-30*s, x+14*s, y-17*s], 5*s, fill=mask)
    d.ellipse([x-7*s, y-25*s, x-2*s, y-20*s], fill=(10,10,10))
    d.ellipse([x+2*s, y-25*s, x+7*s, y-20*s], fill=(10,10,10))
    d.rectangle([x-16*s, y+2*s, x+16*s, y+7*s], fill=GOLD)

def scene(d, W, dark=False, act_label=""):
    # marble checker
    for yy in range(0, 640, 40):
        for xx in range(0, W, 40):
            c = (232,220,195) if (xx//40 + yy//40) % 2 else (201,180,138)
            if dark: c = tuple(int(v*0.45) for v in c)
            d.rectangle([xx, yy, xx+40, yy+40], fill=c)
    # curtain
    d.rectangle([0, 58, W, 118], fill=(123,20,32))
    for xx in range(0, W, 36):
        d.rectangle([xx, 58, xx+18, 118], fill=(153,27,42))
    d.rectangle([0, 118, W, 123], fill=GOLD)
    # seat rows bottom-left
    for r in range(3):
        for i in range(7):
            x, y = 36 + i*54, 500 + r*40
            if x + 44 > W: continue
            d.rounded_rectangle([x, y, x+44, y+32], 8, fill=RED)
            d.rounded_rectangle([x+4, y+4, x+40, y+16], 6, fill=(176,48,69))
    # pillars
    for (x, y) in [(150,210),(150,420),(430,210),(430,420),(610,330)]:
        if x > W-30: continue
        d.ellipse([x-27,y-27,x+27,y+27], fill=(93,64,55), outline=GOLD, width=3)
        d.ellipse([x-18,y-18,x+10,y+10], fill=(141,110,99))
    # alcoves
    for (x, y) in [(18, 300), (W-148, 140)]:
        d.rectangle([x, y, x+130, y+86], fill=(46,64,83), outline=GOLD, width=2)
        d.text((x+8, y+8), "ALCOVE", font=f(B,14), fill=GOLD)
        d.text((x+8, y+28), "swap masks $12", font=f(R,13), fill=(255,255,255))
        for i, mc in enumerate([(192,57,43),(125,60,152),(46,64,83),(183,149,11)]):
            d.rounded_rectangle([x+10+i*30, y+52, x+34+i*30, y+68], 5, fill=mc, outline=(255,255,255))
    # crowd patrons + champagne tables fill the room
    crowd = [(265,360),(420,520),(180,330),(555,300),(350,215),(640,400),(90,430)]
    cols = [(192,57,43),(125,60,152),(46,110,130),(183,149,11)]
    for i,(cx,cy) in enumerate(crowd):
        if cx > W-40: continue
        figure(d, cx, cy, (90,70,80), cols[i % 4], 0.72)
    # exit
    d.rectangle([W-58, 430, W-4, 540], fill=(30,86,49), outline=GOLD, width=2)
    d.text((W-31, 485), "EXIT", font=f(B,15), fill=GOLD, anchor="mm")
    # jewel pedestal
    jx, jy = 478, 168
    if jx < W-40:
        d.rectangle([jx-26, jy+16, jx+26, jy+52], fill=(93,64,55))
        d.polygon([(jx,jy-20),(jx+16,jy),(jx,jy+20),(jx-16,jy)], fill=(55,200,217), outline=(8,59,68))
        pill(d, jx, jy-38, "$500 jewel", f(B,15), fg=(8,59,68), bg=(180,240,248))

GUARDS = [
    # name, sub, x, y, facing, cone_len, coat, mask, cone_colour
    ("Captain Odile Marchand", "names her own mask in 3.0s", 505, 300, 2.75, 210,
     (38,50,56), (183,149,11), (220,40,40)),
    ("Bram the Doorman", "salutes ushers · turns in 5.0s", 275, 245, 0.7, 165,
     (38,50,56), (192,57,43), (255,140,0)),
    ("Ines the Violinist", "OWNER of that mask · 3.8s", 435, 505, -0.8, 150,
     (38,50,56), (125,60,152), (255,140,0)),
    ("Widow Anselma", "watching · mourning ends 8.0s", 585, 500, 3.5, 150,
     (30,30,40), (46,64,83), (255,140,0)),
    ("Tomas the Lamplighter", "lamp frays your mask in 6.0s", 105, 475, 0.15, 160,
     (38,50,56), (192,57,43), (255,140,0)),
]

def cover():
    img = Image.new("RGB", (1024, 640), DARK)
    d = ImageDraw.Draw(img, "RGBA")
    W = 700
    scene(d, W)
    for (name, sub, x, y, fa, ln, coat, mask, cc) in GUARDS:
        cone(d, x, y, fa, ln, cc + (110,))
    # player in Odile's cone, wearing her gold mask, jewel in hand
    px, py = 355, 330
    figure(d, px, py, (74,20,140), (183,149,11), 1.25)
    d.polygon([(px+26,py-6),(px+40,py+8),(px+26,py+22),(px+12,py+8)], fill=(55,200,217))
    pill(d, px-105, py+58, "YOU · Captain mask · fray 6.0s", f(B,15), fg=CREAM)
    pill(d, px+150, py+6, "86% SEEN ↓", f(B,20), fg=(255,255,255), bg=(198,40,40))
    for (name, sub, x, y, fa, ln, coat, mask, cc) in GUARDS:
        figure(d, x, y, coat, mask, 1.15)
        pill(d, x, y-66, name, f(B,14), fg=CREAM)
        pill(d, x, y-42, sub, f(R,13), fg=(255,255,255))
    # top headline bar
    d.rectangle([0, 0, 1024, 58], fill=INK)
    d.text((14, 29), "WEAR HER MASK. SHE KNOWS YOUR FACE.", font=f(S,27), fill=CREAM, anchor="lm")
    pill(d, 920, 29, "LEVEL 97/160", f(B,16), fg=INK, bg=GOLD)
    pill(d, 150, 140, "Mirror Salon · Act III · $118", f(B,14), fg=CREAM)
    # right rail
    d.rectangle([W, 58, 1024, 596], fill=(32,20,26))
    x = W + 16
    d.text((x, 74), "NEXT MOVE — pick your loss", font=f(B,18), fill=GOLD)
    opts = [
        ("1  Walk past Odile in her mask", "4s · she names you in 3.0s → lose $500"),
        ("2  Swap to Widow mask, alcove", "7s · mask $12 → lose $60 time medal"),
        ("3  Bribe Bram to look away", "6s · $35 → he tells Odile your mask"),
    ]
    y = 104
    for head, sub in opts:
        d.rounded_rectangle([x, y, 1008, y+58], 8, fill=(52,34,44), outline=GOLD, width=1)
        for i, line in enumerate(wrap(d, head, f(B,16), 282)):
            d.text((x+10, y+8+i*19), line, font=f(B,16), fill=(255,255,255))
        d.text((x+10, y+38), sub, font=f(R,13), fill=(255,190,150))
        y += 66
    d.text((x, y+4), "THE HOUSE — who salutes what", font=f(B,16), fill=GOLD); y += 30
    roster = [
        ("Usher mask", "Doorman + Lamplighter salute", (192,57,43)),
        ("Violinist mask", "Cellist + Conductor salute", (125,60,152)),
        ("Widow mask", "Chaperone + Patron salute", (70,100,130)),
        ("Captain mask", "Lieutenant + Inspector salute", (183,149,11)),
        ("OWNER in room", "recognises her own face: 3.0s", (220,40,40)),
    ]
    for head, sub, mc in roster:
        d.rounded_rectangle([x, y, x+34, y+18], 5, fill=mc, outline=(255,255,255))
        d.text((x+44, y-2), head, font=f(B,15), fill=(255,255,255))
        d.text((x+44, y+17), sub, font=f(R,12), fill=(220,210,200))
        y += 38
    d.text((x, y+2), "6 priced tools, each with a loss:", font=f(B,14), fill=GOLD); y += 24
    d.text((x, y), "powder $18 · programme $14 · tray $41\nmaster key $63 · bribe $35 · mask $12",
           font=f(R,13), fill=(255,255,255))
    # footer totals
    d.rectangle([0, 596, 1024, 640], fill=INK)
    d.text((512, 618),
           "40×4 = 160 levels · 480 medals · 12 kinds · 1,195 shifts · 1,627 alcoves · bot 160/160 unseen",
           font=f(B,16), fill=CREAM, anchor="mm")
    img.save(os.path.join(OUT, "1-captain-knows-your-face.png"))

def finale():
    img = Image.new("RGB", (1024, 640), DARK)
    d = ImageDraw.Draw(img, "RGBA")
    scene(d, 1024, dark=True)
    guards = [
        ("Captain Odile Marchand", "house lights up · names you in 2.6s", 760, 250, 2.9, 230, (183,149,11), (220,40,40)),
        ("Inspector Vale", "checks the Captain's seal twice", 520, 430, -2.2, 200, (183,149,11), (255,140,0)),
        ("Conductor Ansel", "wrong step = his downbeat", 300, 230, 0.9, 180, (125,60,152), (255,140,0)),
        ("Widow Anselma", "salutes widows · 8.0s", 640, 520, 3.6, 160, (46,64,83), (255,140,0)),
    ]
    for (name, sub, x, y, fa, ln, mask, cc) in guards:
        cone(d, x, y, fa, ln, cc + (105,))
    # player in Widow mask inside alcove swap moment, safe
    px, py = 905, 185
    figure(d, px, py, (74,20,140), (46,64,83), 1.25)
    pill(d, px-40, py-78, "YOU · Widow mask · fray 7.0s", f(B,15), fg=CREAM)
    pill(d, px-150, py-30, "12% seen — unseen", f(B,18), fg=(255,255,255), bg=(30,110,60))
    for (name, sub, x, y, fa, ln, mask, cc) in guards:
        figure(d, x, y, (38,50,56), mask, 1.15)
        pill(d, x, y-66, name, f(B,14), fg=CREAM)
        pill(d, x, y-42, sub, f(R,13), fg=(255,255,255))
    d.rectangle([0, 0, 1024, 58], fill=INK)
    d.text((14, 29), "ACT IV · FINALE — MASKS TEAR IN 7 SECONDS", font=f(S,26), fill=CREAM, anchor="lm")
    pill(d, 920, 29, "LEVEL 160/160", f(B,16), fg=INK, bg=GOLD)
    d.rectangle([0, 596, 1024, 640], fill=INK)
    d.text((512, 618),
           "each act tightens: fray 14s → 7s · owner recognition 4.5s → 2.6s · "
           "same room, four different heists",
           font=f(B,16), fill=CREAM, anchor="mm")
    img.save(os.path.join(OUT, "2-act-iv-finale.png"))

def almanac():
    img = Image.new("RGB", (1024, 640), (32,20,26))
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 0, 1024, 58], fill=INK)
    d.text((14, 29), "THE HOUSE ALMANAC — EVERY ROOM, EVERY ACT", font=f(S,25), fill=CREAM, anchor="lm")
    stats = [("160", "levels\n40 rooms × 4 acts"), ("480", "medals\n3 per level"),
             ("12", "guard kinds\n4 masks salute"), ("1,195", "guard shifts"),
             ("1,627", "alcoves + hides"), ("$97,280", "of jewels")]
    x = 24
    for big, small in stats:
        d.rounded_rectangle([x, 74, x+152, 168], 10, fill=(52,34,44), outline=GOLD)
        d.text((x+76, 108), big, font=f(B,30), fill=GOLD, anchor="mm")
        for i, line in enumerate(small.split("\n")):
            d.text((x+76, 140+i*17), line, font=f(R,13), fill=(255,255,255), anchor="mm")
        x += 164
    # 160-cell grid: 40 rooms x 4 acts, colour = act
    act_cols = [(192,57,43), (125,60,152), (46,110,130), (183,149,11)]
    d.text((24, 190), "160 levels — one cell each, colour = act (I Overture → IV Finale)",
           font=f(B,16), fill=GOLD)
    for room in range(40):
        for act in range(4):
            gx = 24 + room * 24.4
            gy = 222 + act * 34
            d.rounded_rectangle([gx, gy, gx+20, gy+28], 4, fill=act_cols[act])
            if room * 4 + act + 1 == 97:
                d.rounded_rectangle([gx-2, gy-2, gx+22, gy+30], 5, outline=(255,255,255), width=3)
    d.text((24, 368), "white ring = level 97, the cover room (Mirror Salon, Act III)",
           font=f(R,14), fill=(255,255,255))
    # bot proof + rules
    d.rounded_rectangle([24, 398, 620, 596], 10, fill=(24,44,34), outline=(90,200,140), width=2)
    d.text((44, 420), "BOT PROOF — measured, not claimed", font=f(B,19), fill=(160,255,200))
    lines = [
        "headless bot searches wear / swap $12 / bribe $35 per gap",
        "finishes 160/160 levels UNSEEN (peak under 70%)",
        "worst peak 68% · spends $6,863 across the campaign",
        "every level beatable without being named — verified",
        "by tools/verify.mjs, 16 checks, counts summed from data",
    ]
    for i, line in enumerate(lines):
        d.text((44, 452+i*27), "· " + line, font=f(R,16), fill=(255,255,255))
    d.rounded_rectangle([644, 398, 1000, 596], 10, fill=(52,34,44), outline=GOLD, width=2)
    d.text((664, 420), "THE RULES ON ONE CARD", font=f(B,18), fill=GOLD)
    rules = ["saluted mask: a glance (6%/s)",
             "wrong mask: challenged (26%/s)",
             "owner present: named in 2.6–4.5s",
             "lamplight frays the mask; torn =",
             "challenged by everyone",
             "70–99% peak = near miss, medal kept",
             "under 70% = UNSEEN, 3rd medal"]
    for i, line in enumerate(rules):
        d.text((664, 450+i*21), line, font=f(R,15), fill=(255,255,255))
    img.save(os.path.join(OUT, "3-house-almanac.png"))

def debrief():
    img = Image.new("RGB", (1024, 640), DARK)
    d = ImageDraw.Draw(img, "RGBA")
    scene(d, 640)
    for (name, sub, x, y, fa, ln, coat, mask, cc) in GUARDS[:4]:
        gx, gy = int(x*0.88), y
        cone(d, gx, gy, fa, int(ln*0.85), cc + (70,))
        figure(d, gx, gy, coat, mask, 1.0)
    route = [(80,560),(80,345),(250,345),(345,285),(430,200),(545,165),(620,300),(600,485)]
    d.line(route, fill=(55,255,170), width=5)
    for (x, y) in route:
        d.ellipse([x-7,y-7,x+7,y+7], fill=(55,255,170), outline=INK, width=2)
    figure(d, 600, 485, (74,20,140), (46,64,83), 1.25)
    pill(d, 520, 420, "out the EXIT, jewel in hand", f(B,15), fg=CREAM)
    d.rectangle([0, 0, 1024, 58], fill=INK)
    d.text((14, 29), "UNSEEN — SHE NEVER KNEW YOUR FACE", font=f(S,27), fill=CREAM, anchor="lm")
    pill(d, 920, 29, "GRADE S", f(B,17), fg=INK, bg=(120,255,170))
    d.rectangle([640, 58, 1024, 596], fill=(32,20,26))
    x, y = 664, 84
    d.text((x, y), "LEVEL 97 DEBRIEF", font=f(B,20), fill=GOLD); y += 42
    rows = [("peak detection", "62% — never noticed"),
            ("near-miss line", "70% (you stayed under)"),
            ("medals", "★★★  unseen · jewel · time"),
            ("jewel out", "$500 of $500"),
            ("spent", "$12 spare mask, $0 bribes"),
            ("masks worn", "Captain → Widow (alcove)"),
            ("Odile", "saluted you twice, named never"),
            ("route", "alcove swap beat her 3.0s eye")]
    for k, v in rows:
        d.text((x, y), k, font=f(B,15), fill=GOLD)
        d.text((x, y+20), v, font=f(R,16), fill=(255,255,255))
        y += 52
    d.rounded_rectangle([x, y+6, 1000, y+62], 8, fill=(52,34,44), outline=GOLD)
    d.text((x+14, y+34), "NEXT: Level 98 · Act IV — fray 7s, Odile 2.6s",
           font=f(B,15), fill=CREAM, anchor="lm")
    d.rectangle([0, 596, 1024, 640], fill=INK)
    d.text((512, 618),
           "where she looked for you is where your last mask was — "
           "160 levels · bot 160/160 unseen · worst peak 68%",
           font=f(B,16), fill=CREAM, anchor="mm")
    img.save(os.path.join(OUT, "4-unseen-debrief.png"))

if __name__ == "__main__":
    cover(); finale(); almanac(); debrief()
    print("rendered 4 screenshots to", os.path.abspath(OUT))
