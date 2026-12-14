"""Page 6: About Project, Architecture, and Setup Documentation."""

from __future__ import annotations

from pathlib import Path
import streamlit as st

from utils.styles import apply_custom_theme

BASE_DIR = Path(__file__).resolve().parent.parent
LOGO_PATH = BASE_DIR / "assets" / "logo.png"

st.set_page_config(page_title="About Project | Plant Disease AI", page_icon="🌿", layout="wide")
apply_custom_theme()

col1, col2 = st.columns([1, 5])
with col1:
    if LOGO_PATH.exists():
        st.image(str(LOGO_PATH), width=110)
with col2:
    st.title("AI-Based Plant Disease Detection System")
    st.markdown("**\"Healthy Plants, Prosperous Future.\"**")

st.write(
    "An intelligent plant disease identification system that uses Convolutional Neural Networks "
    "and TensorFlow to detect possible diseases from plant leaf images. Users can upload leaf "
    "images through a Streamlit web application and receive disease predictions, confidence "
    "scores, disease information, and general prevention guidance."
)

st.divider()
c_left, c_right = st.columns(2)
with c_left:
    st.subheader("Project Objectives")
    st.markdown(
        """
        - Early identification of possible plant diseases.
        - Support agricultural awareness for farmers and students.
        - Reduce manual leaf image inspection effort.
        - Provide accessible AI-based plant health information.
        """
    )

with c_right:
    st.subheader("Technology Stack")
    st.markdown(
        """
        - **Frontend:** Python Streamlit, Custom CSS
        - **Deep Learning:** TensorFlow, Keras CNN (128x128x3)
        - **Data & Metrics:** NumPy, Pandas, Scikit-learn, Matplotlib, Pillow
        - **Database:** SQLite3 (`database/plant_disease.db`)
        - **Dataset:** PlantVillage (Tomato, Potato, Pepper Bell)
        """
    )

st.divider()
st.subheader("Module Verification Commands")
st.code(
    "python split_dataset.py\n"
    "python train_model.py --epochs 20\n"
    "python database.py\n"
    "streamlit run app.py",
    language="bash",
)
