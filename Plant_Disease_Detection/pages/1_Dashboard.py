"""Page 1: Dashboard Overview with SQLite stats, recent predictions, and distribution charts."""

from __future__ import annotations

from pathlib import Path
import pandas as pd
import streamlit as st

from database import get_prediction_counts, get_prediction_history, init_db
from utils.disease_info import get_trained_class_names
from utils.metrics import load_evaluation_metrics
from utils.styles import apply_custom_theme

BASE_DIR = Path(__file__).resolve().parent.parent
LOGO_PATH = BASE_DIR / "assets" / "logo.png"

st.set_page_config(page_title="Dashboard | Plant Disease AI", page_icon="🌿", layout="wide")
init_db()
apply_custom_theme()

head_left, head_right = st.columns([1, 6])
with head_left:
    if LOGO_PATH.exists():
        st.image(str(LOGO_PATH), width=90)
with head_right:
    st.title("Plant Disease Detection Dashboard")
    st.caption("Healthy Plants, Prosperous Future. · Real-time overview from SQLite & Keras artifacts")

total, healthy, diseased = get_prediction_counts()
trained_classes = get_trained_class_names()

k1, k2, k3, k4 = st.columns(4)
k1.metric("Total Predictions", total)
k2.metric("Healthy Plants", healthy)
k3.metric("Diseased Plants", diseased)
k4.metric("Supported Disease Classes", len(trained_classes))

st.divider()

history_rows = get_prediction_history()
col_recent, col_chart = st.columns([3, 2])

with col_recent:
    st.subheader("Recent Predictions")
    if not history_rows:
        st.info("No predictions recorded yet. Go to Disease Detection to analyze a leaf image.")
    else:
        df = pd.DataFrame(history_rows)
        st.dataframe(
            df[["image_name", "plant_name", "disease_name", "confidence", "prediction_status", "prediction_date"]].head(10),
            use_container_width=True,
            hide_index=True,
        )

with col_chart:
    st.subheader("Plant Disease Distribution")
    if not history_rows:
        st.info("Distribution chart will appear after your first prediction.")
    else:
        df = pd.DataFrame(history_rows)
        counts = df["disease_name"].value_counts()
        st.bar_chart(counts, color="#14532D")

st.divider()
st.subheader("Model Performance Summary")
eval_metrics = load_evaluation_metrics()
if eval_metrics:
    m1, m2, m3, m4 = st.columns(4)
    m1.metric("Test Accuracy", f"{eval_metrics['test_accuracy'] * 100:.2f}%")
    m2.metric("Precision", f"{eval_metrics['precision_weighted'] * 100:.2f}%")
    m3.metric("Recall", f"{eval_metrics['recall_weighted'] * 100:.2f}%")
    m4.metric("F1 Score", f"{eval_metrics['f1_weighted'] * 100:.2f}%")
else:
    st.warning(
        "Trained model evaluation metrics not found yet. Run `python split_dataset.py` and "
        "`python train_model.py` to evaluate on your test split."
    )
