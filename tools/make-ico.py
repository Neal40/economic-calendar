"""Fabrique desktop/build/icon.ico (icône Windows de l'app) à partir de desktop/build/icon.png.

v1.121.3 : electron-builder convertissait icon.png en .ico dont TOUTES les tailles sont compressées en PNG. Windows ne sait
pas toujours lire ces petites tailles PNG (icône de la barre des tâches pour une fenêtre avec AppUserModelID / relaunch :
icône blanche « page vide »). Ici : 16 → 128 px en BMP 32 bits (format classique lu partout), 256 px en PNG (format prévu
par Windows pour cette taille).  Usage : python tools/make-ico.py
"""
import io
import struct
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "desktop" / "build" / "icon.png"
DST = ROOT / "desktop" / "build" / "icon.ico"
SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256]


def bmp_entry(im):
    """Image RGBA carrée -> DIB 32 bits (BITMAPINFOHEADER, hauteur doublée, lignes de bas en haut) + masque ET 1 bit."""
    w, h = im.size
    px = im.tobytes("raw", "BGRA")
    rows = [px[y * w * 4:(y + 1) * w * 4] for y in range(h)][::-1]
    stride = ((w + 31) // 32) * 4
    alpha = im.getchannel("A").tobytes()
    mask = bytearray()
    for y in range(h - 1, -1, -1):  # masque ET aussi de bas en haut : bit à 1 = transparent
        row = bytearray(stride)
        for x in range(w):
            if alpha[y * w + x] == 0:
                row[x // 8] |= 0x80 >> (x % 8)
        mask += row
    hdr = struct.pack("<IiiHHIIiiII", 40, w, h * 2, 1, 32, 0, len(px) + len(mask), 0, 0, 0, 0)
    return hdr + b"".join(rows) + bytes(mask)


def main():
    src = Image.open(SRC).convert("RGBA")
    entries = []
    for s in SIZES:
        im = src.resize((s, s), Image.LANCZOS)
        if s >= 256:
            buf = io.BytesIO(); im.save(buf, "PNG", optimize=True); data = buf.getvalue()
        else:
            data = bmp_entry(im)
        entries.append((s, data))
    out = struct.pack("<HHH", 0, 1, len(entries))
    off = 6 + 16 * len(entries)
    for s, data in entries:
        out += struct.pack("<BBBBHHII", s % 256, s % 256, 0, 0, 1, 32, len(data), off)
        off += len(data)
    out += b"".join(d for _, d in entries)
    DST.write_bytes(out)
    print(f"{DST.relative_to(ROOT)} : {len(entries)} tailles ({', '.join(str(s) for s in SIZES)}), {len(out)} octets")


if __name__ == "__main__":
    main()
