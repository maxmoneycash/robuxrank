from PIL import Image, ImageDraw, ImageFont
G = "/usr/share/fonts/truetype/sand-box/google/"
bungee = ImageFont.truetype(G + "Bungee/Bungee-Regular.ttf", 52)
rubik_b = ImageFont.truetype(G + "Rubik/Rubik-VariableFont_wght.ttf", 26)
rubik = ImageFont.truetype(G + "Rubik/Rubik-VariableFont_wght.ttf", 22)
mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 15)
mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 15)
W, H = 1280, 640
im = Image.new("RGB", (W, H), "#0b1030")
d = ImageDraw.Draw(im)
# subtle brick grid
for y in range(0, H, 40):
    d.line([(0, y), (W, y)], fill="#10163d")
for x in range(0, W, 40):
    d.line([(x, 0), (x, H)], fill="#10163d")
d.rectangle([0, 0, W - 1, H - 1], outline="#f6c33c", width=6)

# left copy
d.text((56, 170), "ROBUXRANK", font=bungee, fill="#ffd24a")
d.text((58, 250), "Live Roblox analytics", font=rubik_b, fill="#ffffff")
d.text((58, 288), "for developers", font=rubik_b, fill="#ffffff")
lines = ["Benchmark your game by genre.", "Price passes vs. your genre.", "Spot breakout title trends."]
for i, t in enumerate(lines):
    y = 356 + i * 36
    d.rectangle([58, y + 8, 68, y + 18], fill="#f6c33c")
    d.text((82, y), t, font=rubik, fill="#c9d2ff")
d.text((58, 490), "MCP server  ·  AI skills  ·  CLI", font=rubik_b, fill="#a99bff")

# terminal card
x0, y0, x1, y1 = 470, 56, 1232, 584
d.rounded_rectangle([x0 + 6, y0 + 8, x1 + 6, y1 + 8], radius=16, fill="#05081d")
d.rounded_rectangle([x0, y0, x1, y1], radius=16, fill="#0e1438", outline="#2a3478", width=2)
d.rounded_rectangle([x0, y0, x1, y0 + 40], radius=16, fill="#1a2156")
d.rectangle([x0, y0 + 24, x1, y0 + 40], fill="#1a2156")
for i, c in enumerate(["#ff6b7d", "#f6c33c", "#3ee07f"]):
    d.ellipse([x0 + 18 + i * 22, y0 + 14, x0 + 30 + i * 22, y0 + 26], fill=c)
d.text((x0 + 100, y0 + 11), "robuxrank passes 6035872082", font=mono, fill="#9fb0ee")

raw = open("/tmp/cliout/passes.txt").read().rstrip("\n").split("\n")
def clean(s):
    return "".join(ch for ch in s if ord(ch) < 0x2000 or ch in "·—…≤").replace("  ", " ") if False else s
import re
def strip_emoji(s):
    return re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]", "", s).replace("[🎄] ", "").replace("[ ] ", "")
y = y0 + 58
d.text((x0 + 22, y), "$ robuxrank passes 6035872082", font=mono_b, fill="#3ee07f")
y += 30
for line in raw:
    t = strip_emoji(line)
    if t.startswith("Link:"):
        continue
    color = "#e6eaff"
    if t.startswith("Game Pass Pricing"):
        color = "#ffd24a"; f = mono_b
    elif t.startswith("Pass ") or set(t.strip()) <= set("- "):
        color = "#9fb0ee"; f = mono
    else:
        f = mono
    # highlight percentile column
    d.text((x0 + 22, y), t, font=f, fill=color)
    y += 27
im.save("assets/banner.png", optimize=True)
print(im.size, "bottom y", y, "card bottom", y1)
