"""
Dataset Preparation Script for AI-Based Plant Disease Detection System.
Loads PlantVillage class folders, validates images, skips corrupted files,
resizes images to 128x128 RGB, and performs a reproducible 70/15/15 split
without data leakage.
"""

from __future__ import annotations

import argparse
import random
import shutil
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image, UnidentifiedImageError

BASE_DIR = Path(__file__).resolve().parent
RAW_DATASET_DIR = BASE_DIR / "dataset" / "PlantVillage"
SPLIT_DIRS = {
    "train": BASE_DIR / "dataset" / "train",
    "validation": BASE_DIR / "dataset" / "validation",
    "test": BASE_DIR / "dataset" / "test",
}
VALID_EXTENSIONS = {".jpg", ".jpeg", ".png"}
TARGET_SIZE = (128, 128)
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
RANDOM_SEED = 42


def _has_existing_splits() -> bool:
    """Check whether any train/validation/test split folder already contains class files."""
    for split_path in SPLIT_DIRS.values():
        if split_path.exists():
            for child in split_path.iterdir():
                if child.is_dir() and any(child.iterdir()):
                    return True
    return False


def _validate_and_save_image(src_path: Path, dst_path: Path) -> bool:
    """Verify image integrity, convert to RGB, resize to 128x128, and save safely."""
    try:
        with Image.open(src_path) as verify_img:
            verify_img.verify()
        with Image.open(src_path) as img:
            rgb_img = img.convert("RGB")
            resized = rgb_img.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
            dst_path.parent.mkdir(parents=True, exist_ok=True)
            resized.save(dst_path.with_suffix(".jpg"), format="JPEG", quality=95)
        return True
    except (UnidentifiedImageError, OSError, ValueError):
        return False


def _discover_source_root(raw_dir: Path) -> Path:
    """Handle nested PlantVillage/PlantVillage extractions if present."""
    if not raw_dir.exists():
        raise FileNotFoundError(
            f"Dataset folder not found: {raw_dir}\n"
            "Download PlantVillage from Kaggle and extract class folders into dataset/PlantVillage/."
        )
    subdirs = [d for d in raw_dir.iterdir() if d.is_dir() and not d.name.startswith(".")]
    if len(subdirs) == 1 and subdirs[0].name.lower() == "plantvillage":
        return subdirs[0]
    return raw_dir


def split_dataset(force: bool = False, seed: int = RANDOM_SEED) -> Tuple[Dict[str, Counter], int]:
    """
    Split PlantVillage dataset into 70% train, 15% validation, and 15% test sets.
    Returns per-split class counts and total skipped corrupted image count.
    """
    source_root = _discover_source_root(RAW_DATASET_DIR)

    if _has_existing_splits() and not force:
        raise RuntimeError(
            "Existing dataset splits detected in dataset/train, validation, or test.\n"
            "To prevent accidental overwrite, pass --force to regenerate the splits."
        )

    if force:
        for split_path in SPLIT_DIRS.values():
            if split_path.exists():
                for child in split_path.iterdir():
                    if child.is_dir():
                        shutil.rmtree(child)

    class_folders = sorted([d for d in source_root.iterdir() if d.is_dir() and not d.name.startswith(".")])
    if not class_folders:
        raise RuntimeError(f"No class folders found inside {source_root}.")

    rng = random.Random(seed)
    split_counts: Dict[str, Counter] = {k: Counter() for k in SPLIT_DIRS}
    corrupted_skipped = 0

    for class_dir in class_folders:
        class_name = class_dir.name
        image_files: List[Path] = sorted(
            [p for p in class_dir.iterdir() if p.is_file() and p.suffix.lower() in VALID_EXTENSIONS]
        )
        if not image_files:
            continue

        # Reproducible shuffle per class to guarantee zero data leakage across splits
        rng.shuffle(image_files)
        total = len(image_files)
        train_end = int(total * TRAIN_RATIO)
        val_end = train_end + int(total * VAL_RATIO)

        assignments = {
            "train": image_files[:train_end],
            "validation": image_files[train_end:val_end],
            "test": image_files[val_end:],
        }

        for split_name, files in assignments.items():
            for idx, src_path in enumerate(files):
                dst_path = SPLIT_DIRS[split_name] / class_name / f"{class_name}_{idx:05d}.jpg"
                if _validate_and_save_image(src_path, dst_path):
                    split_counts[split_name][class_name] += 1
                else:
                    corrupted_skipped += 1

    return split_counts, corrupted_skipped


def print_statistics(split_counts: Dict[str, Counter], corrupted_skipped: int) -> None:
    """Display dataset statistics and per-class distribution."""
    all_classes = sorted({c for counter in split_counts.values() for c in counter.keys()})
    print("\n=== PlantVillage Dataset Split Summary (128x128 RGB) ===")
    print(f"{'Class Name':<42} {'Train':>8} {'Val':>8} {'Test':>8} {'Total':>8}")
    print("-" * 78)
    for cls in all_classes:
        tr = split_counts["train"][cls]
        va = split_counts["validation"][cls]
        te = split_counts["test"][cls]
        print(f"{cls:<42} {tr:>8} {va:>8} {te:>8} {tr + va + te:>8}")
    print("-" * 78)
    tot_tr = sum(split_counts["train"].values())
    tot_va = sum(split_counts["validation"].values())
    tot_te = sum(split_counts["test"].values())
    print(f"{'TOTAL VALID IMAGES':<42} {tot_tr:>8} {tot_va:>8} {tot_te:>8} {tot_tr + tot_va + tot_te:>8}")
    print(f"Corrupted or unreadable images skipped: {corrupted_skipped}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Prepare and split PlantVillage dataset (70/15/15).")
    parser.add_argument("--force", action="store_true", help="Overwrite existing train/validation/test splits.")
    parser.add_argument("--seed", type=int, default=RANDOM_SEED, help="Random seed for reproducible splitting.")
    args = parser.parse_args()

    counts, skipped = split_dataset(force=args.force, seed=args.seed)
    print_statistics(counts, skipped)
