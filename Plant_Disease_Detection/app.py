"""
Main Streamlit Entry Point for AI-Based Plant Disease Detection System.
Run with: streamlit run app.py
"""

from __future__ import annotations

from pathlib import Path
import streamlit as st

from database import get_prediction_counts, init_db
from utils.disease_info import get_trained_class_names
from utils.styles import apply_custom_theme

BASE_DIR = Path(__file__).resolve().parent
LOGO_PATH = BASE_DIR / "assets" / "logo.png"

st.set_page_config(
    page_title="AI-Based Plant Disease Detection",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="expanded",
)

init_db()
apply_custom_theme()

col_logo, col_title = st.columns([1, 6])
with col_logo:
    if LOGO_PATH.exists():
        st.image(str(LOGO_PATH), width=110)
with col_title:
    st.title("AI-Based Plant Disease Detection System")
    st.markdown("**\"Healthy Plants, Prosperous Future.\"**")
    st.write(
        "Welcome to the B.Tech Artificial Intelligence & Data Science plant pathology workstation. "
        "Upload leaf photographs to screen for Tomato, Potato, and Pepper Bell diseases using a trained "
        "TensorFlow Convolutional Neural Network (CNN) backed by SQLite history."
    )

st.divider()

total, healthy, diseased = get_prediction_counts()
trained_classes = get_trained_class_names()

c1, c2, c3, c4 = st.columns(4)
with c1:
    st.metric("Total Predictions", total)
with c2:
    st.metric("Healthy Plants", healthy)
with c3:
    st.metric("Diseased Plants", diseased)
with c4:
    st.metric("Trained Disease Classes", len(trained_classes))

st.divider()

st.subheader("Quick Navigation")
nav1, nav2, nav3 = st.columns(3)
with nav1:
    st.info("Upload a leaf photo and run the trained CNN model.")
    if st.button("Open Disease Detection", type="primary", use_container_width=True):
        st.switch_page("pages/2_Disease_Detection.py")
with nav2:
    st.info("Browse symptoms, causes, and prevention methods.")
    if st.button("View Disease Information", use_container_width=True):
        st.switch_page("pages/3_Disease_Information.py")
with nav3:
    st.info("Inspect SQLite logs or CNN test evaluation metrics.")
    if st.button("Open Dashboard", use_container_width=True):
        st.switch_page("pages/1_Dashboard.py")
