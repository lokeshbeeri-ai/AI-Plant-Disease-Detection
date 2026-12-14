"""
CNN Training Script for AI-Based Plant Disease Detection System.
Builds, trains, and evaluates a TensorFlow/Keras CNN on 128x128 RGB images.
Saves models/plant_disease_model.keras, models/class_names.txt,
models/training_history.json, and models/evaluation_metrics.json.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import List

import numpy as np
import tensorflow as tf
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support

BASE_DIR = Path(__file__).resolve().parent
TRAIN_DIR = BASE_DIR / "dataset" / "train"
VAL_DIR = BASE_DIR / "dataset" / "validation"
TEST_DIR = BASE_DIR / "dataset" / "test"
MODELS_DIR = BASE_DIR / "models"

IMG_HEIGHT = 128
IMG_WIDTH = 128
DEFAULT_BATCH_SIZE = 32
DEFAULT_EPOCHS = 20


def build_cnn_model(num_classes: int) -> tf.keras.Model:
    """Build the specified 3-block Convolutional Neural Network."""
    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(IMG_HEIGHT, IMG_WIDTH, 3)),
            tf.keras.layers.Rescaling(1.0 / 255),
            tf.keras.layers.Conv2D(32, (3, 3), activation="relu", padding="same"),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation="relu", padding="same"),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(128, (3, 3), activation="relu", padding="same"),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(128, activation="relu"),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(num_classes, activation="softmax"),
        ],
        name="PlantDiseaseCNN",
    )

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def _validate_split_dirs() -> None:
    """Ensure train, validation, and test directories contain class subdirectories."""
    for name, path in [("train", TRAIN_DIR), ("validation", VAL_DIR), ("test", TEST_DIR)]:
        if not path.exists():
            raise FileNotFoundError(
                f"Missing {name} directory at {path}. Run `python split_dataset.py` first."
            )
        classes = [d for d in path.iterdir() if d.is_dir() and not d.name.startswith(".")]
        if not classes:
            raise RuntimeError(
                f"No class folders found in {path}. Run `python split_dataset.py` first."
            )


def train(epochs: int = DEFAULT_EPOCHS, batch_size: int = DEFAULT_BATCH_SIZE) -> None:
    """Load split datasets, train CNN, save artifacts, and compute test set metrics."""
    _validate_split_dirs()
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    train_ds = tf.keras.utils.image_dataset_from_directory(
        TRAIN_DIR,
        image_size=(IMG_HEIGHT, IMG_WIDTH),
        batch_size=batch_size,
        shuffle=True,
        seed=42,
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        VAL_DIR,
        image_size=(IMG_HEIGHT, IMG_WIDTH),
        batch_size=batch_size,
        shuffle=False,
    )
    test_ds = tf.keras.utils.image_dataset_from_directory(
        TEST_DIR,
        image_size=(IMG_HEIGHT, IMG_WIDTH),
        batch_size=batch_size,
        shuffle=False,
    )

    class_names: List[str] = list(train_ds.class_names)
    num_classes = len(class_names)

    # Save exact class ordering used during training
    class_names_path = MODELS_DIR / "class_names.txt"
    class_names_path.write_text("\n".join(class_names) + "\n", encoding="utf-8")

    autotune = tf.data.AUTOTUNE
    train_ds = train_ds.prefetch(buffer_size=autotune)
    val_ds = val_ds.prefetch(buffer_size=autotune)
    test_ds = test_ds.prefetch(buffer_size=autotune)

    model = build_cnn_model(num_classes)
    model.summary()

    model_path = MODELS_DIR / "plant_disease_model.keras"
    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True,
            verbose=1,
        ),
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(model_path),
            monitor="val_accuracy",
            save_best_only=True,
            verbose=1,
        ),
    ]

    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=epochs,
        callbacks=callbacks,
    )

    # Save final best model explicitly
    model.save(str(model_path))

    # Persist training history
    serializable_history = {
        key: [float(v) for v in values] for key, values in history.history.items()
    }
    history_path = MODELS_DIR / "training_history.json"
    history_path.write_text(json.dumps(serializable_history, indent=2), encoding="utf-8")

    # Evaluate on held-out test set for genuine precision, recall, F1, and confusion matrix
    y_true: List[int] = []
    y_pred: List[int] = []
    for batch_images, batch_labels in test_ds:
        probs = model.predict(batch_images, verbose=0)
        y_true.extend(batch_labels.numpy().tolist())
        y_pred.extend(np.argmax(probs, axis=1).tolist())

    test_acc = float(accuracy_score(y_true, y_pred))
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="weighted", zero_division=0
    )
    cm = confusion_matrix(y_true, y_pred).tolist()

    evaluation_payload = {
        "test_accuracy": test_acc,
        "precision_weighted": float(precision),
        "recall_weighted": float(recall),
        "f1_weighted": float(f1),
        "test_samples": len(y_true),
        "class_names": class_names,
        "confusion_matrix": cm,
    }
    eval_path = MODELS_DIR / "evaluation_metrics.json"
    eval_path.write_text(json.dumps(evaluation_payload, indent=2), encoding="utf-8")

    print("\nTraining & evaluation complete:")
    print(f"  Model saved:       {model_path}")
    print(f"  Class names saved: {class_names_path}")
    print(f"  History saved:     {history_path}")
    print(f"  Test Accuracy:     {test_acc * 100:.2f}%")
    print(f"  Weighted F1 Score: {f1 * 100:.2f}%")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Plant Disease Detection CNN.")
    parser.add_argument("--epochs", type=int, default=DEFAULT_EPOCHS, help="Maximum training epochs.")
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE, help="Batch size (default 32).")
    args = parser.parse_args()
    train(epochs=args.epochs, batch_size=args.batch_size)
