"""Page 3: Disease Information Module (filtered strictly to trained model classes)."""

from __future__ import annotations

import streamlit as st

from utils.disease_info import EXPERT_DISCLAIMER, get_supported_disease_entries
from utils.styles import apply_custom_theme

st.set_page_config(page_title="Disease Information | Plant Disease AI", page_icon="🌿", layout="wide")
apply_custom_theme()

st.title("Supported Plant Disease Information")
st.warning(EXPERT_DISCLAIMER)

entries = get_supported_disease_entries()
if not entries:
    st.info(
        "No trained model class list found (`models/class_names.txt`). "
        "Disease information is displayed only for classes actually supported by your trained dataset. "
        "Run `python split_dataset.py` and `python train_model.py` first."
    )
    st.stop()

plants = ["All"] + sorted({str(info["plant_name"]) for _, info in entries})
selected_plant = st.selectbox("Filter by Plant", plants)

filtered = [
    (raw_name, info)
    for raw_name, info in entries
    if selected_plant == "All" or info["plant_name"] == selected_plant
]

for raw_name, info in filtered:
    with st.expander(f"{info['display_name']} ({info['plant_name']})", expanded=False):
        st.caption(f"Class ID: `{raw_name}` · Pathogen: {info['pathogen']}")
        st.write(info["description"])
        col1, col2 = st.columns(2)
        with col1:
            st.markdown("**Common Symptoms**")
            for s in info["symptoms"]:
                st.write(f"- {s}")
            st.markdown("**Possible Causes**")
            for c in info["causes"]:
                st.write(f"- {c}")
        with col2:
            st.markdown("**Prevention Methods**")
            for p in info["prevention"]:
                st.write(f"- {p}")
            st.markdown("**General Treatment Guidance**")
            for t in info["treatment"]:
                st.write(f"- {t}")
