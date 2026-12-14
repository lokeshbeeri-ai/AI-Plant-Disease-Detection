"""
Model Performance Metrics and Visualization Utilities.
Reads real training history and test evaluation metrics saved by train_model.py.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

import matplotlib.pyplot as plt
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"
HISTORY_PATH = MODELS_DIR / "training_history.json"
EVAL_PATH = MODELS_DIR / "evaluation_metrics.json"


def load_training_history() -> Optional[Dict[str, List[float]]]:
    """Load training_history.json if available."""
    if not HISTORY_PATH.exists():
        return None
    with HISTORY_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def load_evaluation_metrics() -> Optional[Dict[str, Any]]:
    """Load evaluation_metrics.json computed on the real test set."""
    if not EVAL_PATH.exists():
        return None
    with EVAL_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def plot_training_curves(history: Dict[str, List[float]]) -> plt.Figure:
    """Create Matplotlib figure for Training/Validation Accuracy and Loss."""
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    epochs = range(1, len(history.get("accuracy", [])) + 1)

    axes[0].plot(epochs, history.get("accuracy", []), color="#14532D", linewidth=2, label="Train Accuracy")
    axes[0].plot(epochs, history.get("val_accuracy", []), color="#22C55E", linewidth=2, linestyle="--", label="Val Accuracy")
    axes[0].set_title("Training vs Validation Accuracy", fontsize=11, fontweight="bold")
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("Accuracy")
    axes[0].grid(alpha=0.25)
    axes[0].legend()

    axes[1].plot(epochs, history.get("loss", []), color="#14532D", linewidth=2, label="Train Loss")
    axes[1].plot(epochs, history.get("val_loss", []), color="#D97706", linewidth=2, linestyle="--", label="Val Loss")
    axes[1].set_title("Training vs Validation Loss", fontsize=11, fontweight="bold")
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Loss")
    axes[1].grid(alpha=0.25)
    axes[1].legend()

    fig.tight_layout()
    return fig


def plot_confusion_matrix(cm: List[List[int]], class_names: List[str]) -> plt.Figure:
    """Render a clean Matplotlib confusion matrix heatmap from real test evaluation."""
    matrix = np.array(cm)
    fig, ax = plt.subplots(figsize=(max(7, len(class_names) * 0.7), max(5.5, len(class_names) * 0.55)))
    im = ax.imshow(matrix, interpolation="nearest", cmap="Greens")
    fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)

    short_labels = [name.replace("___", " ").replace("_", " ") for name in class_names]
    ax.set(
        xticks=np.arange(len(short_labels)),
        yticks=np.arange(len(short_labels)),
        xticklabels=short_labels,
        yticklabels=short_labels,
        ylabel="Actual Class",
        xlabel="Predicted Class",
        title="Test Set Confusion Matrix",
    )
    plt.setp(ax.get_xticklabels(), rotation=40, ha="right", rotation_mode="anchor", fontsize=8)
    plt.setp(ax.get_yticklabels(), fontsize=8)

    thresh = matrix.max() / 2.0 if matrix.size else 0.0
    for i in range(matrix.shape[0]):
        for j in range(matrix.shape[1]):
            ax.text(
                j,
                i,
                format(matrix[i, j], "d"),
                ha="center",
                va="center",
                fontsize=8,
                color="white" if matrix[i, j] > thresh else "#1F2937",
            )

    fig.tight_layout()
    return fig
