"""Page 4: SQLite Prediction History Module with search, filters, single delete, and clear all."""

from __future__ import annotations

import pandas as pd
import streamlit as st

from database import (
    clear_prediction_history,
    delete_prediction,
    get_prediction_history,
    init_db,
)
from utils.styles import apply_custom_theme

st.set_page_config(page_title="Prediction History | Plant Disease AI", page_icon="🌿", layout="wide")
init_db()
apply_custom_theme()

st.title("Prediction History (SQLite)")

all_rows = get_prediction_history()
plants = ["All"] + sorted({row["plant_name"] for row in all_rows})
diseases = ["All"] + sorted({row["disease_name"] for row in all_rows})

f1, f2, f3 = st.columns([2, 1, 1])
with f1:
    search_text = st.text_input("Search by image, plant, or disease")
with f2:
    plant_choice = st.selectbox("Filter by Plant", plants)
with f3:
    disease_choice = st.selectbox("Filter by Disease", diseases)

filtered_rows = get_prediction_history(
    search_query=search_text,
    plant_filter=plant_choice,
    disease_filter=disease_choice,
)

if not filtered_rows:
    st.info("No prediction history records match your criteria.")
else:
    df = pd.DataFrame(filtered_rows)
    st.dataframe(df, use_container_width=True, hide_index=True)

    st.subheader("Delete Individual Record")
    record_ids = [row["id"] for row in filtered_rows]
    del_col1, del_col2 = st.columns([2, 1])
    with del_col1:
        selected_id = st.selectbox("Select Record ID to Delete", record_ids)
    with del_col2:
        st.write("")
        if st.button("Delete Selected Record", use_container_width=True):
            if delete_prediction(int(selected_id)):
                st.success(f"Deleted record #{selected_id}.")
                st.rerun()

st.divider()
if all_rows:
    with st.expander("Clear All Prediction History"):
        st.warning("This permanently deletes all records from database/plant_disease.db.")
        confirm_clear = st.checkbox("I confirm I want to clear all prediction history")
        if st.button("Clear All History", type="primary", disabled=not confirm_clear):
            removed = clear_prediction_history()
            st.success(f"Cleared {removed} prediction records.")
            st.rerun()
