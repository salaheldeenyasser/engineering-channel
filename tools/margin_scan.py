import subprocess, os, tempfile, sys
import numpy as np
from PIL import Image

tmp = os.path.join(tempfile.gettempdir(), "mm2.png")
path = sys.argv[1]
end = float(sys.argv[2]) if len(sys.argv) > 2 else 64.4
rows = []
t = 0.5
while t < end:
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", tmp], capture_output=True)
    a = np.array(Image.open(tmp).convert("RGB")).astype(int)
    m = (a.sum(axis=2) / 3) > 60
    ys, xs = np.where(m)
    if len(xs):
        rows.append((t, xs.min(), a.shape[1] - 1 - xs.max(), ys.min(), a.shape[0] - 1 - ys.max()))
    t += 0.5
rows = np.array(rows)
print("min L R T B:", int(rows[:, 1].min()), int(rows[:, 2].min()), int(rows[:, 3].min()), int(rows[:, 4].min()))
for r in rows:
    if r[3] < 45 or r[1] < 45 or r[2] < 45:
        print(f"t={r[0]:5.1f} L={int(r[1]):4d} R={int(r[2]):4d} T={int(r[3]):4d} B={int(r[4]):4d}")
