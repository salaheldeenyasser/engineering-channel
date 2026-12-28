#!/usr/bin/env python3
"""Read the outer ink margin of an encoded cut, every half second, on all four sides.

    tools/measure_margins8.py out/m8_portrait.mp4 [threshold] [end seconds]

Reports the smallest margin on each side and where it happens, plus the overall floor.
Ink is any pixel above the luminance threshold; the night ground's rain streaks count, so
name the object at the tightest point rather than trusting the number alone.
"""
import subprocess, sys, tempfile, os
import numpy as np
from PIL import Image

def main():
    path = sys.argv[1]
    th = float(sys.argv[2]) if len(sys.argv) > 2 else 60.0
    end = float(sys.argv[3]) if len(sys.argv) > 3 else 59.9
    tmp = os.path.join(tempfile.gettempdir(), "mm_frame.png")
    small = {k: (10 ** 9, 0.0) for k in "LRTB"}
    t = 0.5
    while t < end:
        subprocess.run(["ffmpeg", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", tmp],
                       capture_output=True)
        a = np.array(Image.open(tmp).convert("RGB")).astype(int)
        H, W, _ = a.shape
        m = (a.sum(axis=2) / 3) > th
        ys, xs = np.where(m)
        if len(xs):
            for k, v in (("L", xs.min()), ("R", W - 1 - xs.max()), ("T", ys.min()), ("B", H - 1 - ys.max())):
                if v < small[k][0]:
                    small[k] = (int(v), round(t, 1))
        t += 0.5
    for k in "LRTB":
        print(f"{k}: {small[k][0]} px at {small[k][1]} s")
    print("overall:", min(v[0] for v in small.values()), "px")

if __name__ == "__main__":
    main()
