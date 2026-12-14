"""
AI Plant Disease Prediction Module.
Loads the trained TensorFlow CNN once with Streamlit caching, applies identical
128x128 RGB preprocessing, and returns real softmax predictions.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Tuple

import numpy as np
import streamlit as st
import tensorflow as tf

from utils.disease_info import format_class_label, parse_plant_and_disease
from utils.image_processing import preprocess_leaf_image, validate_uploaded_image

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "plant_disease_model.keras"
CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.txt"


@dataclass
class PredictionResult:
    raw_class: str
    display_name: str
    plant_name: str
    disease_name: str
    confidence: float
    is_healthy: bool
    status_label: str
    top_probabilities: List[Tuple[str, float]]


@st.cache_resource(show_spinner="Loading trained CNN model...")
def load_trained_model() -> Tuple[tf.keras.Model, List[str]]:
    """Load Keras model and class names once per Streamlit session."""
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found at {MODEL_PATH}. "
            "Run `python split_dataset.py` and `python train_model.py` first."
        )
    if not CLASS_NAMES_PATH.exists():
        raise FileNotFoundError(
            f"Class names file not found at {CLASS_NAMES_PATH}. "
            "Re-run `python train_model.py` to generate class_names.txt."
        )

    class_names = [
        line.strip()
        for line in CLASS_NAMES_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if not class_names:
        raise ValueError("models/class_names.txt is empty.")

    model = tf.keras.models.load_model(str(MODEL_PATH))
    output_units = model.output_shape[-1]
    if output_units != len(class_names):
        raise ValueError(
            f"Class count mismatch: model outputs {output_units} classes, "
            f"but class_names.txt contains {len(class_names)} labels."
        )

    return model, class_names


def predict_leaf_disease(image_source: Any) -> PredictionResult:
    """
    Validate an uploaded leaf image, preprocess to 128x128 RGB matching training,
    and run inference with the trained CNN model.
    """
    pil_image = validate_uploaded_image(image_source)
    input_tensor = preprocess_leaf_image(pil_image)

    model, class_names = load_trained_model()
    # Note: Rescaling(1./255) is built inside the first layer of the Keras model;
    # preprocess_leaf_image returns float32 RGB [0..255] matching image_dataset_from_directory.
    probabilities = model.predict(input_tensor, verbose=0)[0]

    best_idx = int(np.argmax(probabilities))
    raw_class = class_names[best_idx]
    confidence = float(probabilities[best_idx]) * 100.0

    plant_name, disease_name = parse_plant_and_disease(raw_class)
    display_name = format_class_label(raw_class)
    is_healthy = "healthy" in raw_class.lower()
    status_label = "Healthy" if is_healthy else "Possible Disease Detected"

    sorted_indices = np.argsort(probabilities)[::-1][:3]
    top_probs: List[Tuple[str, float]] = [
        (format_class_label(class_names[int(i)]), float(probabilities[int(i)]) * 100.0)
        for i in sorted_indices
    ]

    return PredictionResult(
        raw_class=raw_class,
        display_name=display_name,
        plant_name=plant_name,
        disease_name=disease_name,
        confidence=confidence,
        is_healthy=is_healthy,
        status_label=status_label,
        top_probabilities=top_probs,
    )
