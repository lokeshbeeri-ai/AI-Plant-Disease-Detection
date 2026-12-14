"""Page 5: Real CNN Model Performance & Confusion Matrix Module."""

from __future__ import annotations

import streamlit as st

from utils.metrics import (
    load_evaluation_metrics,
    load_training_history,
    plot_confusion_matrix,
    plot_training_curves,
)
from utils.styles import apply_custom_theme

st.set_page_config(page_title="Model Performance | Plant Disease AI", page_icon="🌿", layout="wide")
apply_custom_theme()

st.title("CNN Model Performance & Evaluation")
st.write("Metrics below are read directly from `models/training_history.json` and `models/evaluation_metrics.json`.")

history = load_training_history()
eval_metrics = load_evaluation_metrics()

if not history or not eval_metrics:
    st.warning(
        "No trained model metrics found yet. Run `python split_dataset.py` followed by "
        "`python train_model.py` to generate real accuracy, loss, precision, recall, F1 score, "
        "and confusion matrix artifacts."
    )
    st.stop()

train_acc = history.get("accuracy", [0.0])[-1] * 100.0
val_acc = history.get("val_accuracy", [0.0])[-1] * 100.0
test_acc = eval_metrics["test_accuracy"] * 100.0
precision = eval_metrics["precision_weighted"] * 100.0
recall = eval_metrics["recall_weighted"] * 100.0
f1 = eval_metrics["f1_weighted"] * 100.0

c1, c2, c3, c4, c5, c6 = st.columns(6)
c1.metric("Train Acc", f"{train_acc:.2f}%")
c2.metric("Val Acc", f"{val_acc:.2f}%")
c3.metric("Test Acc", f"{test_acc:.2f}%")
c4.metric("Precision", f"{precision:.2f}%")
c5.metric("Recall", f"{recall:.2f}%")
c6.metric("F1 Score", f"{f1:.2f}%")

st.divider()
st.subheader("Training & Validation Curves")
fig_curves = plot_training_curves(history)
st.pyplot(fig_curves)

st.divider()
st.subheader("Test Set Confusion Matrix")
st.caption(f"Evaluated on {eval_metrics['test_samples']} held-out test images.")
fig_cm = plot_confusion_matrix(eval_metrics["confusion_matrix"], eval_metrics["class_names"])
st.pyplot(fig_cm)
