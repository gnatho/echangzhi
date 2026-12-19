#!/usr/bin/env python3
"""
Slice the Be Going To master illustration sheet into individual panel PNGs
and (optionally) isolated item sprites, then generate a verification contact sheet.

Usage:
    python scripts/slice_going_to_assets.py
    python scripts/slice_going_to_assets.py --split-items
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCE_IMAGE = ROOT_DIR / "assets" / "source" / "going-to" / "be-going-to-master-sheet.jpg"
OUT_DIR = ROOT_DIR / "assets" / "images" / "going-to"
PREVIEW_PATH = ROOT_DIR / "scripts" / "preview_crops.png"

# Row specification: (expected_count, [(filename, label), ...])
PANEL_LAYOUT: List[Tuple[int, List[Tuple[str, str]]]] = [
    (
        3,
        [
            ("mystery-mission-scene.png", "Mystery Mission"),
            ("survive-the-island-scene.png", "Survive the Island"),
            ("travel-challenge-scene.png", "Travel Challenge"),
        ],
    ),
    (
        4,
        [
            ("explorer-team-header.png", "Explorer Team Header"),
            ("mystery-temple-detail.png", "Mystery Temple Detail"),
            ("island-setting-detail.png", "Island Setting Detail"),
            ("airport-travel-detail.png", "Airport Travel Detail"),
        ],
    ),
    (
        4,
        [
            ("exploration-items-panel.png", "Exploration Items Panel"),
            ("travel-documents-panel.png", "Travel Documents Panel"),
            ("direction-signs-panel.png", "Direction Signs Panel"),
            ("landscape-background-panel.png", "Landscape Background Panel"),
        ],
    ),
]

EXPLORATION_ITEM_NAMES = [
    # Top row (4, L -> R)
    "compass.png",
    "flashlight.png",
    "map.png",
    "backpack.png",
    # Bottom row (5, L -> R)
    "rope.png",
    "binoculars.png",
    "water-bottle.png",
    "first-aid-kit.png",
    "tent-roll.png",
]


def detect_panel_boxes(img_rgb: np.ndarray) -> List[Tuple[int, int, int, int]]:
    """
    Detect the 11 black-bordered rectangular panels on the pure-white sheet.
    Returns list of (x1, y1, x2, y2) strictly inside each black border.
    """
    h, w = img_rgb.shape[:2]
    gray = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY)

    # Pure white background is ~255; borders & dark artwork are much darker.
    # Use a threshold that reliably captures the continuous dark frame lines
    # while ignoring pure white background.
    dark_mask = (gray < 140).astype(np.uint8) * 255

    # Small closing to bridge any minor JPEG compression breaks in the thin border
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    closed = cv2.morphologyEx(dark_mask, cv2.MORPH_CLOSE, kernel)

    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    candidates: List[Tuple[int, int, int, int]] = []
    min_w = int(w * 0.14)
    min_h = int(h * 0.14)
    for cnt in contours:
        x, y, bw, bh = cv2.boundingRect(cnt)
        if bw >= min_w and bh >= min_h:
            candidates.append((x, y, x + bw, y + bh))

    if len(candidates) != 11:
        raise RuntimeError(
            f"Expected 11 rectangular panels, detected {len(candidates)}: {candidates}"
        )

    # Sort top-to-bottom, then split into rows of 3, 4, 4 and sort left-to-right
    candidates.sort(key=lambda b: (b[1] + b[3]) / 2.0)
    rows: List[List[Tuple[int, int, int, int]]] = []
    idx = 0
    for count, _ in PANEL_LAYOUT:
        row = sorted(candidates[idx : idx + count], key=lambda b: b[0])
        rows.append(row)
        idx += count

    ordered = [box for row in rows for box in row]

    # Refine each box to crop strictly INSIDE the black border line.
    # Because each panel sits on pure white (#FFFFFF) with a thin ~2-4px black border,
    # find the outer edge of the frame (first row/col that is not pure white) and
    # step inward past the thin border + safety inset.
    safety_inset = max(4, round(w * 0.0025))  # ~5 px at 2000 px width
    refined: List[Tuple[int, int, int, int]] = []
    for x1, y1, x2, y2 in ordered:
        ix1, iy1, ix2, iy2 = refine_inner_crop(gray, x1, y1, x2, y2, safety_inset)
        refined.append((ix1, iy1, ix2, iy2))

    return refined


def refine_inner_crop(
    gray: np.ndarray,
    x1: int,
    y1: int,
    x2: int,
    y2: int,
    safety_inset: int,
) -> Tuple[int, int, int, int]:
    """
    Locate the thin black rectangular frame (typically 2-4 px) at each side
    and apply an inward safety inset so zero border/margin pixels remain,
    without eating into dark interior artwork (e.g. jungle foliage).
    """
    bw = x2 - x1
    bh = y2 - y1
    mx1 = x1 + int(bw * 0.15)
    mx2 = x2 - int(bw * 0.15)
    my1 = y1 + int(bh * 0.15)
    my2 = y2 - int(bh * 0.15)

    scan = 8  # Frame thickness is ~2-4 px; never scan deep into artwork

    def find_frame_thickness(strip_2d: np.ndarray, from_end: bool = False) -> int:
        # strip_2d has shape (depth, length_along_edge)
        # Border rows/cols have >= 85% very dark pixels (< 90) across the edge.
        dark_frac = (strip_2d < 90).mean(axis=1)
        white_frac = (strip_2d > 235).mean(axis=1)
        n = len(dark_frac)
        border_end = 0
        seen_border = False
        for i in range(n):
            idx = (n - 1 - i) if from_end else i
            if white_frac[idx] > 0.85 and not seen_border:
                border_end = i + 1
                continue
            if dark_frac[idx] >= 0.80:
                seen_border = True
                border_end = i + 1
            elif seen_border:
                break
        return border_end if seen_border else 3

    top_strip = gray[y1 : y1 + scan, mx1:mx2]
    bot_strip = gray[y2 - scan : y2, mx1:mx2]
    left_strip = gray[my1:my2, x1 : x1 + scan].T
    right_strip = gray[my1:my2, x2 - scan : x2].T

    off_top = find_frame_thickness(top_strip, from_end=False) + safety_inset
    off_bot = find_frame_thickness(bot_strip, from_end=True) + safety_inset
    off_left = find_frame_thickness(left_strip, from_end=False) + safety_inset
    off_right = find_frame_thickness(right_strip, from_end=True) + safety_inset

    return x1 + off_left, y1 + off_top, x2 - off_right, y2 - off_bot


def bg_flood_to_rgba(
    crop_rgb: np.ndarray,
    bg_rgb: np.ndarray,
    foreign_mask: np.ndarray | None = None,
    tol: float = 24.0,
) -> Image.Image:
    """
    Create an RGBA image where exterior pixels connected to the crop boundary
    matching the panel's flat background color (plus any pixels belonging to
    neighbouring items) become transparent, while interior whites/creams remain opaque.
    """
    h, w = crop_rgb.shape[:2]
    work_rgb = crop_rgb.copy()
    if foreign_mask is not None and foreign_mask.any():
        work_rgb[foreign_mask] = np.round(bg_rgb).astype(np.uint8)

    diff = np.linalg.norm(work_rgb.astype(np.float32) - bg_rgb.astype(np.float32), axis=2)
    is_bg_like = diff <= tol

    visited = np.zeros((h, w), dtype=bool)
    q: deque[Tuple[int, int]] = deque()

    for x in range(w):
        if is_bg_like[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_like[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_like[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_like[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_like[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    if foreign_mask is not None and foreign_mask.any():
        visited |= foreign_mask

    alpha = np.where(visited, 0, 255).astype(np.uint8)
    rgba = np.dstack([work_rgb, alpha])
    return Image.fromarray(rgba, mode="RGBA")


def extract_items_from_panel(
    panel_rgb: np.ndarray,
    expected_count: int,
    pad: int = 2,
) -> Tuple[List[Tuple[int, int, int, int, int]], np.ndarray, np.ndarray]:
    """
    Detect individual isolated objects on a flat off-white panel background.
    Returns (list of (lbl, x1, y1, x2, y2), labels_map, median_bg_rgb).
    """
    h, w = panel_rgb.shape[:2]
    border_pixels = np.concatenate(
        [
            panel_rgb[0:4, :, :].reshape(-1, 3),
            panel_rgb[h - 4 : h, :, :].reshape(-1, 3),
            panel_rgb[:, 0:4, :].reshape(-1, 3),
            panel_rgb[:, w - 4 : w, :].reshape(-1, 3),
        ],
        axis=0,
    )
    bg_rgb = np.median(border_pixels, axis=0)

    diff = np.linalg.norm(panel_rgb.astype(np.float32) - bg_rgb.astype(np.float32), axis=2)
    fg = (diff > 20.0).astype(np.uint8) * 255

    # Close small gaps within an object without merging separate objects
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    closed = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, kernel)

    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(closed)
    boxes: List[Tuple[int, int, int, int, int]] = []
    min_area = max(350, int(w * h * 0.004))
    for lbl in range(1, num_labels):
        x, y, bw, bh, area = stats[lbl]
        if area >= min_area and bw >= 18 and bh >= 18:
            x1 = max(0, x - pad)
            y1 = max(0, y - pad)
            x2 = min(w, x + bw + pad)
            y2 = min(h, y + bh + pad)
            boxes.append((lbl, x1, y1, x2, y2))

    if len(boxes) != expected_count:
        raise RuntimeError(
            f"Expected {expected_count} items, detected {len(boxes)}: {boxes}"
        )
    return boxes, labels, bg_rgb


def save_isolated_item(
    panel_rgb: np.ndarray,
    labels: np.ndarray,
    bg_rgb: np.ndarray,
    item_box: Tuple[int, int, int, int, int],
    dest_path: Path,
) -> Tuple[int, int]:
    lbl, x1, y1, x2, y2 = item_box
    crop = panel_rgb[y1:y2, x1:x2]
    crop_labels = labels[y1:y2, x1:x2]
    # Any pixel belonging to another foreground component is excluded cleanly
    foreign = (crop_labels != 0) & (crop_labels != lbl)
    # Dilate foreign mask by 2px so anti-aliased fringe of neighbour is also cleared
    if foreign.any():
        k = np.ones((5, 5), np.uint8)
        foreign = cv2.dilate(foreign.astype(np.uint8), k) > 0
    im = bg_flood_to_rgba(crop, bg_rgb, foreign_mask=foreign)
    im.save(dest_path, format="PNG")
    return im.size


def split_exploration_items(panel_rgb: np.ndarray, out_dir: Path) -> List[Tuple[str, Tuple[int, int]]]:
    boxes, labels, bg_rgb = extract_items_from_panel(panel_rgb, expected_count=9, pad=2)
    h = panel_rgb.shape[0]
    top_row = sorted([b for b in boxes if (b[2] + b[4]) / 2.0 < h * 0.48], key=lambda b: b[1])
    bot_row = sorted([b for b in boxes if (b[2] + b[4]) / 2.0 >= h * 0.48], key=lambda b: b[1])
    if len(top_row) != 4 or len(bot_row) != 5:
        raise RuntimeError(f"Unexpected row split in exploration items: {len(top_row)}, {len(bot_row)}")

    ordered = top_row + bot_row
    out_dir.mkdir(parents=True, exist_ok=True)
    results: List[Tuple[str, Tuple[int, int]]] = []
    for name, box in zip(EXPLORATION_ITEM_NAMES, ordered):
        size = save_isolated_item(panel_rgb, labels, bg_rgb, box, out_dir / name)
        results.append((f"items/{name}", size))
    return results


def split_travel_items(panel_rgb: np.ndarray, out_dir: Path) -> List[Tuple[str, Tuple[int, int]]]:
    boxes, labels, bg_rgb = extract_items_from_panel(panel_rgb, expected_count=7, pad=2)
    h, w = panel_rgb.shape[:2]

    targets: Dict[str, Tuple[float, float]] = {
        "passport.png": (0.20, 0.35),
        "boarding-passes.png": (0.48, 0.30),
        "luggage-tag.png": (0.78, 0.24),
        "camera.png": (0.19, 0.78),
        "wallet.png": (0.48, 0.75),
        "sunglasses.png": (0.81, 0.49),
        "toiletry-pouch.png": (0.81, 0.80),
    }

    assigned: Dict[str, Tuple[int, int, int, int, int]] = {}
    remaining = list(boxes)
    for fname, (tx, ty) in targets.items():
        best = min(
            remaining,
            key=lambda b: (((b[1] + b[3]) / (2.0 * w)) - tx) ** 2
            + (((b[2] + b[4]) / (2.0 * h)) - ty) ** 2,
        )
        assigned[fname] = best
        remaining.remove(best)

    out_dir.mkdir(parents=True, exist_ok=True)
    results: List[Tuple[str, Tuple[int, int]]] = []
    for fname in targets:
        size = save_isolated_item(panel_rgb, labels, bg_rgb, assigned[fname], out_dir / fname)
        results.append((f"travel-items/{fname}", size))
    return results


def build_contact_sheet(
    panel_entries: List[Tuple[str, Image.Image]],
    item_entries: List[Tuple[str, Image.Image]],
    dest_path: Path,
) -> None:
    """Create a labelled verification contact sheet for all crops."""
    cols = 4
    cell_w = 420
    cell_h = 300
    pad = 16
    label_h = 44

    all_entries = panel_entries + item_entries
    rows = (len(all_entries) + cols - 1) // cols
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * cell_h + (rows + 1) * pad + 56

    sheet = Image.new("RGB", (sheet_w, sheet_h), (242, 245, 249))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()

    draw.text(
        (pad, 16),
        f"Be Going To Crop Verification ({len(panel_entries)} panels, {len(item_entries)} items)",
        fill=(20, 30, 50),
        font=font,
    )

    for idx, (label, im) in enumerate(all_entries):
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = 56 + pad + r * (cell_h + pad)

        # Card background (checkerboard-tint light gray so transparent edges are obvious)
        draw.rectangle([x, y, x + cell_w, y + cell_h], fill=(224, 232, 240), outline=(160, 175, 190))

        avail_w = cell_w - 16
        avail_h = cell_h - label_h - 12
        iw, ih = im.size
        scale = min(avail_w / iw, avail_h / ih)
        nw = max(1, int(round(iw * scale)))
        nh = max(1, int(round(ih * scale)))
        resized = im.resize((nw, nh), Image.Resampling.LANCZOS)

        px = x + (cell_w - nw) // 2
        py = y + 8 + (avail_h - nh) // 2
        if resized.mode == "RGBA":
            sheet.paste(resized, (px, py), resized)
        else:
            sheet.paste(resized, (px, py))

        draw.rectangle([x + 1, y + cell_h - label_h, x + cell_w - 1, y + cell_h - 1], fill=(255, 255, 255))
        draw.text((x + 10, y + cell_h - label_h + 8), f"{label}", fill=(15, 23, 42), font=font)
        draw.text((x + 10, y + cell_h - label_h + 24), f"{iw} x {ih} px", fill=(71, 85, 105), font=font)

    dest_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(dest_path, format="PNG")


def main() -> None:
    parser = argparse.ArgumentParser(description="Slice Be Going To master sheet assets.")
    parser.add_argument(
        "--split-items",
        action="store_true",
        help="Also extract individual props from Exploration Items and Travel Documents panels.",
    )
    args = parser.parse_args()

    if not SOURCE_IMAGE.exists():
        raise FileNotFoundError(f"Master sheet not found: {SOURCE_IMAGE}")

    pil_src = Image.open(SOURCE_IMAGE).convert("RGB")
    img_rgb = np.array(pil_src)
    print(f"Loaded master sheet: {SOURCE_IMAGE} ({pil_src.width} x {pil_src.height})")

    boxes = detect_panel_boxes(img_rgb)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    panel_specs = [spec for _, specs in PANEL_LAYOUT for spec in specs]
    panel_images: List[Tuple[str, Image.Image]] = []
    panel_arrays: Dict[str, np.ndarray] = {}

    print("\nSliced Panels:")
    for (fname, heading), (x1, y1, x2, y2) in zip(panel_specs, boxes):
        crop_arr = img_rgb[y1:y2, x1:x2]
        crop_im = Image.fromarray(crop_arr, mode="RGB")
        out_path = OUT_DIR / fname
        crop_im.save(out_path, format="PNG")
        panel_images.append((fname, crop_im))
        panel_arrays[fname] = crop_arr
        print(f"  {fname:32s} {crop_im.width:4d} x {crop_im.height:4d}  box=({x1},{y1})-({x2},{y2})  [{heading}]")

    item_images: List[Tuple[str, Image.Image]] = []
    if args.split_items:
        print("\nExtracted Item Sprites:")
        exp_items = split_exploration_items(panel_arrays["exploration-items-panel.png"], OUT_DIR / "items")
        trv_items = split_travel_items(panel_arrays["travel-documents-panel.png"], OUT_DIR / "travel-items")
        for rel_name, size in exp_items + trv_items:
            im = Image.open(OUT_DIR / rel_name)
            item_images.append((rel_name, im))
            print(f"  {rel_name:32s} {size[0]:4d} x {size[1]:4d}")

    build_contact_sheet(panel_images, item_images, PREVIEW_PATH)
    print(f"\nSaved verification contact sheet: {PREVIEW_PATH}")


if __name__ == "__main__":
    main()
