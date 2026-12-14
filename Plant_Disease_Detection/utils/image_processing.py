"""
Image Validation and Preprocessing Utilities.
Matches the 128x128 RGB pipeline used during CNN training.
"""

from __future__ import annotations

from io import BytesIO
from typing import Any, Tuple

import numpy as np
from PIL import Image, UnidentifiedImageError

TARGET_IMAGE_SIZE: Tuple[int, int] = (128, 128)
ALLOWED_FORMATS = {"JPEG", "JPG", "PNG"}


def validate_uploaded_image(image_source: Any) -> Image.Image:
    """
    Validate an uploaded file-like object or path, ensure it is a readable
    JPG/JPEG/PNG image, and return an RGB PIL Image.
    """
    try:
        if hasattr(image_source, "getvalue"):
            raw_bytes = image_source.getvalue()
            verify_stream = BytesIO(raw_bytes)
            with Image.open(verify_stream) as check_img:
                fmt = (check_img.format or "").upper()
                if fmt not in ALLOWED_FORMATS:
                    raise ValueError(f"Unsupported image format '{fmt}'. Please upload JPG, JPEG, or PNG.")
                check_img.verify()

            load_stream = BytesIO(raw_bytes)
            with Image.open(load_stream) as img:
                return img.convert("RGB")

        with Image.open(image_source) as check_img:
            fmt = (check_img.format or "").upper()
            if fmt not in ALLOWED_FORMATS:
                raise ValueError(f"Unsupported image format '{fmt}'. Please upload JPG, JPEG, or PNG.")
            check_img.verify()

        with Image.open(image_source) as img:
            return img.convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("Invalid or corrupted image file. Please upload a valid leaf photograph.") from exc


def preprocess_leaf_image(pil_image: Image.Image) -> np.ndarray:
    """
    Convert PIL Image to RGB, resize to 128x128, and return float32 batch tensor (1, 128, 128, 3).
    Note: Pixel normalization (1/255) is performed inside the model's Rescaling layer so
    training and inference preprocessing remain identical.
    """
    rgb_img = pil_image.convert("RGB")
    resized = rgb_img.resize(TARGET_IMAGE_SIZE, Image.Resampling.LANCZOS)
    arr = np.asarray(resized, dtype=np.float32)
    return np.expand_dims(arr, axis=0)


def normalize_array(image_array: np.ndarray) -> np.ndarray:
    """Normalize an array of RGB pixel values to [0.0, 1.0]."""
    return image_array.astype(np.float32) / 255.0
