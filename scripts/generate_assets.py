#!/usr/bin/env python3
"""Moodify için özgün (telifsiz) demo sesleri, albüm kapakları ve uygulama ikonlarını üretir.

Tüm sesler burada matematiksel olarak sentezlenir; hiçbir hazır kayıt kullanılmaz.
Gereksinimler: Python 3, numpy, Pillow, ffmpeg. Uygulamayı çalıştırmak için GEREKMEZ.
"""
import json
import math
import random
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "assets" / "audio"
COVERS = ROOT / "assets" / "covers"
SR = 32000

# id, başlık, sanatçı, albüm, tür, mood, bpm, kök nota (MIDI), stil
SONGS = [
    ("s01", "Neon Sunrise", "Luma Vale", "Daybreak City", "Pop", "Happy", 112, 60, "pop"),
    ("s02", "Paper Hearts", "Luma Vale", "Daybreak City", "Pop", "Romantic", 92, 65, "pop"),
    ("s03", "Iron Skyline", "The Northbound", "Static Roads", "Rock", "Energetic", 132, 52, "rock"),
    ("s04", "Rust and Rain", "The Northbound", "Static Roads", "Rock", "Sad", 84, 57, "rock"),
    ("s05", "Blue Lantern", "Miles Harbor Trio", "After Hours", "Jazz", "Chill", 88, 58, "jazz"),
    ("s06", "Velvet Stairs", "Miles Harbor Trio", "After Hours", "Jazz", "Romantic", 76, 63, "jazz"),
    ("s07", "Pulse Theory", "KOVA", "Circuit Bloom", "Electronic", "Energetic", 126, 57, "electro"),
    ("s08", "Glass Orbit", "KOVA", "Circuit Bloom", "Electronic", "Focus", 116, 62, "electro"),
    ("s09", "Window Seat", "June Atlas", "Small Maps", "Indie", "Chill", 98, 55, "indie"),
    ("s10", "Yellow Bicycle", "June Atlas", "Small Maps", "Indie", "Happy", 120, 62, "indie"),
    ("s11", "Quiet Garden", "Elia Moreau", "Nocturnes in Violet", "Classical", "Focus", 72, 60, "classical"),
    ("s12", "Winter Letter", "Elia Moreau", "Nocturnes in Violet", "Classical", "Sad", 64, 57, "classical"),
    ("s13", "Midnight Notes", "Sleepy Fox", "Desk Lamp Tapes", "Lo-fi", "Focus", 74, 60, "lofi"),
    ("s14", "Rainy Cassette", "Sleepy Fox", "Desk Lamp Tapes", "Lo-fi", "Chill", 70, 53, "lofi"),
    ("s15", "Campfire Echo", "Willow & Pine", "Open Fields", "Acoustic", "Happy", 104, 55, "acoustic"),
    ("s16", "Soft Harbor", "Willow & Pine", "Open Fields", "Acoustic", "Romantic", 80, 62, "acoustic"),
    ("s17", "Corner Flow", "Dex Ambrose", "Block Stories", "Hip-Hop", "Energetic", 94, 50, "hiphop"),
    ("s18", "Slow Commute", "Dex Ambrose", "Block Stories", "Hip-Hop", "Chill", 82, 53, "hiphop"),
]

FEATURED = {"s01", "s05", "s07", "s13", "s15"}
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]


def freq(note):
    return 440.0 * 2 ** ((note - 69) / 12)


def tone(note, dur, kind, rng):
    """Tek bir notayı seçilen tınıyla üretir."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = freq(note)
    w = 2 * np.pi * f * t
    if kind == "pluck":
        sig = sum(np.sin(w * h) * np.exp(-t * (3 + 2.2 * h)) / h for h in range(1, 7))
    elif kind == "piano":
        sig = sum(np.sin(w * h) * np.exp(-t * (1.6 + h)) / h ** 1.6 for h in range(1, 6))
    elif kind == "pad":
        sig = (np.sin(w) + 0.5 * np.sin(w * 1.004) + 0.25 * np.sin(2 * w)) * 0.6
    elif kind == "saw":
        sig = sum(np.sin(w * h) / h for h in range(1, 9)) * 0.6
    elif kind == "drive":
        sig = np.tanh(2.8 * (np.sin(w) + 0.5 * np.sin(2 * w) + 0.33 * np.sin(3 * w))) * 0.6
    elif kind == "bass":
        sig = np.sin(w) + 0.3 * np.sin(2 * w)
    else:
        sig = np.sin(w)
    attack = 0.25 if kind == "pad" else 0.008
    release = min(0.25 if kind == "pad" else 0.06, dur / 3)
    env = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / release)
    return sig * env


def drum(kind, rng):
    if kind == "kick":
        t = np.arange(int(0.28 * SR)) / SR
        return np.sin(2 * np.pi * (48 * t + 90 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 11)
    if kind == "snare":
        t = np.arange(int(0.2 * SR)) / SR
        return (rng.standard_normal(t.size) * 0.45 + np.sin(2 * np.pi * 185 * t) * 0.5) * np.exp(-t * 18)
    if kind == "hat":
        t = np.arange(int(0.07 * SR)) / SR
        noise = rng.standard_normal(t.size)
        return np.diff(noise, prepend=0) * 0.35 * np.exp(-t * 60)
    t = np.arange(int(0.12 * SR)) / SR  # fırça sesi (jazz)
    return rng.standard_normal(t.size) * 0.18 * np.exp(-t * 28)


def mix(buf, sig, at, gain):
    start = int(at * SR)
    if start >= buf.size:
        return
    end = min(buf.size, start + sig.size)
    buf[start:end] += sig[: end - start] * gain


def chord_notes(root, scale, degree, size):
    notes = []
    for i in range(size):
        idx = degree + 2 * i
        notes.append(root + scale[idx % 7] + 12 * (idx // 7))
    return notes


def compose(index, bpm, root, style, mood):
    seed = 100 + index * 17
    rnd = random.Random(seed)
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = beat * 4
    bars = max(8, int(round(40 / bar)))
    buf = np.zeros(int(bars * bar * SR) + SR)
    minor = mood in ("Sad", "Focus") or style in ("hiphop", "lofi")
    scale = MINOR if minor else MAJOR
    progressions = [[0, 4, 5, 3], [0, 5, 3, 4], [1, 4, 0, 5], [0, 3, 4, 3], [5, 3, 0, 4]]
    prog = progressions[(index + rnd.randrange(3)) % len(progressions)]

    comp = {"pop": "pluck", "rock": "drive", "jazz": "piano", "electro": "saw", "indie": "pluck",
            "classical": "piano", "lofi": "piano", "acoustic": "pluck", "hiphop": "pad"}[style]
    lead = {"pop": "sine", "rock": "saw", "jazz": "sine", "electro": "pluck", "indie": "sine",
            "classical": "piano", "lofi": "sine", "acoustic": "piano", "hiphop": "pluck"}[style]
    motif = [rnd.choice([0, 1, 2, 4, 5, 7]) for _ in range(8)]

    for b in range(bars):
        t0 = b * bar
        degree = prog[b % len(prog)]
        size = 4 if style in ("jazz", "lofi") else 3
        chord = chord_notes(root, scale, degree, size)

        # Akor eşliği
        if style in ("classical", "acoustic", "indie"):
            pattern = [0, 1, 2, 1, 0, 2, 1, 2]
            for i, p in enumerate(pattern):
                mix(buf, tone(chord[p], beat * 1.2, comp, rng), t0 + i * beat / 2, 0.22)
        elif style == "rock":
            for i in range(8):
                for note in (chord[0] - 12, chord[2] - 12):
                    mix(buf, tone(note, beat * 0.45, comp, rng), t0 + i * beat / 2, 0.13)
        elif style == "electro":
            for i in range(16):
                mix(buf, tone(chord[i % 3] + (12 if i % 4 == 3 else 0), beat * 0.22, comp, rng),
                    t0 + i * beat / 4, 0.11)
        else:
            hits = [0, 2.5] if style in ("lofi", "hiphop", "jazz") else [0, 1.5, 2, 3.5]
            for h in hits:
                for note in chord:
                    mix(buf, tone(note, beat * 1.3, comp, rng), t0 + h * beat, 0.11)

        # Bas
        if style == "jazz":
            for i, note in enumerate([chord[0], chord[1], chord[2], chord[1]]):
                mix(buf, tone(note - 24, beat * 0.9, "bass", rng), t0 + i * beat, 0.28)
        elif style == "classical":
            mix(buf, tone(chord[0] - 12, bar, "pad", rng), t0, 0.16)
        else:
            for h in ([0, 1.5, 2.5] if style == "hiphop" else [0, 2]):
                mix(buf, tone(chord[0] - 24, beat * 1.2, "bass", rng), t0 + h * beat, 0.34)

        # Melodi (ilk iki ölçü giriş)
        if b >= 2:
            for i in range(8):
                if rnd.random() < (0.75 if style in ("electro", "pop", "classical") else 0.55):
                    step = motif[(i + (b // 4)) % 8] + degree
                    note = root + 12 + scale[step % 7] + 12 * (step // 7)
                    mix(buf, tone(note, beat * 0.55, lead, rng), t0 + i * beat / 2, 0.17)

        # Davul
        if style not in ("classical", "acoustic") and b >= 1:
            for i in range(4):
                when = t0 + i * beat
                if style == "jazz":
                    mix(buf, drum("brush", rng), when, 0.5)
                    mix(buf, drum("brush", rng), when + beat * 0.66, 0.35)
                    continue
                if style == "electro" or i in (0, 2):
                    mix(buf, drum("kick", rng), when, 0.6)
                if i in (1, 3):
                    mix(buf, drum("snare", rng), when, 0.34)
                swing = 0.62 if style in ("lofi", "hiphop") else 0.5
                mix(buf, drum("hat", rng), when, 0.22)
                mix(buf, drum("hat", rng), when + beat * swing, 0.16)

    if style == "lofi":
        buf = np.convolve(buf, np.ones(6) / 6, mode="same")  # sıcak, boğuk ton
        buf += rng.standard_normal(buf.size) * 0.004  # kaset hışırtısı

    fade_in, fade_out = int(0.05 * SR), int(2.0 * SR)
    buf[:fade_in] *= np.linspace(0, 1, fade_in)
    buf[-fade_out:] *= np.linspace(1, 0, fade_out)
    buf /= np.max(np.abs(buf)) + 1e-9
    return (buf * 0.85 * 32767).astype(np.int16)


def write_audio(path, data):
    wav = path.with_suffix(".wav")
    with wave.open(str(wav), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(data.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "80k", str(path)], check=True)
    wav.unlink()


def hsv(h, s, v):
    return Image.new("HSV", (1, 1), (int(h % 1 * 255), int(s * 255), int(v * 255))).convert("RGB").getpixel((0, 0))


def gradient(size, c1, c2):
    y, x = np.mgrid[0:size, 0:size] / (size - 1)
    mixv = ((x + y) / 2)[..., None]
    arr = np.array(c1) * (1 - mixv) + np.array(c2) * mixv
    return Image.fromarray(arr.astype(np.uint8), "RGB")


def cover(index, album_index):
    """Albüme ait renk paleti + şarkıya özgü geometrik kompozisyon."""
    rnd = random.Random(500 + index * 13)
    size = 600
    hue = [0.74, 0.98, 0.58, 0.82, 0.45, 0.66, 0.09, 0.36, 0.89][album_index]
    img = gradient(size, hsv(hue, 0.7, 0.85), hsv(hue + 0.12, 0.8, 0.22)).convert("RGBA")
    glow = Image.new("RGBA", img.size)
    d = ImageDraw.Draw(glow)
    for _ in range(4):
        r = rnd.randint(70, 210)
        cx, cy = rnd.randint(0, size), rnd.randint(0, size)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=hsv(hue + rnd.uniform(-0.12, 0.16), 0.55, 1) + (95,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(18)))
    lines = Image.new("RGBA", img.size)
    d = ImageDraw.Draw(lines)
    variant = index % 3
    for i in range(9):
        if variant == 0:  # halkalar
            r = 40 + i * 28
            d.ellipse([300 - r, 300 - r, 300 + r, 300 + r], outline=(255, 255, 255, 120 - i * 10), width=5)
        elif variant == 1:  # dalgalar
            pts = [(x, 330 + i * 26 + math.sin(x / 70 + i * 0.6) * 34) for x in range(0, 601, 10)]
            d.line(pts, fill=(255, 255, 255, 130 - i * 11), width=5)
        else:  # ekolayzer
            h = rnd.randint(60, 300)
            x = 80 + i * 52
            d.rounded_rectangle([x, 500 - h, x + 28, 500], radius=14, fill=(255, 255, 255, 120))
    img.alpha_composite(lines)
    return img.convert("RGB")


def logo(size, scale, background):
    """Moodify işareti: dalga biçiminde yuvarlak uçlu çubuklar."""
    img = gradient(size, (139, 92, 246), (49, 24, 110)).convert("RGBA") if background else Image.new("RGBA", (size, size))
    d = ImageDraw.Draw(img)
    heights = [0.28, 0.56, 0.36, 0.56, 0.28]
    width = size * 0.085 * scale
    gap = size * 0.05 * scale
    total = 5 * width + 4 * gap
    for i, h in enumerate(heights):
        x = (size - total) / 2 + i * (width + gap)
        hh = size * h * scale
        d.rounded_rectangle([x, (size - hh) / 2, x + width, (size + hh) / 2], radius=width / 2, fill=(245, 245, 245, 255))
    return img


def main():
    AUDIO.mkdir(parents=True, exist_ok=True)
    COVERS.mkdir(parents=True, exist_ok=True)
    albums = []
    records = []
    for i, (sid, title, artist, album, genre, mood, bpm, root, style) in enumerate(SONGS):
        if album not in albums:
            albums.append(album)
        data = compose(i, bpm, root, style, mood)
        write_audio(AUDIO / f"{sid}.mp3", data)
        cover(i, albums.index(album)).save(COVERS / f"{sid}.jpg", quality=86)
        records.append(dict(id=sid, title=title, artist=artist, album=album, genre=genre, mood=mood,
                            duration=round(len(data) / SR), featured=sid in FEATURED))
        print(sid, title, records[-1]["duration"])

    lines = [
        "// Bu dosya scripts/generate_assets.py tarafından üretilir; elle düzenlemeyin.",
        "// Metro, require() yollarının sabit metin olmasını ister; bu yüzden tek tek yazılıdır.",
        "export const SONGS = [",
    ]
    for r in records:
        body = json.dumps(r, ensure_ascii=False)[1:-1]
        lines.append(f"  {{ {body}, audio: require('../../assets/audio/{r['id']}.mp3'), "
                     f"cover: require('../../assets/covers/{r['id']}.jpg') }},")
    lines.append("];")
    data_dir = ROOT / "src" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    (data_dir / "songs.js").write_text("\n".join(lines) + "\n", encoding="utf-8")

    assets = ROOT / "assets"
    logo(1024, 1.0, True).convert("RGB").save(assets / "icon.png")
    logo(1024, 0.7, False).save(assets / "adaptive-icon.png")
    logo(96, 1.1, True).save(assets / "favicon.png")


if __name__ == "__main__":
    main()
