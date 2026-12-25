import re
import subprocess
from PIL import Image, ImageDraw, ImageFont

G = "/usr/share/fonts/truetype/sand-box/google/"
bungee = ImageFont.truetype(G + "Bungee/Bungee-Regular.ttf", 52)
rubik_b = ImageFont.truetype(G + "Rubik/Rubik-VariableFont_wght.ttf", 25)
rubik = ImageFont.truetype(G + "Rubik/Rubik-VariableFont_wght.ttf", 21)
mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 14)
mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 14)

W, H = 1280, 640
im = Image.new("RGB", (W, H), "#0b1030")
d = ImageDraw.Draw(im)

for y in range(0, H, 40):
    d.line([(0, y), (W, y)], fill="#10163d")
for x in range(0, W, 40):
    d.line([(x, 0), (x, H)], fill="#10163d")
d.rectangle([0, 0, W - 1, H - 1], outline="#f6c33c", width=6)

# Left copy
d.text((54, 148), "ROBUXRANK", font=bungee, fill="#ffd24a")
d.text((56, 228), "Live Roblox analytics", font=rubik_b, fill="#ffffff")
d.text((56, 264), "for developers", font=rubik_b, fill="#ffffff")

lines = [
    "One-command game audits.",
    "Head-to-head competitor diffs.",
    "Pass pricing vs. genre peers.",
    "Accepts any Roblox URL.",
]
for i, t in enumerate(lines):
    y = 326 + i * 36
    d.rectangle([56, y + 7, 66, y + 17], fill="#f6c33c")
    d.text((80, y), t, font=rubik, fill="#c9d2ff")

d.text((56, 502), "23 MCP tools · 6 skills · CLI · SDK", font=rubik_b, fill="#a99bff")

# Terminal card
x0, y0, x1, y1 = 466, 48, 1236, 592
d.rounded_rectangle([x0 + 6, y0 + 8, x1 + 6, y1 + 8], radius=16, fill="#05081d")
d.rounded_rectangle([x0, y0, x1, y1], radius=16, fill="#0e1438", outline="#2a3478", width=2)
d.rounded_rectangle([x0, y0, x1, y0 + 40], radius=16, fill="#1a2156")
d.rectangle([x0, y0 + 24, x1, y0 + 40], fill="#1a2156")
for i, c in enumerate(["#ff6b7d", "#f6c33c", "#3ee07f"]):
    d.ellipse([x0 + 18 + i * 22, y0 + 14, x0 + 30 + i * 22, y0 + 26], fill=c)
d.text((x0 + 98, y0 + 12), "robuxrank audit roblox.com/games/17625359962/RIVALS", font=mono, fill="#9fb0ee")

out = subprocess.check_output(
    ["node", "dist/cli.js", "audit", "6035872082"], text=True
).rstrip("\n").split("\n")

def strip_emoji(s):
    s = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]", "", s)
    s = re.sub(r"\[\s*\]\s*", "", s)
    return s

y = y0 + 54
d.text((x0 + 20, y), "$ robuxrank audit https://www.roblox.com/games/17625359962/RIVALS", font=mono_b, fill="#3ee07f")
y += 26

shown = 0
for line in out:
    t = strip_emoji(line)
    if t.startswith("Links:") or t.startswith("Key Findings"):
        break
    if len(t) > 84:
        t = t[:83] + "…"
    color = "#e6eaff"
    f = mono
    if t.startswith("RobuxRank Audit:") or t.startswith("Genre Benchmark:") or t.startswith("Game Passes:") or t.startswith("Badge Funnel:") or t.startswith("Estimated Revenue"):
        color = "#ffd24a"
        f = mono_b
    elif t.startswith("Metric ") or t.startswith("Flagged Pass") or (t.strip() and set(t.strip()) <= set("- ")):
        color = "#9fb0ee"
    d.text((x0 + 20, y), t, font=f, fill=color)
    y += 21 if t.strip() else 12
    shown += 1
    if y > y1 - 24:
        break

im.save("assets/banner.png", optimize=True)
print("Saved banner:", im.size, "lines:", shown, "bottom y:", y)
