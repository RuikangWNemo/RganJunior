"""Trace the original flat mascot into smooth editable paths (requires OpenCV + numpy).
No generated sprite is used. Morphological opening separates the thin raised arms
from the body; those arms are articulated independently in MascotVector.tsx.
"""
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
im = cv2.imread(str(ROOT / 'src/assets/mascot-full.png'), cv2.IMREAD_UNCHANGED)
alpha = (im[:, :, 3] > 128).astype('uint8') * 255
body = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (65, 65)))
white = ((im[:, :, :3].min(axis=2) > 220) & (im[:, :, 3] > 128)).astype('uint8') * 255

def contours(mask):
    items, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    return sorted(items, key=cv2.contourArea, reverse=True)

def path(contour, tolerance=2):
    points = cv2.approxPolyDP(contour, tolerance, True).reshape(-1, 2).astype(float) / 4
    def pair(p): return f'{p[0]:.2f},{p[1]:.2f}'
    result = f'M{pair(points[0])}'
    for i in range(len(points)):
        p0, p1, p2, p3 = (points[j % len(points)] for j in (i-1, i, i+1, i+2))
        # Closed Catmull-Rom contours retain the source's asymmetrical, hand-drawn character.
        result += f'C{pair(p1+(p2-p0)/6)} {pair(p2-(p3-p1)/6)} {pair(p2)}'
    return result + 'Z'

body_path = path(contours(body)[0], 5)
leaf_path = path(contours(alpha)[1], 3)
faces = contours(white)
face_path = ' '.join(path(c, 1.3) for c in faces if cv2.contourArea(c) > 20)
out = ROOT / 'src/components/home/mascotVectorPaths.ts'
out.write_text('// Traced from the original mascot-full.png; regenerate with scripts/mascot/trace-original.py.\n'
               + f"export const MASCOT_BODY = '{body_path}';\n"
               + f"export const MASCOT_LEAF = '{leaf_path}';\n"
               + f"export const MASCOT_FACE = '{face_path}';\n")
print(out, out.stat().st_size, 'bytes')
